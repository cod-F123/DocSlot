from rest_framework import serializers
from rest_framework.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _ 
from django.db import transaction   
from django.utils import timezone
from datetime import timedelta
from apps.appointments.models import Appointment, Payment
from apps.scheduling.models import TimeSlot
from apps.accounts.models import User
from apps.scheduling.api.v1.serializers import TimeSlotSerializer

class AppointmentBookingSerializer(serializers.ModelSerializer):
    
    time_slot = serializers.PrimaryKeyRelatedField(
        queryset=TimeSlot.objects.filter(status= TimeSlot.SlotStatus.AVAILABLE, date__gte = timezone.now().date() )
    )
    
    class Meta:
        model = Appointment
        fields = [
            "id", 
            "tracking_code", 
            "time_slot", 
            "patient_notes", 
            "created_at"
        ]
        read_only_fields = ["id", "tracking_code", "created_at"]
    
    def validate_time_slot(self, slot):
        
        slot_datetime = timezone.make_aware(
            timezone.datetime.combine(slot.date, slot.start_time)
        )
        
        if slot_datetime <= timezone.now():
            raise serializers.ValidationError(_("Cannot book a slot in the past."))
        
        return slot
        
    def create(self, validate_data):
        
        with transaction.atomic():
            
            slot = TimeSlot.objects.select_for_update().filter(id = validate_data.get("time_slot").id).first()
            
            if not slot or slot.status != TimeSlot.SlotStatus.AVAILABLE:
                raise ValidationError(
                    {"time_slot": _("This slot has already been booked or locked.")}
                )
            
            slot.status = TimeSlot.SlotStatus.PENDING
            slot.locked_until = timezone.now() + timedelta(minutes=15)
            slot.save(update_fields=["status", "locked_until"])
            
            return super().create(validate_data)
        
            
        

class AppointmentPatientSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
        ]


class AppointmentSerializer(serializers.ModelSerializer):
    
    patient = AppointmentPatientSerializer(read_only=True)
    time_slot = TimeSlotSerializer(read_only=True)
    
    class Meta:
        model = Appointment
        fields = [
            "id", 
            "tracking_code", 
            "patient", 
            "time_slot", 
            "status", 
            "patient_notes",
            "cancellation_reason",
            "created_at",
            "updated_at"
        ]
        
        read_only_fields = [
            "id", 
            "tracking_code",
            "status",
            "created_at",
            "updated_at"
        ]
    
    def to_representation(self, instance):
        
        rep = super().to_representation(instance)
        
        request = self.context.get("request")

        if not request.parser_context.get("kwargs").get("tracking_code"):
           
           rep.pop("patient")
           rep.pop("patient_notes")
           rep.pop("cancellation_reason") 
           
        
        return rep


class PaymentSerializer(serializers.ModelSerializer):
    appointment = serializers.PrimaryKeyRelatedField(
        queryset=Appointment.objects.filter(
            status=Appointment.Status.PENDING
        ).select_related("time_slot__doctor")
    )

    class Meta:
        model = Payment
        fields = [
            "id",
            "appointment",
            "amount",
            "gateway",         
            "status",
            "reference_id",  
            "paid_at",
            "created_at",
        ]
        read_only_fields = [
            "id",
            "amount",
            "gateway",
            "status",
            "reference_id",
            "paid_at",
            "created_at",
        ]

    def validate_appointment(self, appointment):
        user = self.context["request"].user

        if appointment.patient_id != user.id:
            raise serializers.ValidationError(_("Appointment not found."))

        time_slot = appointment.time_slot
        if time_slot.locked_until and time_slot.locked_until <= timezone.now():
            raise serializers.ValidationError(
                _("Reservation time has expired. Please select a slot again.")
            )

        return appointment

    def create(self, validated_data):
        appointment = validated_data["appointment"]
        
        validated_data["amount"] = appointment.time_slot.doctor.consultation_fee
        
        return super().create(validated_data)
