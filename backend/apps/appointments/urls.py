from django.urls import path, include

app_name = "appointments"

urlpatterns = [
    path('api/v1/', include("apps.appointments.api.v1.urls"), name = "appointments-api-v1"),
]
