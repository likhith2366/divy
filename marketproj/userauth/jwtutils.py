import jwt

from datetime import datetime, timedelta
from rest_framework.response import Response
from functools import wraps

from django.conf import settings
from users.models import User


def generate_jwt(user):
    payload = {
        "user_id": user.id,
        "username": user.username,
        "role": user.role,
        "exp": datetime.utcnow() + timedelta(seconds=settings.JWT_EXP_DELTA_SECONDS),
    }
    token = jwt.encode(payload, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
    return token


def jwt_required(func):
    @wraps(func)
    def wrapper(request, *args, **kwargs):
        auth_header = request.headers.get("Authorization")
        print(f"JWT Debug - Auth header: {auth_header}")

        if not auth_header or not auth_header.startswith("Bearer "):
            print("JWT Debug - Header missing or invalid format")
            return Response(
                {"error": "Authorization header missing or invalid"}, status=401
            )

        token = auth_header.split(" ")[1]
        print(f"JWT Debug - Token: {token[:20]}...")

        try:
            print(f"JWT Debug - Decoding with secret: {settings.JWT_SECRET[:10]}...")
            print(f"JWT Debug - Algorithm: {settings.JWT_ALGORITHM}")

            payload = jwt.decode(
                token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
            )
            print(f"JWT Debug - Decoded payload: {payload}")

            user_id = payload.get("user_id")
            print(f"JWT Debug - Looking for user_id: {user_id}")

            request.user = User.objects.get(id=user_id)
            print(f"JWT Debug - Found user: {request.user}")

        except jwt.ExpiredSignatureError:
            print("JWT Debug - Token expired")
            return Response({"error": "Token expired"}, status=401)
        except jwt.InvalidTokenError as e:
            print(f"JWT Debug - Invalid token: {e}")
            return Response({"error": "Invalid token"}, status=401)
        except User.DoesNotExist:
            print(f"JWT Debug - User not found: {user_id}")
            return Response({"error": "User not found"}, status=401)
        except Exception as e:
            print(f"JWT Debug - Unexpected error: {e}")
            return Response({"error": "Authentication error"}, status=401)

        return func(request, *args, **kwargs)

    return wrapper


def get_user_from_request(request):
    try:
        token = request.headers.get("Authorization").split(" ")[1]
        return get_user_from_jwt(token)
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError, User.DoesNotExist):
        return None


def get_user_from_jwt(token):
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
        )
        user_id = payload.get("user_id")
        return User.objects.get(id=user_id)
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError, User.DoesNotExist):
        return None


def get_role_from_request(request):
    try:
        token = request.headers.get("Authorization").split(" ")[1]
        return get_role_from_jwt(token)
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError, User.DoesNotExist):
        return None


def get_role_from_jwt(token):
    try:
        payload = jwt.decode(
            token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM]
        )
        role = payload.get("role")
        return role
    except (jwt.ExpiredSignatureError, jwt.InvalidTokenError, User.DoesNotExist):
        return None
