const STORAGE_KEY = "recommerce_recently_viewed";
const MAX_ITEMS = 8;

export function getRecentlyViewed() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function addRecentlyViewed(product) {
  if (!product?.id) return;
  try {
    const current = getRecentlyViewed().filter((p) => p.id !== product.id);
    const snapshot = {
      id: product.id,
      title: product.title,
      selling_price: product.selling_price,
      original_price: product.original_price,
      condition_grade: product.condition_grade,
      is_inspected: product.is_inspected,
      location_city: product.location_city,
      category_name: product.category_name,
      primary_image: product.primary_image,
      seller_verified: product.seller_verified,
      seller_type: product.seller_type,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([snapshot, ...current].slice(0, MAX_ITEMS)));
  } catch {
    // Ignore storage errors in restricted environments
  }
}
