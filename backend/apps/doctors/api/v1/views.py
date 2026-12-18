from rest_framework import generics
from rest_framework.viewsets import ReadOnlyModelViewSet
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.filters import SearchFilter
from django_filters.rest_framework import DjangoFilterBackend
from apps.doctors.models import DoctorProfile, Specialty
from .serializers import (
    SpecialtySerializer, 
    DoctorProfileApplySerializer, 
    DoctorProfileSerializer
)
from apps.doctors.api.permissions import IsDoctorUser

class DoctorProfileMeApiView(generics.RetrieveUpdateAPIView, generics.CreateAPIView):
    
    permission_classes = [IsAuthenticated, IsDoctorUser]
    serializer_class = DoctorProfileApplySerializer
    
    def get_object(self):
        return generics.get_object_or_404(DoctorProfile, user= self.request.user)
    

class DoctorPublicApiViewSet(ReadOnlyModelViewSet):
    
    permission_classes = [AllowAny, ]
    serializer_class = DoctorProfileSerializer
    
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ['specialty__slug']
    search_fields = [
        'user__first_name',
        'user__last_name',
        'specialty__name',
    ]
    
    lookup_field = "id"
    lookup_url_kwarg = "id"
    
    
    def get_queryset(self):
        
        return DoctorProfile.objects.filter(is_verified=True).select_related('user', 'specialty').order_by('-created_at')
    

class SpecialtyListApiView(generics.ListAPIView):
    
    permission_classes = [AllowAny, ]
    serializer_class = SpecialtySerializer
    queryset = Specialty.objects.all()
    