from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json

@csrf_exempt
@require_http_methods(["GET", "POST", "OPTIONS"])
def test_cors(request):
    """Simple test endpoint to verify CORS is working"""
    if request.method == "OPTIONS":
        # Handle preflight request
        response = JsonResponse({"message": "CORS preflight successful"})
    else:
        response = JsonResponse({
            "message": "CORS test successful",
            "method": request.method,
            "origin": request.META.get('HTTP_ORIGIN', 'No origin header')
        })
    
    # Manually set CORS headers for debugging
    response["Access-Control-Allow-Origin"] = "*"
    response["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    response["Access-Control-Allow-Credentials"] = "true"
    
    return response