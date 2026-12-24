from celery.app import shared_task
from django.utils import timezone
from datetime import timedelta, datetime
from .models import DoctorSchedule, TimeSlot


@shared_task
def generate_slots_for_schedule_task(schedule_id : int, weeks_ahead : int = 1):
    
    try:
        schedule = DoctorSchedule.objects.select_related("doctor").get(
            id = schedule_id,
            is_active=True
        )
    
    except DoctorSchedule.DoesNotExist:
        return f"Schedule {schedule_id} does not exist or is inactive."
    
    day_mapping = {
        'MON': 0, 'TUE': 1, 'WED': 2, 'THU': 3, 'FRI': 4, 'SAT': 5, 'SUN': 6
    }
    
    target_weekday = schedule.day_of_week
    
    if isinstance(target_weekday, str):
        
        target_weekday = day_mapping.get( target_weekday.upper(), target_weekday)
    
    target_weekday = int(target_weekday)
    
    today = timezone.now().date()
    current_time_now = timezone.now().time()
    
    days_until_target = (target_weekday - today.weekday()) % 7
    
    if days_until_target == 0 and schedule.end_time <= current_time_now:
        days_until_target = 7
    
    first_target_date = today + timedelta(days= days_until_target)
    duration = timedelta(minutes= schedule.slot_duration)
    slots_to_create = []
    slot_to_availabled = 0
    
    for week_idx in range(weeks_ahead):
        
        target_date = first_target_date + timedelta(weeks=week_idx)
        
        current_slot_datetime = datetime.combine(target_date, schedule.start_time)
        end_slot_datetime = datetime.combine(target_date, schedule.end_time)
        
        existing_slots = TimeSlot.objects.filter(doctor=schedule.doctor, date=target_date)
    
        existing_starts = set(
            existing_slots.values_list('start_time', flat=True)
        )
        
        slots_to_reactivate_times = []
        
        while current_slot_datetime + duration <= end_slot_datetime:
            slot_start = current_slot_datetime.time()
            slot_end = (current_slot_datetime + duration).time()
            
            is_past_today = (target_date == today and slot_start < current_time_now)
            
            if slot_start not in existing_starts:
                
                if not is_past_today:
                    slots_to_create.append(
                        TimeSlot(
                            doctor=schedule.doctor,
                            date=target_date,
                            start_time=slot_start,
                            end_time=slot_end,
                            status='AVAILABLE'
                        )
                    )
            
            else:
                
                if not is_past_today:
                    
                    slots_to_reactivate_times.append(slot_start)
                    
                
            current_slot_datetime += duration
        
        if slots_to_reactivate_times:
            updated_count = existing_slots.filter(
                start_time__in=slots_to_reactivate_times,
                status=TimeSlot.SlotStatus.UNAVAILABLE
            ).update(status=TimeSlot.SlotStatus.AVAILABLE)
            slot_to_availabled += updated_count
    
    if slots_to_create:
        TimeSlot.objects.bulk_create(slots_to_create)
    
    return f"Created or ReAvailabled {len(slots_to_create) + slot_to_availabled} slots for Doctor #{schedule.doctor_id} on target weekday {schedule.day_of_week}."
    
    