from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from .models import Candidate, Interview, Task, CodeSubmission
from .serializers import (
    CandidateSerializer, InterviewSerializer,
    TaskSerializer, CodeSubmissionSerializer
)
from .services.scibox_service import scibox_service
from .services.adaptivity_service import AdaptivityService


class InterviewViewSet(viewsets.ModelViewSet):
    queryset = Interview.objects.all()
    serializer_class = InterviewSerializer

    @action(detail=False, methods=['post'])
    def start_interview(self, request):
        """Начать новое собеседование"""
        candidate_data = {
            'name': request.data.get('candidate_name'),
            'email': request.data.get('email', 'test@example.com'),
            'position': request.data.get('position', 'backend'),
            'experience_level': request.data.get('experience_level', 'middle')
        }

        candidate_serializer = CandidateSerializer(data=candidate_data)
        if candidate_serializer.is_valid():
            candidate = candidate_serializer.save()
        else:
            candidate = Candidate.objects.filter(email=candidate_data['email']).first()
            if not candidate:
                return Response(candidate_serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        # Создаем собеседование
        interview = Interview.objects.create(
            candidate=candidate,
            programming_language=request.data.get('language', 'python'),
            current_difficulty='medium'
        )

        # Генерируем первую задачу
        adaptivity_service = AdaptivityService()
        first_task = adaptivity_service.generate_initial_task(interview)

        serializer = self.get_serializer(interview)
        return Response({
            'interview': serializer.data,
            'first_task': TaskSerializer(first_task).data
        })

    @action(detail=True, methods=['post'])
    def submit_solution(self, request, pk=None):
        """Отправить решение задачи"""
        interview = self.get_object()
        current_task = interview.tasks.filter(completed=False).first()

        if not current_task:
            return Response(
                {'error': 'No active task found'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Сохраняем submission
        submission = CodeSubmission.objects.create(
            task=current_task,
            code=request.data.get('code'),
            language=interview.programming_language
        )

        # Анализируем код
        analysis = scibox_service.analyze_code_solution(
            current_task.description,
            request.data.get('code'),
            interview.programming_language
        )

        # Обновляем задачу
        current_task.solution_code = request.data.get('code')
        current_task.score = analysis['score']
        current_task.feedback = analysis['detailed_feedback']
        current_task.completed = True
        current_task.save()

        # Адаптируем сложность
        adaptivity_service = AdaptivityService()
        next_task = adaptivity_service.generate_next_task(interview, analysis['score'])

        return Response({
            'score': analysis['score'],
            'feedback': analysis['detailed_feedback'],
            'next_task': TaskSerializer(next_task).data if next_task else None,
            'interview_completed': next_task is None
        })

    @action(detail=True, methods=['get'])
    def status(self, request, pk=None):
        """Статус собеседования"""
        interview = self.get_object()
        serializer = self.get_serializer(interview)
        return Response(serializer.data)


class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer


class CodeSubmissionViewSet(viewsets.ModelViewSet):
    queryset = CodeSubmission.objects.all()
    serializer_class = CodeSubmissionSerializer