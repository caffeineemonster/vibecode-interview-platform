from django.db import models
import uuid
import json


# УДАЛИ ЭТУ СТРОКУ:
# from .models import Candidate, Interview, Task, CodeSubmission, ChatMessage

class Candidate(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    position = models.CharField(max_length=100, default='backend')
    experience_level = models.CharField(max_length=50, default='middle')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.position}"


class Interview(models.Model):
    STATUS_CHOICES = [
        ('started', 'Started'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    candidate = models.ForeignKey('Candidate', on_delete=models.CASCADE)  # Используем строку 'Candidate'
    programming_language = models.CharField(max_length=50, default='python')
    current_difficulty = models.CharField(max_length=20, default='medium')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='started')
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    total_score = models.FloatField(default=0)

    class Meta:
        ordering = ['-started_at']

    def save(self, *args, **kwargs):
        # Автоматически обновляем total_score при сохранении
        completed_tasks = self.tasks.filter(completed=True)
        if completed_tasks.exists():
            self.total_score = sum(task.score or 0 for task in completed_tasks) / completed_tasks.count()
        super().save(*args, **kwargs)

    @property
    def tasks_completed(self):
        return self.tasks.filter(completed=True).count()

    @property
    def is_completed(self):
        return self.status == 'completed'


class Task(models.Model):
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]

    interview = models.ForeignKey('Interview', on_delete=models.CASCADE, related_name='tasks')  # Используем строку
    task_number = models.IntegerField()
    title = models.CharField(max_length=255)
    description = models.TextField()
    difficulty = models.CharField(max_length=20, choices=DIFFICULTY_CHOICES)
    generated_prompt = models.TextField(blank=True)
    initial_code = models.TextField(blank=True, help_text="Начальный код для IDE")
    solution_code = models.TextField(blank=True)
    score = models.FloatField(null=True, blank=True)
    feedback = models.TextField(blank=True)
    completed = models.BooleanField(default=False)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    time_spent = models.IntegerField(default=0, help_text="Время решения в секундах")

    class Meta:
        unique_together = ['interview', 'task_number']
        ordering = ['task_number']

    def mark_completed(self, score, feedback, solution_code, time_spent=0):
        self.score = score
        self.feedback = feedback
        self.solution_code = solution_code
        self.completed = True
        self.time_spent = time_spent
        self.save()


class CodeSubmission(models.Model):
    task = models.ForeignKey('Task', on_delete=models.CASCADE, related_name='submissions')  # Используем строку
    code = models.TextField()
    language = models.CharField(max_length=50, default='python')
    submitted_at = models.DateTimeField(auto_now_add=True)
    execution_result = models.JSONField(null=True, blank=True)
    is_final = models.BooleanField(default=False)

    class Meta:
        ordering = ['-submitted_at']


class ChatMessage(models.Model):
    ROLE_CHOICES = [
        ('user', 'User'),
        ('assistant', 'Assistant'),
        ('system', 'System'),
    ]

    interview = models.ForeignKey('Interview', on_delete=models.CASCADE,
                                  related_name='chat_messages')  # Используем строку
    role = models.CharField(max_length=10, choices=ROLE_CHOICES)
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['timestamp']
