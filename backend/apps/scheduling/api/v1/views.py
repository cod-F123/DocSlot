from rest_framework import generics
from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticated, AllowAny
from django_filters.rest_framework import DjangoFilterBackend
from django.utils import timezone
from apps.doctors.api.permissions import IsDoctorUser
from apps.scheduling.models import DoctorSchedule, TimeSlot
from .serializers import DoctorScheduleSerializer, TimeSlotSerializer

class DoctorScheduleApiViewSet(ModelViewSet):
    
    permission_classes = [IsAuthenticated, IsDoctorUser]
    serializer_class = DoctorScheduleSerializer
    
    lookup_field = "id"
    lookup_url_kwarg = "id"
    
    def get_queryset(self):
        return DoctorSchedule.objects.filter(doctor=self.request.user.doctor_profile)
    
    
class TimeSlotListApiView(generics.ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = TimeSlotSerializer
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['doctor', 'date', 'id']

    def get_queryset(self):
        today = timezone.now().date()
        return (
            TimeSlot.objects.filter(
                status='AVAILABLE',
                date__gte=today 
            )
            .select_related('doctor__user', 'doctor__specialty')
            .order_by('date', 'start_time')
        )
    
