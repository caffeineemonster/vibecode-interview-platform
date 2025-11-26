import openai
import os
import json
import logging
from django.conf import settings

logger = logging.getLogger(__name__)


class SciBoxService:
    def __init__(self):
        # НЕ инициализируем клиента здесь - отложим до первого использования
        self._client = None
        self._initialized = False

    def _ensure_initialized(self):
        """Ленивая инициализация клиента"""
        if not self._initialized:
            api_key = getattr(settings, 'SCIBOX_API_KEY', None)
            base_url = getattr(settings, 'SCIBOX_BASE_URL', 'https://llm.t1v.scibox.tech/v1')

            if not api_key:
                logger.warning("SCIBOX_API_KEY not found in settings")
                # Можно использовать заглушку для тестирования
                api_key = "test-key"

            self._client = openai.OpenAI(
                api_key=api_key,
                base_url=base_url
            )
            self._initialized = True

    @property
    def client(self):
        """Геттер для клиента с ленивой инициализацией"""
        self._ensure_initialized()
        return self._client

    def generate_programming_task(self, difficulty, language, topic="algorithms"):
        """Генерация задачи через qwen3-coder"""
        self._ensure_initialized()

        prompt = f"""
        Сгенерируй задачу по программированию для технического собеседования.

        Параметры:
        - Уровень сложности: {difficulty}
        - Язык программирования: {language}
        - Тема: {topic}

        Требования к задаче:
        - Должна решаться за 15-25 минут
        - Иметь четкие входные/выходные данные
        - Включать 2-3 примера тестовых случаев
        - Быть практической и релевантной

        Формат ответа в JSON:
        {{
            "title": "Название задачи",
            "description": "Подробное описание задачи...",
            "examples": [
                {{"input": "входные данные", "output": "выходные данные"}}
            ],
            "constraints": ["ограничение 1", "ограничение 2"]
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model="qwen3-coder-30b-a3b-instruct-fp8",
                messages=[
                    {"role": "system",
                     "content": "Ты эксперт по техническим собеседованиям. Генерируй задачи в JSON формате."},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.3,
                max_tokens=800
            )

            content = response.choices[0].message.content
            try:
                return json.loads(content)
            except json.JSONDecodeError:
                # Если JSON не парсится, возвращаем структурированные данные
                return {
                    "title": f"Задача {difficulty} уровня",
                    "description": content,
                    "examples": [],
                    "constraints": []
                }

        except Exception as e:
            logger.error(f"Error generating task: {e}")
            return {
                "title": "Резервная задача",
                "description": f"Напишите функцию на {language} которая проверяет является ли число простым.",
                "examples": [
                    {"input": "5", "output": "True"},
                    {"input": "4", "output": "False"}
                ],
                "constraints": ["Временная сложность O(n)"]
            }

    def analyze_code_solution(self, task_description, user_code, language):
        """Анализ кода кандидата"""
        self._ensure_initialized()

        prompt = f"""
        Задача: {task_description}

        Код кандидата ({language}):
        ```{language}
        {user_code}
        ```

        Проанализируй решение по критериям:
        1. Корректность алгоритма (0-40 баллов)
        2. Эффективность (временная/память) (0-30 баллов)
        3. Читаемость и стиль кода (0-20 баллов)
        4. Обработка граничных случаев (0-10 баллов)

        Верни ответ в формате JSON:
        {{
            "score": 85,
            "detailed_feedback": "Конструктивный фидбэк...",
            "strengths": ["сильная сторона 1", "сильная сторона 2"],
            "improvements": ["что улучшить 1", "что улучшить 2"],
            "correctness_notes": "Замечания по корректности",
            "efficiency_notes": "Замечания по эффективности"
        }}
        """

        try:
            response = self.client.chat.completions.create(
                model="qwen3-coder-30b-a3b-instruct-fp8",
                messages=[{"role": "user", "content": prompt}],
                temperature=0.2,
                max_tokens=600
            )

            content = response.choices[0].message.content
            try:
                return json.loads(content)
            except json.JSONDecodeError:
                return {
                    "score": 50,
                    "detailed_feedback": content,
                    "strengths": ["Код компилируется"],
                    "improvements": ["Нужно улучшить анализ"],
                    "correctness_notes": "Требуется проверка",
                    "efficiency_notes": "Требуется анализ"
                }

        except Exception as e:
            logger.error(f"Error analyzing code: {e}")
            return {
                "score": 0,
                "detailed_feedback": "Ошибка при анализе кода",
                "strengths": [],
                "improvements": ["Попробуйте еще раз"],
                "correctness_notes": "Не удалось проанализировать",
                "efficiency_notes": "Не удалось проанализировать"
            }

    def chat_with_candidate(self, message, conversation_history=None):
        """Чат с кандидатом через qwen3-32b"""
        self._ensure_initialized()

        messages = [
            {"role": "system",
             "content": "Ты дружелюбный технический интервьюер. Задавай уточняющие вопросы о подходе к решению, объясняй концепции. Будь профессиональным но поддерживающим."}
        ]

        if conversation_history:
            messages.extend(conversation_history)

        messages.append({"role": "user", "content": message})

        try:
            response = self.client.chat.completions.create(
                model="qwen3-32b-awq",
                messages=messages,
                temperature=0.7,
                max_tokens=250
            )
            return response.choices[0].message.content
        except Exception as e:
            logger.error(f"Error in chat: {e}")
            return "Извините, произошла ошибка. Пожалуйста, продолжите решение задачи."


# Создаем инстанс, но НЕ инициализируем сразу
scibox_service = SciBoxService()