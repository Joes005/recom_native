import django_filters
from .models import Product


class ProductFilter(django_filters.FilterSet):
    min_price = django_filters.NumberFilter(field_name="selling_price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="selling_price", lookup_expr="lte")
    category = django_filters.CharFilter(field_name="category__slug")
    condition_grade = django_filters.CharFilter(field_name="condition_grade")
    city = django_filters.CharFilter(field_name="location_city", lookup_expr="icontains")
    is_inspected = django_filters.BooleanFilter(field_name="is_inspected")
    seller_type = django_filters.CharFilter(field_name="seller__seller_type")
    seller_slug = django_filters.CharFilter(field_name="seller__store__slug")

    class Meta:
        model = Product
        fields = ["category", "condition_grade", "is_inspected", "is_negotiable"]
