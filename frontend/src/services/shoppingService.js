import api from "./api";

export const shoppingService = {
  async getCart() {
    const { data } = await api.get("/cart/");
    return data.data;
  },
  async addToCart(productId, quantity = 1) {
    const { data } = await api.post("/cart/items/", { product_id: productId, quantity });
    return data.data;
  },
  async updateCartItem(itemId, quantity) {
    const { data } = await api.patch(`/cart/items/${itemId}/`, { quantity });
    return data.data;
  },
  async removeCartItem(itemId) {
    const { data } = await api.delete(`/cart/items/${itemId}/`);
    return data.data;
  },
  async applyCoupon(code) {
    const { data } = await api.post("/cart/apply-coupon/", { code });
    return data.data;
  },
  async getWishlist() {
    const { data } = await api.get("/wishlist/");
    return data.data;
  },
  async addToWishlist(productId) {
    const { data } = await api.post("/wishlist/items/", { product_id: productId });
    return data.data;
  },
  async removeFromWishlist(itemId) {
    const { data } = await api.delete(`/wishlist/items/${itemId}/`);
    return data.data;
  },
  async getSupportTickets() {
    const { data } = await api.get("/support/tickets/");
    return data.data || [];
  },
  async createSupportTicket(payload) {
    const { data } = await api.post("/support/tickets/", payload);
    return data;
  },
  async requestRefund(orderId, paymentId, amount, reason) {
    const { data } = await api.post("/refunds/", { order: orderId, payment: paymentId, amount, reason });
    return data;
  },
  async getAddresses() {
    const { data } = await api.get("/users/addresses/");
    return data.data || data;
  },
  async createAddress(payload) {
    const { data } = await api.post("/users/addresses/", payload);
    return data;
  },
  async confirmCheckout(addressId, couponCode = "") {
    const { data } = await api.post("/checkout/confirm/", { address_id: addressId, coupon_code: couponCode });
    return data.data;
  },
  async getMyOrders() {
    const { data } = await api.get("/orders/");
    return data.data || [];
  },
};
