from django.urls import path
from .views import RegisterView, LoginView, AiAnalysisView, UserListView, SystemReportsView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('analyze/', AiAnalysisView.as_view(), name='analyze'),
    path('users/', UserListView.as_view(), name='users'),
    path('system-reports/', SystemReportsView.as_view(), name='system-reports'),
]
