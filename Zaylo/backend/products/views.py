
from rest_framework import generics
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework import status

from .models import Product, ProductImage
from .serializers import ProductSerializer, ProductImageSerializer


# GET all products + POST new product
class ProductListCreateAPIView(generics.ListCreateAPIView):
    queryset = Product.objects.all().order_by("-created_at")
    serializer_class = ProductSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]


# GET single product + UPDATE + DELETE
class ProductDetailAPIView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductSerializer
    lookup_field = "product_id"
    parser_classes = [JSONParser, MultiPartParser, FormParser]


# GET product images + POST product image
class ProductImageListCreateAPIView(generics.ListCreateAPIView):
    queryset = ProductImage.objects.select_related("product").all()
    serializer_class = ProductImageSerializer
    parser_classes = [MultiPartParser, FormParser]


# GET images belonging to one product
class ProductImagesByProductAPIView(generics.ListAPIView):
    serializer_class = ProductImageSerializer

    def get_queryset(self):
        product_id = self.kwargs["product_id"]
        return ProductImage.objects.filter(
            product__product_id=product_id
        )
