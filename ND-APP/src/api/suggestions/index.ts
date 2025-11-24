import { AxiosError } from "axios";
import { api } from "../tools";

export const getSuggestions = async () => {
  try {

    const response = await api.get(`suggestions/`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load suggestions : ${message}`);
    } else {
      throw new Error("Failed to load suggestions : unknown error");
    }
  }
}

