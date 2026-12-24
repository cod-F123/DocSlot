from rest_framework.viewsets import GenericViewSet
from rest_framework import mixins
from rest_framework.permissions import IsAuthenticated
from apps.appointments.models import Appointment, Payment
from .serializers import AppointmentBookingSerializer, AppointmentSerializer, PaymentSerializer
from .permissions import IsAppointmentPatientOrDoctor


class AppointmentApiViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    GenericViewSet
):
    lookup_field = "tracking_code"
    lookup_url_kwarg = "tracking_code"

    def get_permissions(self):
        if self.action == "create":
            return [IsAuthenticated()]
        return [IsAuthenticated(), IsAppointmentPatientOrDoctor()]

    def get_queryset(self):
        user = self.request.user

        queryset = Appointment.objects.select_related(
            "patient",
            "time_slot",
            "time_slot__doctor",
            "time_slot__doctor__user",
            "time_slot__doctor__specialty",
        )

        if hasattr(user, "doctor_profile"):
            return queryset.filter(time_slot__doctor=user.doctor_profile).exclude(status= Appointment.Status.PENDING)

        return queryset.filter(patient=user)

    def get_serializer_class(self):
        if self.action == "create":
            return AppointmentBookingSerializer
        return AppointmentSerializer

    def perform_create(self, serializer):
        serializer.save(patient=self.request.user)

class PaymentViewSet(
    mixins.CreateModelMixin,
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    GenericViewSet,
):
    permission_classes = [IsAuthenticated]
    serializer_class = PaymentSerializer

    def get_queryset(self):
        return (
            Payment.objects
            .filter(appointment__patient=self.request.user)
            .select_related(
                "appointment",
                "appointment__time_slot",
                "appointment__time_slot__doctor",
            )
        )