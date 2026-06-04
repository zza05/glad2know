import api from "./api";

export const registerUser = async (data: any) => {
  const response = await api.post("/register", data);
  return response.data;
};

export const loginUser = async (
  email: string,
  password: string
) => {
  const response = await api.post("/login", {
    email,
    password,
  });

  return response.data;
};