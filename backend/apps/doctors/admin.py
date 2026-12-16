from django.contrib import admin
from django.utils.translation import gettext_lazy as _ 
from .models import Specialty, DoctorProfile

# Register your models here.

@admin.register(Specialty)
class SpecialtyAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug')
    prepopulated_fields = {'slug' : ('name',)}
    search_fields = ('name',)
    

@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = (
        'get_doctor_name',
        'specialty',
        'medical_license_number',
        'consultation_fee',
        'is_verified',
        'created_at',
    )
    list_filter = ('is_verified', 'specialty', 'created_at')
    search_fields = (
        'user__email',
        'user__first_name',
        'user__last_name',
        'medical_license_number',
    )
    list_editable = ('is_verified', 'consultation_fee')
    autocomplete_fields = ('user', 'specialty')

    @admin.display(description=_("Doctor Name"))
    def get_doctor_name(self, obj):
        return obj.user.get_full_name() or obj.user.email