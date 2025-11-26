from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import InterviewViewSet, TaskViewSet, CodeSubmissionViewSet

router = DefaultRouter()
router.register(r'interviews', InterviewViewSet)
router.register(r'tasks', TaskViewSet)
router.register(r'submissions', CodeSubmissionViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]