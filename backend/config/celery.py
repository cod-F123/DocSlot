from celery import Celery
from celery.schedules import crontab
import os

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.local')

app = Celery("docslot")

app.config_from_object('django.conf:settings', namespace='CELERY')

app.autodiscover_tasks()

app.conf.beat_schedule = {
    'release-expired-slots-every-5-minutes': {
        'task': 'apps.appointments.tasks.release_expired_slots',
        # 'schedule': crontab(minute='*/5'), 
        'schedule' : 60
    },
}
    
