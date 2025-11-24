import { AxiosError } from "axios";
import { Category } from "../../assets/ts/interfaces";
import { api } from "../tools";

export const getCategoryEvent = async (): Promise<Category[]> => {
  try {
    const response = await api.get(`categories/events`);
    return response.data.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load event category : ${message}`);
    } else {
      throw new Error("Failed to load event category : unknown error");
    }
  }
}

export const getCategoryService = async (): Promise<Category[]> => {
  try {
    const response = await api.get(`categories/services`);
    return response.data.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load service category : ${message}`);
    } else {
      throw new Error("Failed to load service category : unknown error");
    }
  }
}