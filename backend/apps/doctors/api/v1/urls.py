from django.urls import path
from rest_framework.routers import DefaultRouter
from . import views

app_name = "api-v1"

router = DefaultRouter()
router.register('doctors',views.DoctorPublicApiViewSet, 'doctors')

urlpatterns = [
    path('specialties/', views.SpecialtyListApiView.as_view(), name='specialty-list'),
    path('doctors/me/', views.DoctorProfileMeApiView.as_view(), name="doctor-profile-me")
]

urlpatterns += router.urls