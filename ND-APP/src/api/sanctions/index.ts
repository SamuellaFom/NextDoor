import { AxiosError } from "axios";
import { api } from "../tools";

export const getSanctions = async () => {
  try {
    const response = await api.get(`admin/sanctions/`);
    return response.data.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load sanctions : ${message}`);
    } else {
      throw new Error("Failed to load sanctions: unknown error");
    }
  }
};

export const createSanctions = async (data: any) => {
  try {
    const response = await api.post(`admin/sanctions/`, data);
    return response.data.data;
  } catch (error: unknown) {
    const err = error as AxiosError;

    if (err.response) {
      throw err;
    } else if (err.request) {
      throw new Error("No response from the server");
    } else {
      throw new Error("Error during query: " + err.message);
    }
  }
};

export const deleteSanction = async (id: number) => {
  try {

    const response = await api.delete(`admin/sanctions/${id}`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to delete sanction : ${message}`);
    } else {
      throw new Error("Failed to delete sanction : unknown error");
    }
  }
}