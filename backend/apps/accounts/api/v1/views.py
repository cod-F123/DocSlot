from rest_framework.generics import CreateAPIView, RetrieveUpdateAPIView
from rest_framework.permissions import IsAuthenticated
from apps.accounts.models import User
from .serializers import UserRegisterSerializer, UserSerializer


class UserRegisterApiView(CreateAPIView):
    serializer_class = UserRegisterSerializer
    queryset = User.objects.all()
    

class UserApiView(RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer
    
    def get_object(self, queryset):
        return self.request.user