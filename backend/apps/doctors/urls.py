from django.urls import path, include

app_name = "doctors"

urlpatterns = [
    path('api/v1/', include("apps.doctors.api.v1.urls"), name="doctors-api-v1"),
]
