from rest_framework import serializers
from .models import (
    Category,
    CategoryAttribute,
    Product,
    ProductAttribute,
    ProductImage,
)


class CategoryAttributeSerializer(serializers.ModelSerializer):
    class Meta:
        model = CategoryAttribute
        fields = ("id", "name", "code", "data_type", "options_json", "unit", "is_required", "is_filterable")


class CategorySerializer(serializers.ModelSerializer):
    subcategories = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = (
            "id",
            "parent",
            "name",
            "slug",
            "description",
            "is_restricted",
            "is_prohibited",
            "return_window_days",
            "commission_rate",
            "subcategories",
        )

    def get_subcategories(self, obj):
        qs = obj.subcategories.filter(is_active=True)
        return CategorySerializer(qs, many=True).data


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ("id", "image_key", "alt_text", "sort_order", "is_primary")


class ProductAttributeWriteSerializer(serializers.Serializer):
    attribute = serializers.PrimaryKeyRelatedField(queryset=CategoryAttribute.objects.all())
    value_text = serializers.CharField(max_length=500, required=False, allow_blank=True, default="")
    value_number = serializers.DecimalField(max_digits=12, decimal_places=2, required=False, allow_null=True)
    value_boolean = serializers.BooleanField(required=False, allow_null=True)


class ProductAttributeReadSerializer(serializers.ModelSerializer):
    attribute_name = serializers.CharField(source="attribute.name", read_only=True)
    attribute_code = serializers.CharField(source="attribute.code", read_only=True)
    unit = serializers.CharField(source="attribute.unit", read_only=True)

    class Meta:
        model = ProductAttribute
        fields = ("attribute", "attribute_name", "attribute_code", "unit", "value_text", "value_number", "value_boolean")


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    seller_name = serializers.CharField(source="seller.display_name", read_only=True)
    seller_type = serializers.CharField(source="seller.seller_type", read_only=True)
    seller_verified = serializers.SerializerMethodField()
    available_qty = serializers.IntegerField(source="inventory.available_qty", read_only=True)
    primary_image = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = (
            "id",
            "title",
            "slug",
            "category",
            "category_name",
            "brand_name",
            "model_name",
            "condition_grade",
            "original_price",
            "selling_price",
            "currency",
            "is_negotiable",
            "location_city",
            "location_state",
            "is_inspected",
            "status",
            "seller_name",
            "seller_type",
            "seller_verified",
            "available_qty",
            "primary_image",
            "created_at",
        )

    def get_seller_verified(self, obj):
        return obj.seller.verification_status == "VERIFIED"

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        return img.image_key if img else None


class ProductDetailSerializer(ProductListSerializer):
    attributes = ProductAttributeReadSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + (
            "description",
            "age_months",
            "postal_code",
            "delivery_options_json",
            "inspection_available",
            "warranty_info",
            "return_policy",
            "attributes",
            "images",
        )


class ProductCreateSerializer(serializers.ModelSerializer):
    attributes = ProductAttributeWriteSerializer(many=True, required=False, default=list)
    images = ProductImageSerializer(many=True, required=False, default=list)
    quantity = serializers.IntegerField(min_value=1, default=1, write_only=True)

    class Meta:
        model = Product
        fields = (
            "category",
            "subcategory",
            "brand_name",
            "model_name",
            "title",
            "description",
            "condition_grade",
            "age_months",
            "original_price",
            "selling_price",
            "is_negotiable",
            "location_city",
            "location_state",
            "postal_code",
            "delivery_options_json",
            "inspection_available",
            "warranty_info",
            "return_policy",
            "quantity",
            "attributes",
            "images",
        )


class ProductModerateSerializer(serializers.Serializer):
    action = serializers.ChoiceField(choices=["APPROVE", "REJECT"])
    reason = serializers.CharField(required=False, allow_blank=True, default="")
