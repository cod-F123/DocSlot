from django.urls import path 
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views 

app_name = "api-v1"

urlpatterns = [
    # User Registration and Login (JWT)
    path('register/', views.UserRegisterApiView.as_view(), name="user-register"),
    path('token/', TokenObtainPairView.as_view()),
    path('token/refresh/', TokenRefreshView.as_view()),
    
    # User Information
    path('me/', views.UserApiView.as_view(), name="user"),
]
