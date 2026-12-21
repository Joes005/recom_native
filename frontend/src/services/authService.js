import api from "./api";

export const authService = {
  async register(payload) {
    const { data } = await api.post("/auth/register/", payload);
    return data.data;
  },
  async login(payload) {
    const { data } = await api.post("/auth/login/", payload);
    return data.data;
  },
  async logout(refresh) {
    const { data } = await api.post("/auth/logout/", { refresh });
    return data.data;
  },
  async getMe() {
    const { data } = await api.get("/users/me/");
    return data.data;
  },
  async sendOtp(verificationType) {
    const { data } = await api.post("/auth/otp/send/", { verification_type: verificationType });
    return data.data;
  },
  async verifyOtp(verificationType, code) {
    const { data } = await api.post("/auth/otp/verify/", { verification_type: verificationType, code });
    return data.data;
  },
};
