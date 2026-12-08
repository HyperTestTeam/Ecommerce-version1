
from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.db import transaction

from rest_framework.decorators import (
    api_view,
    permission_classes,
)
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAdminUser

from rest_framework_simplejwt.tokens import RefreshToken

from .models import UserProfile


# =========================================
# USER SIGNUP API
# =========================================

@api_view(["POST"])
def signup(request):

    data = request.data

    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    phone = str(data.get("phone", "")).strip()
    gender = str(data.get("gender", "")).strip()
    password = data.get("password", "")

    # REQUIRED FIELD VALIDATION
    if not name or not email or not phone or not password:
        return Response(
            {"error": "Please fill all required fields."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # PHONE VALIDATION
    if len(phone) != 10 or not phone.isdigit():
        return Response(
            {"error": "Enter a valid 10-digit phone number."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # EMAIL DUPLICATE CHECK
    if User.objects.filter(email__iexact=email).exists():
        return Response(
            {"error": "This email is already registered."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # PHONE DUPLICATE CHECK
    if UserProfile.objects.filter(phone=phone).exists():
        return Response(
            {"error": "This phone number is already registered."},
            status=status.HTTP_400_BAD_REQUEST
        )

    # SPLIT FULL NAME
    first_name = name.split()[0]
    last_name = " ".join(name.split()[1:])

    # PASSWORD VALIDATION
    try:
        validate_password(password)

    except ValidationError as error:
        return Response(
            {"error": list(error.messages)},
            status=status.HTTP_400_BAD_REQUEST
        )

    # CREATE USER AND PROFILE
    try:
        with transaction.atomic():

            user = User.objects.create_user(
                username=email,
                email=email,
                password=password,
                first_name=first_name,
                last_name=last_name
            )

            UserProfile.objects.create(
                user=user,
                phone=phone,
                gender=gender
            )

        return Response(
            {
                "message": "Account created successfully.",
                "user": {
                    "id": user.id,
                    "name": name,
                    "email": user.email,
                    "phone": phone,
                    "gender": gender
                }
            },
            status=status.HTTP_201_CREATED
        )

    except Exception as error:
        print("Registration Error:", error)

        return Response(
            {"error": "Registration failed. Please try again."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# =========================================
# USER LOGIN API WITH JWT AUTHENTICATION
# =========================================

@api_view(["POST"])
def login(request):

    try:
        email = str(request.data.get("email", "")).strip().lower()
        password = request.data.get("password", "")

        # REQUIRED FIELD VALIDATION
        if not email or not password:
            return Response(
                {"error": "Email and password are required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # FIND USER USING EMAIL
        user_obj = User.objects.filter(
            email__iexact=email
        ).first()

        if user_obj is None:
            return Response(
                {"error": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # ACCOUNT STATUS CHECK
        if not user_obj.is_active:
            return Response(
                {"error": "Your account is inactive."},
                status=status.HTTP_403_FORBIDDEN
            )

        # AUTHENTICATE USING DJANGO USERNAME
        user = authenticate(
            request,
            username=user_obj.username,
            password=password
        )

        if user is None:
            return Response(
                {"error": "Invalid email or password."},
                status=status.HTTP_401_UNAUTHORIZED
            )

        # DETERMINE USER ROLE
        role = "admin" if user.is_staff else "customer"

        # GENERATE JWT TOKENS
        refresh = RefreshToken.for_user(user)
        access = refresh.access_token

        # LOGIN SUCCESS RESPONSE
        return Response(
            {
                "message": "Login successful.",
                "access": str(access),
                "refresh": str(refresh),

                "user": {
                    "id": user.id,
                    "name": user.get_full_name() or user.username,
                    "email": user.email,
                    "role": role
                }
            },
            status=status.HTTP_200_OK
        )

    except Exception as error:

        import traceback

        # PRINT COMPLETE ERROR IN BACKEND TERMINAL
        print("\n========== LOGIN API ERROR ==========")
        traceback.print_exc()
        print("=====================================\n")

        return Response(
            {
                "error": "Login failed due to a server error.",
                "debug_error": str(error)
            },
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )


# =========================================
# ADMIN - REGISTERED USERS LIST API
# =========================================

@api_view(["GET"])
@permission_classes([IsAdminUser])
def admin_users_list(request):

    users = User.objects.filter(
        is_staff=False,
        is_superuser=False
    ).order_by("-date_joined")

    data = []

    for user in users:

        profile = UserProfile.objects.filter(
            user=user
        ).first()

        data.append({
            "id": user.id,
            "name": user.get_full_name() or user.username,
            "email": user.email,
            "phone": profile.phone if profile else "",
            "gender": profile.gender if profile else "",
            "date_joined": user.date_joined,
            "is_active": user.is_active,
            "role": "customer"
        })

    return Response(
        {
            "total_users": len(data),
            "users": data
        },
        status=status.HTTP_200_OK
    )
