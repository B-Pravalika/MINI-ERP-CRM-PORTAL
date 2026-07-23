import api from "./axios";

export const loginApi = async (credentials: any) => {
  const res: any = await api.post("/auth/login", credentials);
  return res.data;
};

export const getMeApi = async () => {
  const res: any = await api.get("/auth/me");
  return res.data;
};
