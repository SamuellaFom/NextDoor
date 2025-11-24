import { AxiosError } from "axios";
import { api } from "../tools";

export const createUser = async (user: FormData) => {
  try {
    const response = await api.post("users/", user, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Register failed: ${error.message}`);
    } else {
      throw new Error("Register failed: Unknown error");
    }
  }
}

export const getInfoUser = async () => {
  try {
    const response = await api.get(`users/`);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Failed to load user : ${error.message}`);
    } else {
      throw new Error("Failed to load user : Unknown error");
    }
  }
}

export const getUser = async (id: string) => {
  try {
    const response = await api.get(`users/${id}`);
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Failed to load user : ${error.message}`);
    } else {
      throw new Error("Failed to load user : Unknown error");
    }
  }
}

export const getUsers = async () => {
  try {
    const response = await api.get(`admin/users/`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load users : ${message}`);
    } else {
      throw new Error("Failed to load users : unknown error");
    }
  }
}

export const updateRole = async (userId: string, role: string) => {
  try {
    const response = await api.patch(`admin/users/${userId}/role`, {
      role: role
    });
    return response.data;
  } catch (error: unknown) {
    if (error instanceof Error) {
      throw new Error(`Update failed: ${error.message}`);
    } else {
      throw new Error("Update failed: Unknown error");
    }
  }
}