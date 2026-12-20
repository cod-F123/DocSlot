import uuid
from django.db import models
from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _ 
from apps.scheduling.models import TimeSlot

User = get_user_model()

# Create your models here.

class Appointment(models.Model):
    """
    Main appointment booking record connecting a patient to a TimeSlot.
    """
    class Status(models.TextChoices):
        PENDING = 'PENDING', _('Pending Confirmation / Payment')
        CONFIRMED = 'CONFIRMED', _('Confirmed')
        COMPLETED = 'COMPLETED', _('Completed')
        CANCELLED = 'CANCELLED', _('Cancelled')
        CANCELLED_BY_PATIENT = 'CANCELLED_PATIENT', _('Cancelled by Patient')
        CANCELLED_BY_DOCTOR = 'CANCELLED_DOCTOR', _('Cancelled by Doctor')
        NO_SHOW = 'NO_SHOW', _('Patient No Show')
        
    
    tracking_code = models.UUIDField(
        default=uuid.uuid4,
        editable=False,
        unique=True,
        verbose_name=_("Tracking Code")
    )
    patient = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='appointments',
        limit_choices_to={'role': 'PATIENT'},
        verbose_name=_("Patient")
    )
    
    time_slot = models.OneToOneField(
        TimeSlot,
        on_delete=models.PROTECT,
        related_name='appointment',
        verbose_name=_("Time Slot")
    )
    
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
        verbose_name=_("Status")
    )
    
    patient_notes = models.TextField(
        blank=True,
        help_text=_("Patient symptoms or reason for visit."),
        verbose_name=_("Patient Notes")
    )
    
    cancellation_reason = models.TextField(
        blank=True,
        verbose_name=_("Cancellation Reason")
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True, 
        verbose_name=_("Created At")
    )
    
    updated_at = models.DateTimeField(
        auto_now=True, 
        verbose_name=_("Updated At")
    )
    
    class Meta:
        verbose_name = _("Appointment")
        verbose_name_plural = _("Appointments")
        ordering = ['-created_at']
        
    def __str__(self):
        return f"Appointment #{self.tracking_code.hex[:8]} - {self.patient.get_full_name() or self.patient.email}"
    

class Payment(models.Model):
    """
    Payment transaction record for an appointment.
    """
    
    class PaymentStatus(models.TextChoices):
        INITIATED = 'INITIATED', _('Initiated')
        PAID = 'PAID', _('Paid')
        FAILED = 'FAILED', _('Failed')
        REFUNDED = 'REFUNDED', _('Refunded')
        
    appointment = models.ForeignKey(
        Appointment,
        on_delete=models.CASCADE,
        related_name='payments',
        verbose_name=_("Appointment")
    )
    
    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name=_("Amount")
    )
    
    gateway = models.CharField(
        max_length=50,
        default='zarinpal',
        verbose_name=_("Payment Gateway")
    )
    
    status = models.CharField(
        max_length=15,
        choices=PaymentStatus.choices,
        default=PaymentStatus.INITIATED,
        db_index=True,
        verbose_name=_("Payment Status")
    )
    
    authority = models.CharField(
        max_length=100,
        blank=True,
        help_text=_("Gateway transaction token or authority code."),
        verbose_name=_("Gateway Authority / Token")
    )
    
    reference_id = models.CharField(
        max_length=100,
        blank=True,
        help_text=_("Bank reference or tracking code after successful payment."),
        verbose_name=_("Bank Reference ID")
    )
    
    paid_at = models.DateTimeField(
        null=True, 
        blank=True, 
        verbose_name=_("Paid At")
    )
    
    created_at = models.DateTimeField(
        auto_now_add=True, 
        verbose_name=_("Created At")
    )

    class Meta:
        verbose_name = _("Payment")
        verbose_name_plural = _("Payments")
        ordering = ['-created_at']

    def __str__(self):
        return f"Payment {self.amount} for Appt #{self.appointment.tracking_code.hex[:8]} ({self.get_status_display()})"

