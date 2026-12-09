import cloudinary
import cloudinary.uploader
from django.conf import settings


def configure_cloudinary():
    """Configure Cloudinary credentials from Django settings."""
    if not (
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    ):
        raise ValueError(
            "Cloudinary credentials are not configured. "
            "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env."
        )

    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET,
        secure=True,
    )


def upload_image_to_cloudinary(file_obj, folder="thatha_patti_kadai/products"):
    """
    Upload an image file object to Cloudinary and return its secure_url.
    Raises ValueError on configuration or upload errors.
    """
    configure_cloudinary()
    try:
        result = cloudinary.uploader.upload(
            file_obj,
            folder=folder,
            resource_type="image",
        )
        secure_url = result.get("secure_url")
        if not secure_url:
            raise ValueError("Cloudinary upload succeeded without returning a secure_url.")
        return secure_url
    except Exception as exc:
        raise ValueError(f"Failed to upload image to Cloudinary: {exc}") from exc
