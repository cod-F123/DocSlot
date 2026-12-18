from django.urls import path, include

app_name = "scheduling"

urlpatterns = [
    path('api/v1/', include("apps.scheduling.api.v1.urls"), name='scheduling-api-v1'),
]

