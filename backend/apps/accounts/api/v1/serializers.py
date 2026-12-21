from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from django.core import exceptions
from django.utils.translation import gettext_lazy as _
from apps.accounts.models import User

class UserRegisterSerializer(serializers.ModelSerializer):
    
    password2 = serializers.CharField(
        max_length=128, write_only=True
    )
    
    role = serializers.ChoiceField(choices=(("DOCTOR","DOCTOR"),("PATIENT","PATIENT")), write_only=True, default="PATIENT")
    
    def validate(self, attrs):
        validated_data = super().validate(attrs)
        
        password1 = validated_data.get("password")
        password2 = validated_data.pop("password2", None)
        
        if password1 != password2:
            raise serializers.ValidationError({"password" : _("Two passwords don't match.")})
        
        try:
            validate_password(password=password1)
        
        except exceptions.ValidationError as e:
            raise serializers.ValidationError({"password":list(e.messages)})
        
        return validated_data
    
    def create(self, validated_data):
        return User.objects.create_user(**validated_data)
        
        
    class Meta:
        model = User 
        fields = ["email", "role", "password", "password2", "first_name", "last_name"]


class UserSerializer(serializers.ModelSerializer):
    
    full_name = serializers.CharField(read_only=True, source="get_full_name")
    
    class Meta:
        model = User 
        fields = ["email", "first_name", "last_name", "full_name"]
        read_only_fields = ["email"]