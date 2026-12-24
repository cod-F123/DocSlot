from rest_framework import serializers  
from django.utils.translation import gettext_lazy as _
from apps.scheduling.models import DoctorSchedule, TimeSlot
from apps.doctors.api.v1.serializers import DoctorProfileSerializer

class DoctorScheduleSerializer(serializers.ModelSerializer):
        
    class Meta:
        model = DoctorSchedule
        fields = [
            "id", 
            "day_of_week", 
            "start_time", 
            "end_time", 
            "slot_duration", 
            "is_active"
        ]
    
        read_only_fields = ["id", ]
        
    def validate(self, attrs):
        
        start = attrs.get('start_time') or (self.instance and self.instance.start_time)
        end = attrs.get('end_time') or (self.instance and self.instance.end_time)        
        
        if start and end and end <= start:
            raise serializers.ValidationError({
                "end_time" : _("End time must be after start time.")
            })
        
        is_active = attrs.get('is_active', getattr(self.instance, 'is_active', True))
        day_of_week = attrs.get('day_of_week', getattr(self.instance, 'day_of_week', None))
        
        if is_active and day_of_week is not None:
            
            request = self.context.get("request")
            doctor = getattr(request.user, "doctor_profile", None)
            
            qs = DoctorSchedule.objects.filter(
                doctor=doctor,
                day_of_week=day_of_week,
                is_active=True
            )
            if self.instance:
                qs = qs.exclude(pk=self.instance.pk)
                
            if qs.exists():
                raise serializers.ValidationError({
                    "day_of_week" : _("There is currently an active work schedule for this day of the week. First, disable or edit it.")
                })
        
        return attrs        
    
    def create(self, validated_data):
        
        validated_data['doctor'] = self.context["request"].user.doctor_profile
        
        return DoctorSchedule.objects.create(**validated_data)
        
        

class TimeSlotSerializer(serializers.ModelSerializer):
        
    class Meta:
        model = TimeSlot
        fields = [
            "id", 
            "doctor", 
            "date", 
            "start_time",
            "end_time",
            "status",
            "locked_until",
            "created_at"
        ]
    