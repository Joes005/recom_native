import uuid
from django.db import transaction
from django.utils.text import slugify
from rest_framework.exceptions import ValidationError
from apps.inventory.models import Inventory, InventoryMovement
from .models import CategoryAttribute, Product, ProductAttribute, ProductImage, ProductStatusHistory


def _unique_product_slug(title):
    base = slugify(title)[:200] or "product"
    return f"{base}-{uuid.uuid4().hex[:8]}"


@transaction.atomic
def create_product(*, seller, validated_data):
    category = validated_data["category"]
    if category.is_prohibited:
        raise ValidationError({"category": "Products in this category are prohibited on ReCommerce."})

    attributes_data = validated_data.pop("attributes", [])
    images_data = validated_data.pop("images", [])
    initial_qty = validated_data.pop("quantity", 1)

    # Validate required CategoryAttributes
    required_attrs = set(
        CategoryAttribute.objects.filter(category=category, is_required=True).values_list("id", flat=True)
    )
    provided_attr_ids = {item["attribute"].id for item in attributes_data}
    missing = required_attrs - provided_attr_ids
    if missing:
        raise ValidationError({"attributes": "Missing required category-specific attributes."})

    product = Product.objects.create(
        seller=seller,
        slug=_unique_product_slug(validated_data["title"]),
        status=Product.Status.DRAFT,
        **validated_data,
    )

    for attr_item in attributes_data:
        attr_def = attr_item["attribute"]
        if attr_def.category_id != category.id:
            raise ValidationError({"attributes": f"Attribute '{attr_def.name}' does not belong to {category.name}."})
        ProductAttribute.objects.create(
            product=product,
            attribute=attr_def,
            value_text=attr_item.get("value_text", ""),
            value_number=attr_item.get("value_number"),
            value_boolean=attr_item.get("value_boolean"),
        )

    for idx, img in enumerate(images_data):
        ProductImage.objects.create(
            product=product,
            image_key=img["image_key"],
            alt_text=img.get("alt_text", product.title),
            sort_order=img.get("sort_order", idx),
            is_primary=img.get("is_primary", idx == 0),
        )

    inventory = Inventory.objects.create(product=product, available_qty=initial_qty)
    InventoryMovement.objects.create(
        inventory=inventory,
        movement_type=InventoryMovement.MovementType.INIT,
        quantity_delta=initial_qty,
        reference_type="PRODUCT",
        reference_id=product.id,
        notes="Initial listing stock",
    )

    ProductStatusHistory.objects.create(
        product=product,
        from_status="",
        to_status=Product.Status.DRAFT,
        changed_by=seller.user or (seller.business.owner if seller.business else None),
        reason="Product created",
    )
    return product


@transaction.atomic
def transition_product_status(*, product, to_status, actor, reason=""):
    valid_transitions = {
        Product.Status.DRAFT: {Product.Status.PENDING, Product.Status.DELISTED},
        Product.Status.PENDING: {Product.Status.ACTIVE, Product.Status.REJECTED, Product.Status.DRAFT},
        Product.Status.ACTIVE: {Product.Status.DELISTED, Product.Status.RESERVED, Product.Status.SOLD},
        Product.Status.REJECTED: {Product.Status.DRAFT, Product.Status.PENDING},
        Product.Status.DELISTED: {Product.Status.PENDING, Product.Status.DRAFT},
    }
    allowed = valid_transitions.get(product.status, set())
    if to_status not in allowed:
        raise ValidationError({"status": f"Cannot transition product from {product.status} to {to_status}."})

    prev = product.status
    product.status = to_status
    product.save(update_fields=["status", "updated_at"])
    ProductStatusHistory.objects.create(
        product=product,
        from_status=prev,
        to_status=to_status,
        changed_by=actor,
        reason=reason,
    )
    return product
