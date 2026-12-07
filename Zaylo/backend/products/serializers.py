
from rest_framework import serializers

from .models import Product, ProductImage


# ==========================================
# PRODUCT IMAGE SERIALIZER
# ==========================================

class ProductImageSerializer(serializers.ModelSerializer):

    image = serializers.SerializerMethodField()

    class Meta:
        model = ProductImage
        fields = [
            "id",
            "image",
        ]

    def get_image(self, obj):

        if not obj.image:
            return None

        request = self.context.get("request")

        image_url = obj.image.url

        if request:
            return request.build_absolute_uri(image_url)

        return image_url


# ==========================================
# PRODUCT SERIALIZER
# ==========================================

class ProductSerializer(serializers.ModelSerializer):

    product_images = ProductImageSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = Product

        fields = "__all__"

        read_only_fields = [
            "id",
            "slug",
            "discount_percentage",
            "in_stock",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):

        mrp = attrs.get(
            "mrp",
            getattr(self.instance, "mrp", None),
        )

        selling_price = attrs.get(
            "selling_price",
            getattr(self.instance, "selling_price", None),
        )

        if mrp is not None and selling_price is not None:

            if mrp <= 0:
                raise serializers.ValidationError({
                    "mrp": "Actual price must be greater than zero."
                })

            if selling_price < 0:
                raise serializers.ValidationError({
                    "selling_price": "Selling price cannot be negative."
                })

            if selling_price > mrp:
                raise serializers.ValidationError({
                    "selling_price": "Selling price cannot be greater than actual price."
                })

        return attrs
