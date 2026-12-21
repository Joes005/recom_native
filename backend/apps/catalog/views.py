from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied
from core.permissions import HasAnyRole
from core.responses import success_response
from apps.sellers.services import get_seller_for_user
from .filters import ProductFilter
from .models import Category, Product, ProductFavorite
from .serializers import (
    CategoryAttributeSerializer,
    CategorySerializer,
    ProductCreateSerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    ProductModerateSerializer,
)
from .services import create_product, transition_product_status


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"
    pagination_class = None

    def get_queryset(self):
        return Category.objects.filter(is_active=True, parent__isnull=True).prefetch_related("subcategories")

    @action(detail=True, methods=["get"], url_path="attributes")
    def attributes(self, request, slug=None):
        category = get_object_or_404(Category, slug=slug, is_active=True)
        attrs = category.attributes.all()
        return success_response(data=CategoryAttributeSerializer(attrs, many=True).data)


class ProductViewSet(viewsets.ModelViewSet):
    filterset_class = ProductFilter
    search_fields = ["title", "brand_name", "model_name", "description", "location_city"]
    ordering_fields = ["selling_price", "created_at"]

    def get_permissions(self):
        if self.action in ("list", "retrieve", "compare"):
            return [permissions.AllowAny()]
        if self.action == "moderate":
            return [HasAnyRole()]
        return [permissions.IsAuthenticated()]

    required_roles = ("ADMIN", "SUPER_ADMIN", "MODERATOR")

    def get_queryset(self):
        qs = Product.objects.select_related("category", "seller", "inventory").prefetch_related(
            "images", "attributes__attribute"
        )
        # Dynamic CategoryAttribute filtering (?attr_ram=8GB)
        for param, val in self.request.query_params.items():
            if param.startswith("attr_") and val:
                attr_code = param[5:]
                qs = qs.filter(
                    attributes__attribute__code=attr_code,
                    attributes__value_text__iexact=val.strip(),
                )
        if self.action in ("list", "retrieve", "compare") and self.request.query_params.get("mine") != "true":
            return qs.filter(status=Product.Status.ACTIVE).distinct()
        seller = get_seller_for_user(self.request.user) if self.request.user.is_authenticated else None
        if self.request.user.is_authenticated and self.request.user.has_any_role(("ADMIN", "SUPER_ADMIN", "MODERATOR")):
            return qs.distinct()
        if seller:
            return qs.filter(seller=seller).distinct()
        return qs.filter(status=Product.Status.ACTIVE).distinct()

    def get_serializer_class(self):
        if self.action == "create":
            return ProductCreateSerializer
        if self.action == "retrieve":
            return ProductDetailSerializer
        return ProductListSerializer

    def create(self, request, *args, **kwargs):
        seller = get_seller_for_user(request.user)
        if not seller:
            raise PermissionDenied("You must register as a seller before listing products.")
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = create_product(seller=seller, validated_data=serializer.validated_data)
        return success_response(data=ProductDetailSerializer(product).data, http_status=status.HTTP_201_CREATED)

    def _assert_seller_owner(self, product, user):
        seller = get_seller_for_user(user)
        if not seller or product.seller_id != seller.id:
            raise PermissionDenied("You do not have permission to modify this product.")

    def perform_update(self, serializer):
        self._assert_seller_owner(self.get_object(), self.request.user)
        serializer.save()

    @action(detail=True, methods=["post"], url_path="submit")
    def submit_for_moderation(self, request, pk=None):
        product = get_object_or_404(Product, pk=pk)
        self._assert_seller_owner(product, request.user)
        transition_product_status(
            product=product, to_status=Product.Status.PENDING, actor=request.user, reason="Submitted by seller"
        )
        return success_response(data=ProductDetailSerializer(product).data)

    @action(detail=True, methods=["post"], url_path="moderate")
    def moderate(self, request, pk=None):
        product = get_object_or_404(Product, pk=pk)
        serializer = ProductModerateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        target_status = (
            Product.Status.ACTIVE if serializer.validated_data["action"] == "APPROVE" else Product.Status.REJECTED
        )
        transition_product_status(
            product=product,
            to_status=target_status,
            actor=request.user,
            reason=serializer.validated_data["reason"],
        )
        return success_response(data=ProductDetailSerializer(product).data)

    @action(detail=True, methods=["post"], url_path="favorite")
    def toggle_favorite(self, request, pk=None):
        product = get_object_or_404(Product, pk=pk, status=Product.Status.ACTIVE)
        fav, created = ProductFavorite.objects.get_or_create(user=request.user, product=product)
        if not created:
            fav.delete()
            return success_response(data={"favorited": False})
        return success_response(data={"favorited": True})

    @action(detail=False, methods=["get"], url_path="compare")
    def compare(self, request):
        ids_param = request.query_params.get("ids", "")
        id_list = [i.strip() for i in ids_param.split(",") if i.strip()][:4]
        products = (
            Product.objects.select_related("category", "seller", "inventory")
            .prefetch_related("images", "attributes__attribute")
            .filter(id__in=id_list, status=Product.Status.ACTIVE)
        )
        return success_response(data=ProductDetailSerializer(products, many=True).data)
