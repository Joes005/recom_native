from decimal import Decimal
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models
from core.models import UUIDTimeStampedModel


class Category(UUIDTimeStampedModel):
    """Hierarchical product category with prohibited/restricted controls."""

    parent = models.ForeignKey(
        "self", on_delete=models.CASCADE, null=True, blank=True, related_name="subcategories"
    )
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True, db_index=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True, db_index=True)
    is_restricted = models.BooleanField(default=False)
    is_prohibited = models.BooleanField(default=False)
    return_window_days = models.PositiveIntegerField(default=7)
    commission_rate = models.DecimalField(max_digits=5, decimal_places=2, default=Decimal("5.00"))
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        db_table = "catalog_categories"
        ordering = ["sort_order", "name"]
        verbose_name_plural = "Categories"

    def __str__(self):
        return self.name


class Brand(UUIDTimeStampedModel):
    name = models.CharField(max_length=120, unique=True)
    slug = models.SlugField(max_length=140, unique=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "catalog_brands"
        ordering = ["name"]

    def __str__(self):
        return self.name


class CategoryAttribute(UUIDTimeStampedModel):
    """Dynamic specification schema defined per category."""

    class DataType(models.TextChoices):
        TEXT = "TEXT", "Text"
        NUMBER = "NUMBER", "Number"
        BOOLEAN = "BOOLEAN", "Boolean"
        SELECT = "SELECT", "Select Option"

    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="attributes")
    name = models.CharField(max_length=100)
    code = models.SlugField(max_length=80)
    data_type = models.CharField(max_length=20, choices=DataType.choices, default=DataType.TEXT)
    options_json = models.JSONField(default=list, blank=True)
    unit = models.CharField(max_length=30, blank=True)
    is_required = models.BooleanField(default=False)
    is_filterable = models.BooleanField(default=True)

    class Meta:
        db_table = "catalog_category_attributes"
        constraints = [
            models.UniqueConstraint(fields=["category", "code"], name="uniq_category_attr_code"),
        ]
        ordering = ["name"]

    def __str__(self):
        return f"{self.category.name}: {self.name}"


class Product(UUIDTimeStampedModel):
    """Core pre-owned or refurbished product listing."""

    class ConditionGrade(models.TextChoices):
        GRADE_A = "A", "Grade A – Excellent"
        GRADE_B = "B", "Grade B – Good"
        GRADE_C = "C", "Grade C – Fair"
        GRADE_D = "D", "Grade D – Significant Defects"
        PARTS = "PARTS", "For Parts / Repair"

    class Status(models.TextChoices):
        DRAFT = "DRAFT", "Draft"
        PENDING = "PENDING", "Pending Moderation"
        ACTIVE = "ACTIVE", "Active"
        RESERVED = "RESERVED", "Reserved"
        SOLD = "SOLD", "Sold"
        REJECTED = "REJECTED", "Rejected"
        DELISTED = "DELISTED", "Delisted"

    seller = models.ForeignKey("sellers.SellerProfile", on_delete=models.PROTECT, related_name="products")
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    subcategory = models.ForeignKey(
        Category, on_delete=models.PROTECT, null=True, blank=True, related_name="subcategory_products"
    )
    brand = models.ForeignKey(Brand, on_delete=models.SET_NULL, null=True, blank=True, related_name="products")
    brand_name = models.CharField(max_length=120, blank=True)
    model_name = models.CharField(max_length=150, blank=True)
    title = models.CharField(max_length=220, db_index=True)
    slug = models.SlugField(max_length=250, unique=True, db_index=True)
    description = models.TextField()
    condition_grade = models.CharField(max_length=10, choices=ConditionGrade.choices, db_index=True)
    age_months = models.PositiveIntegerField(null=True, blank=True)
    original_price = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True, validators=[MinValueValidator(Decimal("0.00"))]
    )
    selling_price = models.DecimalField(
        max_digits=12, decimal_places=2, validators=[MinValueValidator(Decimal("1.00"))], db_index=True
    )
    currency = models.CharField(max_length=3, default="INR")
    is_negotiable = models.BooleanField(default=False)
    location_city = models.CharField(max_length=100, db_index=True)
    location_state = models.CharField(max_length=100, default="Tamil Nadu")
    postal_code = models.CharField(max_length=12, db_index=True)
    delivery_options_json = models.JSONField(default=list, blank=True)
    inspection_available = models.BooleanField(default=True)
    is_inspected = models.BooleanField(default=False, db_index=True)
    warranty_info = models.CharField(max_length=255, blank=True)
    return_policy = models.CharField(max_length=255, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT, db_index=True)

    class Meta:
        db_table = "catalog_products"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["status", "category"]),
            models.Index(fields=["status", "condition_grade"]),
            models.Index(fields=["seller", "status"]),
        ]

    def __str__(self):
        return f"{self.title} ({self.condition_grade})"


class ProductVariant(UUIDTimeStampedModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    sku = models.CharField(max_length=80, unique=True)
    variant_name = models.CharField(max_length=150)
    price_override = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    is_active = models.BooleanField(default=True)

    class Meta:
        db_table = "catalog_product_variants"


class ProductAttribute(UUIDTimeStampedModel):
    """Dynamic attribute value attached to a Product."""

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="attributes")
    attribute = models.ForeignKey(CategoryAttribute, on_delete=models.PROTECT, related_name="product_values")
    value_text = models.CharField(max_length=500, blank=True)
    value_number = models.DecimalField(max_digits=12, decimal_places=2, null=True, blank=True)
    value_boolean = models.BooleanField(null=True, blank=True)

    class Meta:
        db_table = "catalog_product_attributes"
        constraints = [
            models.UniqueConstraint(fields=["product", "attribute"], name="uniq_product_attribute"),
        ]


class ProductImage(UUIDTimeStampedModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    image_key = models.CharField(max_length=500)
    alt_text = models.CharField(max_length=200, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_primary = models.BooleanField(default=False)

    class Meta:
        db_table = "catalog_product_images"
        ordering = ["sort_order", "created_at"]


class ProductCondition(UUIDTimeStampedModel):
    """Category-specific condition grading rubric."""

    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="condition_rubrics")
    grade = models.CharField(max_length=10, choices=Product.ConditionGrade.choices)
    criteria_summary = models.TextField()

    class Meta:
        db_table = "catalog_product_conditions"
        constraints = [
            models.UniqueConstraint(fields=["category", "grade"], name="uniq_category_condition_grade"),
        ]


class ProductConditionReport(UUIDTimeStampedModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="condition_reports")
    condition = models.ForeignKey(ProductCondition, on_delete=models.SET_NULL, null=True, blank=True)
    assigned_grade = models.CharField(max_length=10, choices=Product.ConditionGrade.choices)
    notes = models.TextField(blank=True)
    is_inspector_verified = models.BooleanField(default=False)

    class Meta:
        db_table = "catalog_product_condition_reports"
        ordering = ["-created_at"]


class ProductStatusHistory(UUIDTimeStampedModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="status_history")
    from_status = models.CharField(max_length=20, blank=True)
    to_status = models.CharField(max_length=20)
    changed_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    reason = models.TextField(blank=True)

    class Meta:
        db_table = "catalog_product_status_history"
        ordering = ["-created_at"]


class ProductFavorite(UUIDTimeStampedModel):
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="favorite_products")
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="favorites")

    class Meta:
        db_table = "catalog_product_favorites"
        constraints = [
            models.UniqueConstraint(fields=["user", "product"], name="uniq_user_product_favorite"),
        ]
