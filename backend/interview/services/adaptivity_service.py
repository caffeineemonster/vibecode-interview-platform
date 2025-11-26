import logging
from typing import Optional

logger = logging.getLogger(__name__)


class AdaptivityService:
    """
    Сервис для управления адаптивной сложностью задач в собеседовании.
    """

    def __init__(self):
        self.difficulty_levels = ['easy', 'medium', 'hard']
        self.max_tasks = 3
        self._scibox_service = None

    @property
    def scibox_service(self):
        """Ленивая загрузка SciBoxService"""
        if self._scibox_service is None:
            from .scibox_service import scibox_service
            self._scibox_service = scibox_service
        return self._scibox_service

    def generate_initial_task(self, interview):
        """Генерация первой задачи собеседования"""
        # Импортируем модели здесь, чтобы избежать циклических импортов
        from ..models import Task

        logger.info(f"Генерация начальной задачи для интервью {interview.id}")

        try:
            # Генерируем задачу через SciBox
            task_data = self.scibox_service.generate_programming_task(
                difficulty='medium',
                language=interview.programming_language,
                topic=self._get_topic_by_position(interview.candidate.position)
            )

            # Создаем задачу в базе данных
            task = Task.objects.create(
                interview=interview,
                task_number=1,
                title=task_data.get('title', 'Программистская задача'),
                description=self._format_task_description(task_data),
                difficulty='medium',
                generated_prompt=str(task_data)
            )

            logger.info(f"Создана задача {task.id} для интервью {interview.id}")
            return task

        except Exception as e:
            logger.error(f"Ошибка генерации начальной задачи: {e}")
            return self._create_fallback_task(interview, 1, 'medium')

    def generate_next_task(self, interview, previous_score):
        """Генерация следующей задачи на основе результатов"""
        # Импортируем модели здесь
        from ..models import Task

        completed_tasks = interview.tasks.filter(completed=True).count()

        if completed_tasks >= self.max_tasks:
            logger.info(f"Интервью {interview.id} завершено")
            interview.status = 'completed'
            interview.save()
            return None

        # Определяем сложность следующей задачи
        next_difficulty = self._calculate_next_difficulty(
            interview.current_difficulty,
            previous_score
        )

        interview.current_difficulty = next_difficulty
        interview.save()

        try:
            # Генерируем задачу через SciBox
            task_data = self.scibox_service.generate_programming_task(
                difficulty=next_difficulty,
                language=interview.programming_language,
                topic=self._get_topic_by_position(interview.candidate.position)
            )

            task = Task.objects.create(
                interview=interview,
                task_number=completed_tasks + 1,
                title=task_data.get('title', f'Задача {next_difficulty} уровня'),
                description=self._format_task_description(task_data),
                difficulty=next_difficulty,
                generated_prompt=str(task_data)
            )

            return task

        except Exception as e:
            logger.error(f"Ошибка генерации следующей задачи: {e}")
            return self._create_fallback_task(interview, completed_tasks + 1, next_difficulty)

    def _calculate_next_difficulty(self, current_difficulty, score):
        """Расчет сложности следующей задачи"""
        current_index = self.difficulty_levels.index(current_difficulty)

        if score >= 80:
            next_index = min(current_index + 1, len(self.difficulty_levels) - 1)
        elif score <= 40:
            next_index = max(current_index - 1, 0)
        else:
            next_index = current_index

        return self.difficulty_levels[next_index]

    def _get_topic_by_position(self, position):
        """Определение темы задач"""
        topic_mapping = {
            'backend': 'algorithms',
            'frontend': 'javascript',
            'fullstack': 'web development',
        }
        return topic_mapping.get(position, 'algorithms')

    def _format_task_description(self, task_data):
        """Форматирование описания задачи"""
        description = task_data.get('description', '')
        examples = task_data.get('examples', [])
        constraints = task_data.get('constraints', [])

        if examples:
            description += "\n\nПримеры:\n"
            for i, example in enumerate(examples, 1):
                description += f"{i}. Вход: {example.get('input', '')} → Выход: {example.get('output', '')}\n"

        if constraints:
            description += "\nОграничения:\n"
            for constraint in constraints:
                description += f"• {constraint}\n"

        return description

    def _create_fallback_task(self, interview, task_number, difficulty):
        """Создание резервной задачи"""
        from ..models import Task

        fallback_tasks = {
            'easy': {
                'title': 'Сумма двух чисел',
                'description': 'Напишите функцию, которая принимает два числа и возвращает их сумму.'
            },
            'medium': {
                'title': 'Проверка палиндрома',
                'description': 'Напишите функцию, которая проверяет, является ли строка палиндромом.'
            },
            'hard': {
                'title': 'Максимальная сумма подмассива',
                'description': 'Напишите функцию, которая находит непрерывный подмассив с максимальной суммой.'
            }
        }

        task_info = fallback_tasks.get(difficulty, fallback_tasks['medium'])

        return Task.objects.create(
            interview=interview,
            task_number=task_number,
            title=task_info['title'],
            description=task_info['description'],
            difficulty=difficulty,
            generated_prompt="fallback_task"
        )


# Создаем инстанс
adaptivity_service = AdaptivityService()
