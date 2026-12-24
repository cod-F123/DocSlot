from rest_framework import serializers
from django.utils.translation import gettext_lazy as _
from apps.doctors.models import DoctorProfile, Specialty


class SpecialtySerializer(serializers.ModelSerializer):
    
    class Meta:
        
        model = Specialty
        fields = ['id', 'name', 'slug', 'description', 'icon']


class DoctorProfileApplySerializer(serializers.ModelSerializer):
    
    specialty_id = serializers.PrimaryKeyRelatedField(
        queryset=Specialty.objects.all(),
        source="specialty",
        write_only=True
    )
    
    specialty = SpecialtySerializer(read_only=True)
    
    class Meta:
        model = DoctorProfile
        fields = [
            'id',
            'specialty',
            'specialty_id',
            'medical_license_number',
            'consultation_fee',
            'bio',
            'avatar',
            'is_verified',
            'created_at',
        ]
        read_only_fields = ['id', 'is_verified', 'created_at']
    
    def validate(self, attrs):
        user = self.context["request"].user
        
        if user.role != "DOCTOR":
            raise serializers.ValidationError(_("Only users with DOCTOR role can apply for a doctor profile."))
        
        return attrs

    def create(self, validated_data):
        user = self.context["request"].user
        
        if DoctorProfile.objects.filter(user=user).exists():
            raise serializers.ValidationError(_("Doctor profile already exists for this account."))
        
        return DoctorProfile.objects.create(user=user, **validated_data)
    
    def validate_medical_license_number(self, value):
        if self.instance and self.instance.is_verified and self.instance.medical_license_number != value:
            raise serializers.ValidationError(
                _("Medical license number cannot be changed. Please contact admin support.")
            )
        return value
        

class DoctorProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)
    email = serializers.EmailField(source='user.email', read_only=True)
    specialty = SpecialtySerializer(read_only=True)

    class Meta:
        model = DoctorProfile
        fields = [
            'id',
            'full_name',
            'email',
            'specialty',
            'medical_license_number',
            'consultation_fee',
            'bio',
            'avatar',
        ]


