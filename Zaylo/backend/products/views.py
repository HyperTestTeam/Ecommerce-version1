
from rest_framework import generics
from rest_framework.parsers import (
    MultiPartParser,
    FormParser,
    JSONParser,
)

from .models import Product, ProductImage
from .serializer import ProductSerializer, ProductImageSerializer


# ==========================================
# SHOP ALL - GET ALL PRODUCTS + ADD PRODUCT
# ==========================================

class ProductListCreateAPIView(generics.ListCreateAPIView):

    queryset = Product.objects.all().order_by("-created_at")

    serializer_class = ProductSerializer

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]


# ==========================================
# SINGLE PRODUCT - GET + UPDATE + DELETE
# ==========================================

class ProductDetailAPIView(generics.RetrieveUpdateDestroyAPIView):

    queryset = Product.objects.all()

    serializer_class = ProductSerializer

    lookup_field = "product_id"

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]


# ==========================================
# TRENDING NOW
# ==========================================

class TrendingProductsAPIView(generics.ListAPIView):

    serializer_class = ProductSerializer

    queryset = Product.objects.filter(
        status=True,
        is_trending=True,
    ).order_by("-created_at")


# ==========================================
# FLASH DEALS
# ==========================================

class FlashDealsAPIView(generics.ListAPIView):

    serializer_class = ProductSerializer

    queryset = Product.objects.filter(
        status=True,
        is_flash_deal=True,
        in_stock=True,
    ).order_by("-created_at")


# ==========================================
# MOST SHARED DEALS
# ==========================================

class MostSharedDealsAPIView(generics.ListAPIView):

    serializer_class = ProductSerializer

    queryset = Product.objects.filter(
        status=True,
        share_count__gt=0,
    ).order_by("-share_count")


# ==========================================
# TODAY'S TOP DEALS
# ==========================================

class TodayTopDealsAPIView(generics.ListAPIView):

    serializer_class = ProductSerializer

    queryset = Product.objects.filter(
        status=True,
        is_today_top_deal=True,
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


# ==========================================
# GET IMAGES BY PRODUCT ID
# ==========================================

class ProductImagesByProductAPIView(generics.ListAPIView):

    serializer_class = ProductImageSerializer

    def get_queryset(self):

        product_id = self.kwargs["product_id"]

        return ProductImage.objects.filter(
            product__product_id=product_id
        )
