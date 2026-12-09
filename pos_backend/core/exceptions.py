from django.http import Http404
from rest_framework import status
from rest_framework.exceptions import AuthenticationFailed, NotAuthenticated, PermissionDenied
from rest_framework.response import Response
from rest_framework.views import exception_handler


def _extract_error_message(data):
    """Flatten DRF error payloads into a single human-readable error string."""
    if isinstance(data, dict):
        if "error" in data:
            return str(data["error"])
        if "detail" in data:
            return str(data["detail"])
        for key, value in data.items():
            msg = _extract_error_message(value)
            if key == "non_field_errors":
                return msg
            return f"{key}: {msg}"
    if isinstance(data, list) and data:
        return _extract_error_message(data[0])
    return str(data)


def custom_exception_handler(exc, context):
    """
    Standard DRF exception handler returning {"error": "<message>"}
    for all 400, 401, 403, 404, and 500 API errors.
    """
    if isinstance(exc, Http404):
        return Response({"error": "Resource not found"}, status=status.HTTP_404_NOT_FOUND)

    response = exception_handler(exc, context)
    if response is None:
        return Response(
            {"error": "Internal server error. Please try again later."},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )

    message = _extract_error_message(response.data)
    payload = {"error": message}

    if isinstance(exc, NotAuthenticated):
        payload = {"error": "Authorization token required", "code": "UNAUTHORIZED"}
        response.status_code = status.HTTP_401_UNAUTHORIZED
    elif isinstance(exc, AuthenticationFailed):
        payload = {"error": "Invalid or expired token", "code": "INVALID_TOKEN"}
        response.status_code = status.HTTP_401_UNAUTHORIZED
    elif isinstance(exc, PermissionDenied):
        payload["code"] = "FORBIDDEN"

    response.data = payload
    return response
