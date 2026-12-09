from rest_framework import serializers
from apps.users.models import User


class AdminSerializer(serializers.ModelSerializer):
    last_login_at = serializers.DateTimeField(source="last_login", read_only=True)

    class Meta:
        model = User
        fields = ["id", "username", "is_active", "last_login_at", "created_at"]
        read_only_fields = fields
