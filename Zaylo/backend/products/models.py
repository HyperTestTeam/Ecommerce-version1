
from django.db import models
from django.utils.text import slugify


class Product(models.Model):

    # Basic Information
    product_id = models.CharField(max_length=50, unique=True)
    product_name = models.CharField(max_length=200)

    slug = models.SlugField(
        max_length=220,
        unique=True,
        blank=True
    )

    brand = models.CharField(max_length=100, blank=True)
    category = models.CharField(max_length=100)
    subcategory = models.CharField(max_length=100, blank=True)

    description = models.TextField(blank=True)

    # Product Details
    quality_fabric_type = models.CharField(
        max_length=100,
        blank=True
    )

    sizes = models.CharField(
        max_length=100,
        blank=True,
        help_text="Example: XS, S, M, L, XL, XXL"
    )

    # Pricing
    mrp = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    selling_price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    discount_percentage = models.DecimalField(
        max_digits=5,
        decimal_places=2,
        default=0
    )

    # Optional Image URLs
    images = models.TextField(
        blank=True,
        help_text="Optional image URLs separated by commas"
    )

    # Stock Details
    stock_quantity = models.PositiveIntegerField(default=0)
    in_stock = models.BooleanField(default=False)

    # Affiliate Details
    affiliate_enabled = models.BooleanField(default=False)
    product_url = models.URLField(blank=True)

    # Product Status
    status = models.BooleanField(default=True)

    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def save(self, *args, **kwargs):

        # Automatically generate unique slug
        if not self.slug:
            base_slug = slugify(self.product_name)
            unique_slug = base_slug
            counter = 1

            while Product.objects.filter(
                slug=unique_slug
            ).exclude(pk=self.pk).exists():

                unique_slug = f"{base_slug}-{counter}"
                counter += 1

            self.slug = unique_slug

        # Automatically calculate discount
        if self.mrp > 0:
            discount = (
                (self.mrp - self.selling_price) / self.mrp
            ) * 100

            self.discount_percentage = max(
                0,
                min(100, discount)
            )

        # Automatically update stock status
        self.in_stock = self.stock_quantity > 0

        super().save(*args, **kwargs)

    def __str__(self):
        return self.product_name

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Product"
        verbose_name_plural = "Products"


# Multiple Product Images
class ProductImage(models.Model):

    product = models.ForeignKey(
        Product,
        on_delete=models.CASCADE,
        related_name="product_images"
    )

    image = models.ImageField(
        upload_to="products/"
    )

    def __str__(self):
        return f"{self.product.product_name} Image"

    class Meta:
        verbose_name = "Product Image"
        verbose_name_plural = "Product Images"
