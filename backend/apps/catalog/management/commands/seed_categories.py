from decimal import Decimal
from django.core.management.base import BaseCommand
from django.utils.text import slugify
from apps.catalog.models import Category, CategoryAttribute

INITIAL_CATEGORIES = [
    ("Electronics", Decimal("6.00")),
    ("Mobiles and Tablets", Decimal("5.00")),
    ("Computers and Laptops", Decimal("5.00")),
    ("Gaming", Decimal("6.00")),
    ("Home Appliances", Decimal("7.00")),
    ("Furniture", Decimal("8.00")),
    ("Fashion", Decimal("10.00")),
    ("Books and Education", Decimal("5.00")),
    ("Sports and Fitness", Decimal("7.00")),
    ("Photography", Decimal("6.00")),
    ("Automotive Accessories", Decimal("7.00")),
    ("Musical Instruments", Decimal("6.00")),
    ("Office Equipment", Decimal("6.00")),
    ("Home and Living", Decimal("8.00")),
    ("Other", Decimal("8.00")),
]

CATEGORY_ATTRIBUTES = {
    "mobiles-and-tablets": [
        ("Brand", "brand", CategoryAttribute.DataType.TEXT, [], "", True),
        ("Model", "model", CategoryAttribute.DataType.TEXT, [], "", True),
        ("RAM", "ram", CategoryAttribute.DataType.SELECT, ["4GB", "6GB", "8GB", "12GB", "16GB"], "GB", True),
        ("Storage", "storage", CategoryAttribute.DataType.SELECT, ["64GB", "128GB", "256GB", "512GB", "1TB"], "GB", True),
        ("Battery Condition", "battery_condition", CategoryAttribute.DataType.SELECT, ["90-100%", "80-89%", "Below 80%"], "", True),
        ("Display Condition", "display_condition", CategoryAttribute.DataType.SELECT, ["Flawless", "Minor Scratches", "Cracked"], "", True),
        ("Network Compatibility", "network", CategoryAttribute.DataType.SELECT, ["5G", "4G LTE", "Wi-Fi Only"], "", False),
    ],
    "furniture": [
        ("Material", "material", CategoryAttribute.DataType.SELECT, ["Solid Wood", "Engineered Wood", "Metal", "Fabric", "Leather"], "", True),
        ("Dimensions", "dimensions", CategoryAttribute.DataType.TEXT, [], "cm", True),
        ("Age (Months)", "age_months", CategoryAttribute.DataType.NUMBER, [], "months", False),
        ("Damage Information", "damage_info", CategoryAttribute.DataType.TEXT, [], "", False),
    ],
}


class Command(BaseCommand):
    help = "Seed initial 15 ReCommerce categories and dynamic category attributes."

    def handle(self, *args, **options):
        for idx, (name, rate) in enumerate(INITIAL_CATEGORIES, start=1):
            cat, _ = Category.objects.get_or_create(
                slug=slugify(name),
                defaults={"name": name, "commission_rate": rate, "sort_order": idx},
            )
            for attr_name, code, dtype, options_list, unit, required in CATEGORY_ATTRIBUTES.get(cat.slug, []):
                CategoryAttribute.objects.get_or_create(
                    category=cat,
                    code=code,
                    defaults={
                        "name": attr_name,
                        "data_type": dtype,
                        "options_json": options_list,
                        "unit": unit,
                        "is_required": required,
                    },
                )
        self.stdout.write(self.style.SUCCESS("Seeded 15 categories and dynamic attributes."))
