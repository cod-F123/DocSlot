from rest_framework.permissions import BasePermission

class IsAppointmentPatientOrDoctor(BasePermission):
    
    def has_object_permission(self, request, view, obj):
        user = request.user

        if not user or not user.is_authenticated:
            return False

        is_patient = obj.patient_id == user.id

        is_doctor = (
            hasattr(user, "doctor_profile")
            and obj.time_slot.doctor_id == user.doctor_profile.id
        )

        return is_patient or is_doctor