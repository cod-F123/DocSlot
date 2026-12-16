from django.contrib import admin
from .models import DoctorSchedule, TimeSlot

# Register your models here.

@admin.register(DoctorSchedule)
class DoctorScheduleAdmin(admin.ModelAdmin):
    list_display = ('doctor', 'day_of_week', 'start_time', 'end_time', 'slot_duration', 'is_active')
    list_filter = ('day_of_week', 'is_active', 'doctor__specialty')
    search_fields = ('doctor__user__first_name', 'doctor__user__last_name', 'doctor__user__email')


@admin.register(TimeSlot)
class TimeSlotAdmin(admin.ModelAdmin):
    list_display = ('doctor', 'date', 'start_time', 'end_time', 'status', 'locked_until')
    list_filter = ('status', 'date', 'doctor__specialty')
    search_fields = ('doctor__user__first_name', 'doctor__user__last_name', 'doctor__user__email')
    date_hierarchy = 'date'
    ordering = ('-date', 'start_time')