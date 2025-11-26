from rest_framework import serializers
from .models import Candidate, Interview, Task, CodeSubmission, ChatMessage


class CandidateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Candidate
        fields = '__all__'


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = '__all__'


class CodeSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = CodeSubmission
        fields = '__all__'


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = '__all__'


class InterviewSerializer(serializers.ModelSerializer):
    candidate = CandidateSerializer(read_only=True)
    tasks = TaskSerializer(many=True, read_only=True)
    tasks_completed = serializers.ReadOnlyField()
    total_score = serializers.ReadOnlyField()
    is_completed = serializers.ReadOnlyField()

    class Meta:
        model = Interview
        fields = '__all__'


class StartInterviewSerializer(serializers.Serializer):
    candidate_name = serializers.CharField(max_length=255)
    email = serializers.EmailField(required=False)
    position = serializers.CharField(max_length=100, default='backend')
    programming_language = serializers.CharField(max_length=50, default='python')
    experience_level = serializers.CharField(max_length=50, default='middle')


class SubmitSolutionSerializer(serializers.Serializer):
    code = serializers.CharField()
    task_id = serializers.UUIDField()
    time_spent = serializers.IntegerField(default=0)


class SendMessageSerializer(serializers.Serializer):
    message = serializers.CharField()
    interview_id = serializers.UUIDField()
