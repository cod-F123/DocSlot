from django.db.models.signals import post_save
from django.dispatch import receiver
from django.db import transaction
from .models import DoctorSchedule
from .tasks import generate_slots_for_schedule_task


@receiver(post_save, sender = DoctorSchedule)
def trigger_slot_generation(sender, instance, created, raw, **kwargs):
    
    if raw:
        return
    
    if instance.is_active:
        transaction.on_commit(
            lambda : generate_slots_for_schedule_task.delay(instance.id, weeks_ahead =1)
        )
        