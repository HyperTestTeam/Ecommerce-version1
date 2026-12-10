
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import generics, status
from rest_framework.parsers import (
    MultiPartParser,
    FormParser,
    JSONParser,
)
from rest_framework.permissions import (
    AllowAny,
    IsAdminUser,
)
from rest_framework.response import Response

from .models import Product, ProductImage
from .serializers import (
    ProductSerializer,
    ProductImageSerializer,
)


# ==========================================
# IMAGE CONFIGURATION
# ==========================================

MIN_PRODUCT_IMAGES = 3
MAX_PRODUCT_IMAGES = 6


# ==========================================
# COMMON HELPERS
# ==========================================

def get_image_urls(value):
    """
    Supports:
    - Comma-separated URLs
    - Newline-separated URLs
    - Python lists
    """

    if not value:
        return []

    if isinstance(value, (list, tuple)):
        values = value
    else:
        values = str(value).replace("\n", ",").split(",")

    return [
        str(url).strip()
        for url in values
        if str(url).strip()
    ]


def get_uploaded_images(request):
    """
    Gets uploaded images directly from request.FILES.
    Never copy or deepcopy uploaded file objects.
    """

    return request.FILES.getlist("uploaded_images")


def get_delete_image_ids(request):
    value = request.data.get("delete_image_ids", [])

    if isinstance(value, str):
        return [
            item.strip()
            for item in value.split(",")
            if item.strip()
        ]

    if isinstance(value, (list, tuple)):
        return list(value)

    return []


def validate_product_image_count(total):
    if total < MIN_PRODUCT_IMAGES:
        return Response(
            {
                "error": (
                    f"Please add at least {MIN_PRODUCT_IMAGES} "
                    f"product images. Currently provided: {total}."
                )
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    if total > MAX_PRODUCT_IMAGES:
        return Response(
            {
                "error": (
                    f"You can upload a maximum of {MAX_PRODUCT_IMAGES} "
                    f"product images. Currently provided: {total}."
                )
            },
            status=status.HTTP_400_BAD_REQUEST,
        )

    return None


# ==========================================
# PREPARE SERIALIZER DATA
# ==========================================

def prepare_product_data(request):
    """
    Safely prepares data for ProductSerializer.

    IMPORTANT:
    Do not use request.data.copy().
    UploadedTemporaryFile objects cannot be deep-copied.
    """

    data = {}

    for key in request.data.keys():

        if key in (
            "uploaded_images",
            "image_files",
            "delete_image_ids",
        ):
            continue

        # Works with both QueryDict and normal dictionaries.
        if hasattr(request.data, "getlist"):
            values = request.data.getlist(key)
        else:
            value = request.data.get(key)
            values = value if isinstance(value, list) else [value]

        if len(values) > 1:
            data[key] = values
        elif values:
            data[key] = values[0]

    # Image URLs entered from frontend
    data["image_urls"] = get_image_urls(
        request.data.get("images", "")
    )

    # Keep uploaded files separate from normal form fields
    data["image_files"] = get_uploaded_images(request)

    return data


# ==========================================
# SHOP ALL - GET PRODUCTS + CREATE PRODUCT
# ==========================================

class ProductListCreateAPIView(generics.ListCreateAPIView):

    serializer_class = ProductSerializer

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]

    def get_permissions(self):

        if self.request.method == "POST":
            return [IsAdminUser()]

        return [AllowAny()]

    def get_queryset(self):

        queryset = Product.objects.prefetch_related(
            "product_images"
        ).order_by("-created_at")

        if (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            return queryset

        return queryset.filter(status=True)

    @transaction.atomic
    def create(self, request, *args, **kwargs):

        # 1. Get uploaded images
        uploaded_images = get_uploaded_images(request)

        # 2. Get image URLs
        image_urls = get_image_urls(
            request.data.get("images", "")
        )

        # 3. Validate image count
        total_images = len(uploaded_images) + len(image_urls)

        image_error = validate_product_image_count(total_images)

        if image_error:
            return image_error

        # 4. Prepare serializer data safely
        serializer_data = prepare_product_data(request)

        serializer = self.get_serializer(
            data=serializer_data
        )

        serializer.is_valid(raise_exception=True)

        # 5. Save product and images
        # ProductSerializer must implement image_files
        # and image_urls handling in create().
        product = serializer.save()

        # 6. Return saved product
        response_serializer = ProductSerializer(
            product,
            context={"request": request},
        )

        return Response(
            response_serializer.data,
            status=status.HTTP_201_CREATED,
        )


# ==========================================
# SINGLE PRODUCT - GET + UPDATE + DELETE
# ==========================================

class ProductDetailAPIView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = ProductSerializer

    lookup_field = "product_id"

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]

    def get_permissions(self):

        if self.request.method in ["PUT", "PATCH", "DELETE"]:
            return [IsAdminUser()]

        return [AllowAny()]

    def get_queryset(self):

        queryset = Product.objects.prefetch_related(
            "product_images"
        )

        if (
            self.request.user.is_authenticated
            and self.request.user.is_staff
        ):
            return queryset

        return queryset.filter(status=True)

    @transaction.atomic
    def update(self, request, *args, **kwargs):

        partial = kwargs.pop("partial", False)

        instance = self.get_object()

        # 1. Newly uploaded images
        uploaded_images = get_uploaded_images(request)

        # 2. Image IDs selected for deletion
        delete_ids = get_delete_image_ids(request)

        # 3. Existing images after deletion
        existing_images = ProductImage.objects.filter(
            product=instance
        )

        if delete_ids:
            existing_images = existing_images.exclude(
                id__in=delete_ids
            )

        remaining_uploaded_count = existing_images.count()

        # 4. Image URLs
        if "images" in request.data:

            image_urls = get_image_urls(
                request.data.get("images", "")
            )

        else:

            image_urls = get_image_urls(
                instance.images
            )

        # 5. Validate total image count
        total_images = (
            remaining_uploaded_count
            + len(uploaded_images)
            + len(image_urls)
        )

        image_error = validate_product_image_count(total_images)

        if image_error:
            return image_error

        # 6. Prepare serializer data
        serializer_data = prepare_product_data(request)

        # Do not overwrite existing URLs if images
        # were not included in this update request.
        if "images" not in request.data:
            serializer_data.pop("image_urls", None)

        serializer = self.get_serializer(
            instance,
            data=serializer_data,
            partial=partial,
        )

        serializer.is_valid(raise_exception=True)

        # 7. Delete selected images belonging to this product
        if delete_ids:

            ProductImage.objects.filter(
                product=instance,
                id__in=delete_ids,
            ).delete()

        # 8. Save product and images
        product = serializer.save()

        # 9. Return updated product
        response_serializer = ProductSerializer(
            product,
            context={"request": request},
        )

        return Response(
            response_serializer.data,
            status=status.HTTP_200_OK,
        )


# ==========================================
# TRENDING NOW
# ==========================================

class TrendingProductsAPIView(generics.ListAPIView):

    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    queryset = Product.objects.filter(
        status=True,
        is_trending=True,
    ).prefetch_related(
        "product_images"
    ).order_by("-created_at")


# ==========================================
# FLASH DEALS
# ==========================================

class FlashDealsAPIView(generics.ListAPIView):

    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    queryset = Product.objects.filter(
        status=True,
        is_flash_deal=True,
        in_stock=True,
    ).prefetch_related(
        "product_images"
    ).order_by("-created_at")


# ==========================================
# MOST SHARED DEALS
# ==========================================

class MostSharedDealsAPIView(generics.ListAPIView):

    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    queryset = Product.objects.filter(
        status=True,
        share_count__gt=0,
    ).prefetch_related(
        "product_images"
    ).order_by("-share_count")


# ==========================================
# TODAY'S TOP DEALS
# ==========================================

class TodayTopDealsAPIView(generics.ListAPIView):

    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    queryset = Product.objects.filter(
        status=True,
        is_today_top_deal=True,
    ).prefetch_related(
        "product_images"
    ).order_by("-created_at")


# ==========================================
# BEST SELLERS
# ==========================================

class BestSellersAPIView(generics.ListAPIView):

    serializer_class = ProductSerializer
    permission_classes = [AllowAny]

    queryset = Product.objects.filter(
        status=True,
        is_best_seller=True,
    ).prefetch_related(
        "product_images"
    ).order_by("-created_at")


# ==========================================
# PRODUCT IMAGES - GET + UPLOAD
# ==========================================

class ProductImageListCreateAPIView(generics.ListCreateAPIView):

    queryset = ProductImage.objects.select_related(
        "product"
    ).all()

    serializer_class = ProductImageSerializer

    parser_classes = [
        MultiPartParser,
        FormParser,
    ]

    def get_permissions(self):

        if self.request.method == "POST":
            return [IsAdminUser()]

        return [AllowAny()]

    @transaction.atomic
    def create(self, request, *args, **kwargs):

        product_id = request.data.get("product_id")
        image = request.FILES.get("image")

        if not product_id or not image:

            return Response(
                {
                    "error": "Both product_id and image are required."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        product = get_object_or_404(
            Product,
            product_id=product_id,
        )

        current_count = (
            ProductImage.objects.filter(
                product=product
            ).count()
            + len(get_image_urls(product.images))
        )

        if current_count >= MAX_PRODUCT_IMAGES:

            return Response(
                {
                    "error": (
                        f"A product can have a maximum of "
                        f"{MAX_PRODUCT_IMAGES} images."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        product_image = ProductImage.objects.create(
            product=product,
            image=image,
        )

        serializer = self.get_serializer(
            product_image,
            context={"request": request},
        )

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED,
        )


# ==========================================
# GET IMAGES BY PRODUCT ID
# ==========================================

class ProductImagesByProductAPIView(generics.ListAPIView):

    serializer_class = ProductImageSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):

        product_id = self.kwargs["product_id"]

        return ProductImage.objects.filter(
            product__product_id=product_id,
            product__status=True,
        ).select_related("product")
