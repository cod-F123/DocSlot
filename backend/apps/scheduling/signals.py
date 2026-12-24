from django.db.models.signals import post_save, pre_save, post_delete
from django.dispatch import receiver
from django.db import transaction
from django.utils import timezone
from datetime import timedelta
from .models import DoctorSchedule, TimeSlot
from .tasks import generate_slots_for_schedule_task


@receiver(post_save, sender = DoctorSchedule)
def trigger_slot_generation(sender, instance, created, raw, **kwargs):
    
    if raw:
        return
    
    if instance.is_active:
        transaction.on_commit(
            lambda : generate_slots_for_schedule_task.delay(instance.id, weeks_ahead =2)
        )
        
        
@receiver(pre_save, sender=DoctorSchedule)
def detect_schedule_deactivation(sender, instance,**kwargs):
    
    instance._was_deactivated = False

    if not instance.pk:
        return

    previous = sender.objects.filter(pk=instance.pk).values("is_active").first()
    instance._was_deactivated = (
        previous is not None
        and previous["is_active"]
        and not instance.is_active
    )
    

@receiver(post_save, sender=DoctorSchedule)
def deactivate_schedule_slots(sender, instance, **kwargs):
    
    if not getattr(instance, "_was_deactivated", False):
        return
    
    day_mapping = {
        'MON': 0, 'TUE': 1, 'WED': 2, 'THU': 3, 'FRI': 4, 'SAT': 5, 'SUN': 6
    }
    
    target_weekday = instance.day_of_week
    
    if isinstance(target_weekday, str):
        
        target_weekday = day_mapping.get( target_weekday.upper(), target_weekday)
    
    target_weekday = int(target_weekday)
    
    today = timezone.now().date()
    current_time_now = timezone.now().time()
    

    django_week_day = (target_weekday + 1) % 7 + 1

    unbooked_slots = TimeSlot.objects.filter(
        doctor=instance.doctor,
        date__gte= today,
        date__week_day=django_week_day,
        status=TimeSlot.SlotStatus.AVAILABLE
    )
    
    unbooked_slots.update(status = TimeSlot.SlotStatus.UNAVAILABLE)
    
    
@receiver(post_delete, sender = DoctorSchedule)
def delete_availbale_slots(sender, instance, **kwargs):
    day_mapping = {
        'MON': 0, 'TUE': 1, 'WED': 2, 'THU': 3, 'FRI': 4, 'SAT': 5, 'SUN': 6
    }
    
    target_weekday = instance.day_of_week
    
    if isinstance(target_weekday, str):
        
        target_weekday = day_mapping.get( target_weekday.upper(), target_weekday)
    
    target_weekday = int(target_weekday)
    
    today = timezone.now().date()
    current_time_now = timezone.now().time()
    

    django_week_day = (target_weekday + 1) % 7 + 1

    unbooked_slots = TimeSlot.objects.filter(
        doctor=instance.doctor,
        date__gte= today,
        date__week_day=django_week_day,
        status=TimeSlot.SlotStatus.AVAILABLE
    )
    
    unbooked_slots.delete()