import api from "./api";

export const catalogService = {
  async getCategories() {
    const { data } = await api.get("/categories/");
    return Array.isArray(data) ? data : data.data || [];
  },
  async getCategoryAttributes(slug) {
    const { data } = await api.get(`/categories/${slug}/attributes/`);
    return data.data || [];
  },
  async getProducts(params = {}) {
    const { data } = await api.get("/products/", { params });
    return data;
  },
  async getProduct(id) {
    const { data } = await api.get(`/products/${id}/`);
    return data;
  },
  async compareProducts(ids) {
    const { data } = await api.get("/products/compare/", { params: { ids: ids.join(",") } });
    return data.data || [];
  },
  async createProduct(payload) {
    const { data } = await api.post("/products/", payload);
    return data.data;
  },
  async submitForModeration(id) {
    const { data } = await api.post(`/products/${id}/submit/`);
    return data.data;
  },
};
