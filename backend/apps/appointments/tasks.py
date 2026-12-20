from celery import shared_task
from django.db import transaction
from django.utils import timezone
from apps.scheduling.models import TimeSlot
from apps.appointments.models import Appointment


@shared_task
def release_expired_slots():
    now = timezone.now()

    expired_slot_ids = list(
        TimeSlot.objects.filter(
            status=TimeSlot.SlotStatus.PENDING,
            locked_until__lt=now
        ).values_list("id", flat=True)
    )

    if not expired_slot_ids:
        return "No expired slots found."

    with transaction.atomic():
        slots_count = TimeSlot.objects.filter(id__in=expired_slot_ids).update(
            status=TimeSlot.SlotStatus.AVAILABLE,
            locked_until=None
        )

        appointments_count = Appointment.objects.filter(
            time_slot_id__in=expired_slot_ids,
            status=Appointment.Status.PENDING
        ).delete()

    return f"Released {slots_count} slots, deleted {appointments_count} appointments."