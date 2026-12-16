from django.contrib import admin
from .models import Appointment, Payment


class PaymentInline(admin.TabularInline):
    model = Payment
    extra = 0
    readonly_fields = ('amount', 'gateway', 'status', 'authority', 'reference_id', 'paid_at', 'created_at')
    can_delete = False


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = (
        'get_short_code',
        'get_patient_name',
        'get_doctor_name',
        'get_slot_datetime',
        'status',
        'created_at',
    )
    list_filter = ('status', 'created_at', 'time_slot__doctor__specialty')
    search_fields = (
        'tracking_code',
        'patient__email',
        'patient__first_name',
        'patient__last_name',
        'time_slot__doctor__user__first_name',
        'time_slot__doctor__user__last_name',
    )
    inlines = [PaymentInline]
    date_hierarchy = 'created_at'

    @admin.display(description="Tracking Code")
    def get_short_code(self, obj):
        return f"#{obj.tracking_code.hex[:8]}"

    @admin.display(description="Patient")
    def get_patient_name(self, obj):
        return obj.patient.get_full_name() or obj.patient.email

    @admin.display(description="Doctor")
    def get_doctor_name(self, obj):
        return obj.time_slot.doctor.user.get_full_name() or obj.time_slot.doctor.user.email

    @admin.display(description="Date & Time")
    def get_slot_datetime(self, obj):
        return f"{obj.time_slot.date} ({obj.time_slot.start_time.strftime('%H:%M')})"


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ('appointment', 'amount', 'gateway', 'status', 'reference_id', 'paid_at', 'created_at')
    list_filter = ('status', 'gateway', 'created_at')
    search_fields = ('reference_id', 'authority', 'appointment__tracking_code')
    date_hierarchy = 'created_at'
