
from django.contrib import admin
from .models import Product, ProductImage


# Multiple Image Upload Section
class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 3
    fields = ("image",)
    verbose_name = "Product Image"
    verbose_name_plural = "Product Images"


# Product Admin
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):

    # Display all products from the database
    def get_queryset(self, request):
        return Product.objects.all()

    # Multiple images inside Product form
    inlines = [ProductImageInline]

    list_display = (
        "product_id",
        "product_name",
        "category",
        "mrp",
        "selling_price",
        "discount_percentage",
        "stock_quantity",
        "in_stock",
        "status",
    )

    list_filter = (
        "category",
        "in_stock",
        "affiliate_enabled",
        "status",
    )

    search_fields = (
        "product_id",
        "product_name",
        "brand",
        "category",
    )

    readonly_fields = (
        "discount_percentage",
        "in_stock",
        "created_at",
        "updated_at",
    )

    fieldsets = (

        ("Basic Information", {
            "fields": (
                "product_id",
                "product_name",
                "slug",
                "brand",
                "category",
                "subcategory",
                "description",
            )
        }),

        ("Product Details", {
            "fields": (
                "quality_fabric_type",
                "sizes",
                "images",
            )
        }),

        ("Pricing Details", {
            "fields": (
                "mrp",
                "selling_price",
                "discount_percentage",
            )
        }),

        ("Stock Details", {
            "fields": (
                "stock_quantity",
                "in_stock",
            )
        }),

        ("Affiliate Details", {
            "fields": (
                "affiliate_enabled",
                "product_url",
            )
        }),

        ("Product Status", {
            "fields": (
                "status",
                "created_at",
                "updated_at",
            )
        }),
    )


# Product Image Admin
@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "product",
        "image",
    )

    search_fields = (
        "product__product_name",
        "product__product_id",
    )
