from rest_framework import status
from rest_framework.response import Response
from rest_framework.decorators import api_view
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from django.views.decorators.http import require_http_methods

from django.contrib.auth.hashers import check_password
from django.conf import settings

from users.models import User

from .jwtutils import generate_jwt, get_user_from_jwt


# LOGIN user
@csrf_exempt
@api_view(["POST", "OPTIONS"])
def login(request):
    # Handle preflight OPTIONS request
    if request.method == "OPTIONS":
        response = Response(status=status.HTTP_200_OK)
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type, Authorization, X-Requested-With"
        response["Access-Control-Max-Age"] = "86400"
        return response
    
    username = request.data.get("username")
    password = request.data.get("password")

    # Invalid username or password
    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        response = Response(
            {"error": "Invalid username or password"},
            status=status.HTTP_401_UNAUTHORIZED,
        )
        response["Access-Control-Allow-Origin"] = "*"
        return response

    if check_password(password, user.password):
        # Successful login
        token = generate_jwt(user)

        response = Response(
            {
                "message": "Login successful",
                "token": token,
            },
            status=status.HTTP_200_OK,
        )
        response["Access-Control-Allow-Origin"] = "*"
        return response
    else:
        # Invalid password
        response = Response(
            {"error": "Invalid username or password"},
            status=status.HTTP_401_UNAUTHORIZED,
        )
        response["Access-Control-Allow-Origin"] = "*"
        return response
