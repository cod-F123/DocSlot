from django.urls import path
from rest_framework.routers import DefaultRouter
from . import views 

app_name = "api-v1"


router = DefaultRouter()
router.register("approintments", views.AppointmentApiViewSet, "approintments")
router.register("payment", views.PaymentViewSet, "payment")

urlpatterns = [
]

urlpatterns += router.urls
