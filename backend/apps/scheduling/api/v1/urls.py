from django.urls import path 
from rest_framework.routers import DefaultRouter
from . import views 

app_name = 'api-v1'

router = DefaultRouter()
router.register("doctor-schedules", views.DoctorScheduleApiViewSet, "doctor-schedules")

urlpatterns = [
    path(
        'time-slots/',
        views.TimeSlotListApiView.as_view(),
        name='time-slot-list',
    ),
]

urlpatterns += router.urls