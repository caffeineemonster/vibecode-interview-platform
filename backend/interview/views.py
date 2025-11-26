from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone
from .models import Candidate, Interview, Task, CodeSubmission, ChatMessage
from .serializers import (
    CandidateSerializer, InterviewSerializer, TaskSerializer,
    CodeSubmissionSerializer, ChatMessageSerializer,
    StartInterviewSerializer, SubmitSolutionSerializer, SendMessageSerializer
)
from .services.scibox_service import scibox_service
from .services.adaptivity_service import adaptivity_service
import uuid


class InterviewViewSet(viewsets.ModelViewSet):
    queryset = Interview.objects.all()
    serializer_class = InterviewSerializer

    @action(detail=False, methods=['post'])
    def start(self, request):
        """Начать новое собеседование"""
        serializer = StartInterviewSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        try:
            # Создаем или находим кандидата
            candidate, created = Candidate.objects.get_or_create(
                email=data.get('email', f"{data['candidate_name'].lower().replace(' ', '.')}@example.com"),
                defaults={
                    'name': data['candidate_name'],
                    'position': data['position'],
                    'experience_level': data['experience_level']
                }
            )

            # Создаем собеседование
            interview = Interview.objects.create(
                candidate=candidate,
                programming_language=data['programming_language'],
                current_difficulty='medium',
                status='in_progress'
            )

            # Генерируем первую задачу
            first_task = adaptivity_service.generate_initial_task(interview)

            # Создаем приветственное сообщение в чат
            welcome_message = ChatMessage.objects.create(
                interview=interview,
                role='assistant',
                content=f"Привет, {candidate.name}! Я твой ИИ-интервьюер. Давай начнем с первой задачи."
            )

            response_data = {
                'interview_id': interview.id,
                'candidate': CandidateSerializer(candidate).data,
                'first_task': TaskSerializer(first_task).data,
                'welcome_message': ChatMessageSerializer(welcome_message).data
            }

            return Response(response_data, status=status.HTTP_201_CREATED)

        except Exception as e:
            return Response(
                {'error': f'Ошибка при создании собеседования: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['post'])
    def submit_solution(self, request, pk=None):
        """Отправить решение задачи"""
        interview = self.get_object()

        serializer = SubmitSolutionSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        data = serializer.validated_data

        try:
            # Находим текущую активную задачу
            current_task = interview.tasks.filter(completed=False).first()
            if not current_task:
                return Response(
                    {'error': 'Нет активных задач для решения'},
                    status=status.HTTP_400_BAD_REQUEST
                )

            # Сохраняем submission
            submission = CodeSubmission.objects.create(
                task=current_task,
                code=data['code'],
                language=interview.programming_language,
                is_final=True
            )

            # Анализируем код через SciBox
            analysis = scibox_service.analyze_code_solution(
                current_task.description,
                data['code'],
                interview.programming_language
            )

            # Обновляем задачу
            current_task.mark_completed(
                score=analysis['score'],
                feedback=analysis['detailed_feedback'],
                solution_code=data['code'],
                time_spent=data.get('time_spent', 0)
            )

            # Генерируем следующую задачу
            next_task = adaptivity_service.generate_next_task(interview, analysis['score'])

            response_data = {
                'score': analysis['score'],
                'feedback': analysis['detailed_feedback'],
                'strengths': analysis.get('strengths', []),
                'improvements': analysis.get('improvements', []),
                'task_completed': True,
                'interview_completed': next_task is None
            }

            # Добавляем следующую задачу если есть
            if next_task:
                response_data['next_task'] = TaskSerializer(next_task).data
                # Добавляем сообщение о новой задаче
                ChatMessage.objects.create(
                    interview=interview,
                    role='assistant',
                    content=f"Отлично! Твой результат: {analysis['score']}/100. Вот следующая задача:"
                )
            else:
                # Интервью завершено
                interview.status = 'completed'
                interview.completed_at = timezone.now()
                interview.save()

                # Генерируем финальный отчет
                final_report = self._generate_final_report(interview)
                response_data['final_report'] = final_report

                ChatMessage.objects.create(
                    interview=interview,
                    role='assistant',
                    content="Интервью завершено! Спасибо за участие."
                )

            return Response(response_data)

        except Exception as e:
            return Response(
                {'error': f'Ошибка при обработке решения: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    @action(detail=True, methods=['get'])
    def status(self, request, pk=None):
        """Получить полный статус собеседования"""
        interview = self.get_object()

        # Получаем все связанные данные
        tasks = interview.tasks.all()
        chat_messages = interview.chat_messages.all()[:50]  # Последние 50 сообщений
        submissions = CodeSubmission.objects.filter(task__interview=interview)

        response_data = {
            'interview': InterviewSerializer(interview).data,
            'tasks': TaskSerializer(tasks, many=True).data,
            'chat_messages': ChatMessageSerializer(chat_messages, many=True).data,
            'submissions': CodeSubmissionSerializer(submissions, many=True).data,
        }

        return Response(response_data)

    @action(detail=True, methods=['post'])
    def send_message(self, request, pk=None):
        """Отправить сообщение в чат"""
        interview = self.get_object()

        serializer = SendMessageSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        message_text = serializer.validated_data['message'].strip()
        if not message_text:
            return Response(
                {'error': 'Сообщение не может быть пустым'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            # Сохраняем сообщение пользователя
            user_message = ChatMessage.objects.create(
                interview=interview,
                role='user',
                content=message_text
            )

            # Получаем историю чата для контекста
            chat_history = list(interview.chat_messages.all().values('role', 'content')[:10])

            # Получаем ответ от ИИ
            ai_response = scibox_service.chat_with_candidate(message_text, chat_history)

            # Сохраняем ответ ИИ
            ai_message = ChatMessage.objects.create(
                interview=interview,
                role='assistant',
                content=ai_response
            )

            return Response({
                'user_message': ChatMessageSerializer(user_message).data,
                'ai_response': ChatMessageSerializer(ai_message).data
            })

        except Exception as e:
            return Response(
                {'error': f'Ошибка при отправке сообщения: {str(e)}'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

    def _generate_final_report(self, interview):
        """Генерация финального отчета"""
        completed_tasks = interview.tasks.filter(completed=True)

        if not completed_tasks.exists():
            return {"error": "Нет завершенных задач"}

        report = {
            "candidate_name": interview.candidate.name,
            "position": interview.candidate.position,
            "total_score": interview.total_score,
            "tasks_completed": interview.tasks_completed,
            "tasks": [],
            "summary": {
                "technical_skills": interview.total_score,
                "problem_solving": sum(task.score or 0 for task in completed_tasks) / completed_tasks.count(),
                "code_quality": sum(task.score or 0 for task in completed_tasks) / completed_tasks.count(),
            }
        }

        for task in completed_tasks:
            report["tasks"].append({
                "title": task.title,
                "difficulty": task.difficulty,
                "score": task.score,
                "time_spent": task.time_spent,
            })

        return report


# Дополнительные ViewSets
class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer


class CodeSubmissionViewSet(viewsets.ModelViewSet):
    queryset = CodeSubmission.objects.all()
    serializer_class = CodeSubmissionSerializer


class ChatMessageViewSet(viewsets.ModelViewSet):
    queryset = ChatMessage.objects.all()
    serializer_class = ChatMessageSerializer


# Health check endpoint
@api_view(['GET'])
def health_check(request):
    from django.db import connection
    from django.core.cache import cache

    # Проверяем подключение к базе данных
    try:
        connection.ensure_connection()
        db_status = 'connected'
    except Exception:
        db_status = 'disconnected'

    # Проверяем кеш
    try:
        cache.set('health_check', 'ok', 1)
        cache_status = 'working'
    except Exception:
        cache_status = 'not working'

    return Response({
        'status': 'healthy',
        'service': 'VibeCode Interview API',
        'database': db_status,
        'cache': cache_status,
        'timestamp': timezone.now().isoformat()
    })
