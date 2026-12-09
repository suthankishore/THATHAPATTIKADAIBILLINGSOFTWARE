from django.db import connection
from django.urls import include, path
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response


@api_view(["GET"])
@permission_classes([AllowAny])
def health_check(request):
    db_status = "connected"
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
    except Exception as exc:
        db_status = f"error: {exc}"

    return Response(
        {
            "status": "ok",
            "service": "Thatha Patti Kadai Backend API",
            "database": db_status,
        },
        status=status.HTTP_200_OK,
    )


urlpatterns = [
    path("api/health", health_check, name="health-check"),
    path("api/auth/", include("apps.users.urls")),
    path("api/", include("apps.categories.urls")),
    path("api/", include("apps.products.urls")),
    path("api/", include("apps.orders.urls")),
    path("api/", include("apps.dashboard.urls")),
]
