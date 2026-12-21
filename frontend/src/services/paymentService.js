import api from "./api";

export const paymentService = {
  async initiatePayment(orderId, idempotencyKey) {
    const { data } = await api.post(
      "/payments/initiate/",
      { order_id: orderId },
      { headers: { "Idempotency-Key": idempotencyKey } }
    );
    return data.data;
  },
  async getSellerOrders() {
    const { data } = await api.get("/orders/", { params: { view: "seller" } });
    return data.data || [];
  },
  async updateOrderStatus(orderId, statusValue, notes = "") {
    const { data } = await api.patch(`/orders/${orderId}/status/`, { status: statusValue, notes });
    return data.data;
  },
  async getCommissions() {
    const { data } = await api.get("/commissions/");
    return data.data || [];
  },
  async getSettlements() {
    const { data } = await api.get("/settlements/");
    return data.data || [];
  },
};
