from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import RegisterSerializer
from .models import UserProfile


class RegisterView(APIView):
    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Registration successful!"},
                status=status.HTTP_201_CREATED
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )


class LoginView(APIView):
    def post(self, request):
        identity = request.data.get("identity")
        password = request.data.get("password")

        if not identity or not password:
            return Response(
                {"message": "Email/phone and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        user = User.objects.filter(email=identity).first()

        if not user:
            profile = UserProfile.objects.filter(phone=identity).select_related("user").first()
            if profile:
                user = profile.user

        if not user:
            return Response(
                {"message": "Invalid email/phone or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        authenticated_user = authenticate(
            username=user.username,
            password=password
        )

        if authenticated_user:
            refresh = RefreshToken.for_user(authenticated_user)

            return Response({
                "message": "Login successful",
                "username": authenticated_user.username,
                "refresh": str(refresh),
                "access": str(refresh.access_token)
            })

        return Response(
            {"message": "Invalid email/phone or password."},
            status=status.HTTP_401_UNAUTHORIZED
        )