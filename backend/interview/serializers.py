from rest_framework import serializers
from .models import Candidate, Interview, Task, CodeSubmission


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


class InterviewSerializer(serializers.ModelSerializer):
    candidate = CandidateSerializer(read_only=True)
    tasks = TaskSerializer(many=True, read_only=True)
    tasks_completed = serializers.ReadOnlyField()
    average_score = serializers.ReadOnlyField()

    class Meta:
        model = Interview
        fields = '__all__'