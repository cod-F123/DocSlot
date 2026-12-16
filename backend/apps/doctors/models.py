from django.db import models
from django.utils.translation import gettext_lazy as _ 
from django.contrib.auth import get_user_model
from django.utils.text import slugify


User = get_user_model()

# Create your models here.

class Specialty(models.Model):
    
    name = models.CharField(
        max_length=100, unique=True, verbose_name=_("Specialty Name")
    )
    
    slug = models.SlugField(
        max_length=120,  unique=True, blank=True, null=True, verbose_name=_("Slug")
    )
    
    description = models.TextField(
        blank=True, verbose_name=_("Description")
    )
    
    icon = models.ImageField(
        upload_to='specialties/', blank=True, null=True, verbose_name=_("Icon")
    )
    
    class Meta:
        verbose_name = _("Specialty")
        verbose_name_plural = _("Specialties")
        ordering = ["name"]
        
    def save(self, *args, **kwargs):
        
        if not self.slug:
            self.slug = slugify(self.name)
        
        super().save(*args, **kwargs)
     
    def __str__(self):
        return self.name
       

class DoctorProfile(models.Model):
    
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='doctor_profile',
        limit_choices_to={'role': 'DOCTOR'},
        verbose_name=_("User Account")
    )
    
    specialty = models.ForeignKey(
        Specialty,
        on_delete=models.SET_NULL,
        null=True,
        related_name='doctors',
        verbose_name=_("Specialty")
    )
    medical_license_number = models.CharField(
        max_length=50,
        unique=True,
        verbose_name=_("Medical License Number")
    )
    bio = models.TextField(blank=True, verbose_name=_("Biography"))
    consultation_fee = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0.00,
        verbose_name=_("Consultation Fee")
    )
    is_verified = models.BooleanField(
        default=False,
        verbose_name=_("Verified by Admin")
    )
    avatar = models.ImageField(upload_to='doctors/avatars/', blank=True, null=True, verbose_name=_("Avatar"))
    
    created_at = models.DateTimeField(auto_now_add=True, verbose_name=_("Created At"))
    updated_at = models.DateTimeField(auto_now=True, verbose_name=_("Updated At"))
    
    class Meta:
        verbose_name = _("Doctor Profile")
        verbose_name_plural = _("Doctor Profiles")
        ordering = ["-created_at"]
        
    
    def __str__(self):
        return f"Dr. {self.user.get_full_name() or self.user.email} - {self.specialty.name if self.specialty else 'General'}"
    