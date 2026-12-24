from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.core.exceptions import ValidationError
from django.utils.translation import gettext_lazy as _
from apps.doctors.models import DoctorProfile

# Create your models here.

class Weekday(models.IntegerChoices):
    MONDAY = 0, _('Monday')
    TUESDAY = 1, _('Tuesday')
    WEDNESDAY = 2, _('Wednesday')
    THURSDAY = 3, _('Thursday')
    FRIDAY = 4, _('Friday')
    SATURDAY = 5, _('Saturday')
    SUNDAY = 6, _('Sunday')
    

class DoctorSchedule(models.Model):
    """
    Weekly recurring working shift of a doctor.
    Example: Mondays from 09:00 to 13:00, 30 min per patient.
    """
    
    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name= 'schedules',
        verbose_name= _('Doctor')
    )
    
    day_of_week = models.IntegerField(
        choices= Weekday.choices,
        verbose_name= _('Day of Week')
    )
    
    start_time = models.TimeField(
        verbose_name= _('Shift Start Time')
    )
    
    end_time = models.TimeField(
        verbose_name= _('Shift End Time')
    )
    
    slot_duration = models.PositiveIntegerField(
        default=30,
        validators=[MinValueValidator(5), MaxValueValidator(180)],
        help_text=_("Duration in minutes per appointment"),
        verbose_name=_("Slot Duration (mins)")
    )
    
    is_active = models.BooleanField(
        default=True,
        verbose_name= _("Is Active")
    )
    
    class Meta:
        verbose_name = _("Doctor Schedule")
        verbose_name_plural = _("Doctor Schedules")
        ordering = ['doctor', 'day_of_week', 'start_time']
        
    
    def clean(self):
        super().clean()
        if self.start_time and self.end_time and self.start_time >= self.end_time:
            raise ValidationError({
                'end_time': _("End time must be later than start time.")
            })
        
    def __str__(self):
        return f"{self.doctor} | {self.get_day_of_week_display()} ({self.start_time.strftime('%H:%M')} - {self.end_time.strftime('%H:%M')})"
    

class TimeSlot(models.Model):
    """
    Concrete appointment slot for a specific date and time.
    """
    
    class SlotStatus(models.TextChoices):
        AVAILABLE = 'AVAILABLE', _('Available')
        PENDING = 'PENDING', _('Pending Payment / Locked')
        BOOKED = 'BOOKED', _('Booked')
        CANCELLED = 'CANCELLED', _('Cancelled')
        EXPIRED = 'EXPIRED', _('Expired')
        UNAVAILABLE = 'UNAVAILABLE', _('Unavailable')
    
    doctor = models.ForeignKey(
        DoctorProfile,
        on_delete=models.CASCADE,
        related_name='time_slots',
        verbose_name=_("Doctor")
    )
    
    date = models.DateField(
        db_index=True,
        verbose_name= _("Date")
    )
    
    start_time = models.TimeField(
        verbose_name= _("Start Time")
    )
    
    end_time = models.TimeField(
        verbose_name= _("End Time")
    )
    
    status = models.CharField(
        max_length=15,
        choices= SlotStatus.choices,
        default= SlotStatus.AVAILABLE,
        db_index=True,
        verbose_name= _("Status")
    )
    
    locked_until = models.DateTimeField(
        blank=True,
        null=True,
        help_text=_("Temporary hold timestamp during checkout/payment process to prevent race conditions."),
        verbose_name=_("Locked Until")
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name= _("Created At")
    )
    
    class Meta:
        verbose_name = _("Time Slot")
        verbose_name_plural = _("Time Slots")
        ordering = ['date', 'start_time']
        
        constraints = [
            models.UniqueConstraint(
                fields= ["doctor", "date", "start_time"],
                name = 'unique_doctor_slot_at_time'
            )
        ]
    
    def clean(self):
        super().clean()
        if self.start_time and self.end_time and self.start_time >= self.end_time:
            raise ValidationError({
                'end_time': _("End time must be later than start time.")
            })
    
    def __str__(self):
        return f"{self.doctor} | {self.date} ({self.start_time} - {self.end_time}) - {self.get_status_display()}"