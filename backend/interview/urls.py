from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'interviews', views.InterviewViewSet, basename='interview')
router.register(r'tasks', views.TaskViewSet, basename='task')
router.register(r'submissions', views.CodeSubmissionViewSet, basename='submission')
router.register(r'chat', views.ChatMessageViewSet, basename='chat')

urlpatterns = [
    path('api/', include(router.urls)),
    path('api/health/', views.health_check, name='health-check'),

    # Дополнительные endpoints
    path('api/interviews/<uuid:pk>/send_message/',
         views.InterviewViewSet.as_view({'post': 'send_message'}),
         name='interview-send-message'),
    path('api/interviews/<uuid:pk>/status/',
         views.InterviewViewSet.as_view({'get': 'status'}),
         name='interview-status'),]

