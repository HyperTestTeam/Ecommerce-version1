
from django.contrib import admin
from django.core.exceptions import ValidationError

from .models import (
    Product,
    ProductImage,
    TrendingNow,
    FlashDeals,
    MostSharedDeals,
    TodayTopDeals,
)


# =========================================
# MULTIPLE PRODUCT IMAGE UPLOAD
# =========================================

class ProductImageInline(admin.TabularInline):

    model = ProductImage
    extra = 3
    min_num = 3
    max_num = 6
    validate_min = True
    validate_max = True

    fields = ("image",)

    verbose_name = "Product Image"
    verbose_name_plural = "Product Images"


# =========================================
# COMMON PRODUCT ADMIN
# =========================================

class BaseProductAdmin(admin.ModelAdmin):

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

    search_fields = (
        "product_id",
        "product_name",
        "brand",
        "category",
    )

    list_per_page = 20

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

        ("Deals & Promotions", {
            "fields": (
                "is_trending",
                "is_flash_deal",
                "flash_deal_price",
                "flash_deal_start",
                "flash_deal_end",
                "share_count",
                "is_today_top_deal",
            )
        }),
    )


# =========================================
# MAIN PRODUCTS
# =========================================

@admin.register(Product)
class ProductAdmin(BaseProductAdmin):

    list_filter = (
        "category",
        "in_stock",
        "affiliate_enabled",
        "status",
        "is_trending",
        "is_flash_deal",
        "is_today_top_deal",
    )


# =========================================
# TRENDING NOW
# =========================================

@admin.register(TrendingNow)
class TrendingNowAdmin(BaseProductAdmin):

    list_display = (
        "product_id",
        "product_name",
        "category",
        "selling_price",
        "in_stock",
        "status",
    )

    def get_queryset(self, request):
        return super().get_queryset(request).filter(
            is_trending=True
        )


# =========================================
# FLASH DEALS
# =========================================

@admin.register(FlashDeals)
class FlashDealsAdmin(BaseProductAdmin):

    list_display = (
        "product_id",
        "product_name",
        "selling_price",
        "flash_deal_price",
        "flash_deal_start",
        "flash_deal_end",
        "status",
    )

    def get_queryset(self, request):
        return super().get_queryset(request).filter(
            is_flash_deal=True
        )


# =========================================
# MOST SHARED DEALS
# =========================================

@admin.register(MostSharedDeals)
class MostSharedDealsAdmin(BaseProductAdmin):

    list_display = (
        "product_id",
        "product_name",
        "category",
        "selling_price",
        "share_count",
        "status",
    )

    ordering = ("-share_count",)

    def get_queryset(self, request):
        return super().get_queryset(request).filter(
            share_count__gt=0
        )


# =========================================
# TODAY'S TOP DEALS
# =========================================

@admin.register(TodayTopDeals)
class TodayTopDealsAdmin(BaseProductAdmin):

    list_display = (
        "product_id",
        "product_name",
        "category",
        "selling_price",
        "is_today_top_deal",
        "status",
    )

    def get_queryset(self, request):
        return super().get_queryset(request).filter(
            is_today_top_deal=True
        )


# =========================================
# PRODUCT IMAGE ADMIN
# =========================================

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
