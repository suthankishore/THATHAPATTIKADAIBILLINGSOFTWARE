from django.db import models


class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)
    display_order = models.IntegerField(default=0, db_index=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "categories"
        ordering = ["display_order", "id"]

    def __str__(self):
        return self.name
