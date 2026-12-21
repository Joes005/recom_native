import api from "./api";

export const sellerService = {
  async getMySellerProfile() {
    const { data } = await api.get("/sellers/me/");
    return data.data;
  },
  async registerIndividual(payload) {
    const { data } = await api.post("/sellers/register/", payload);
    return data.data;
  },
  async registerBusiness(payload) {
    const { data } = await api.post("/businesses/create/", payload);
    return data.data;
  },
  async getDocuments() {
    const { data } = await api.get("/sellers/documents/");
    return data.data ?? data;
  },
  async uploadDocument(payload) {
    const { data } = await api.post("/sellers/documents/", payload);
    return data;
  },
  async getTeamMembers() {
    const { data } = await api.get("/businesses/members/");
    return data.data ?? data;
  },
  async inviteTeamMember(payload) {
    const { data } = await api.post("/businesses/members/", payload);
    return data.data;
  },
};
