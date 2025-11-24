import { AxiosError } from "axios";
import { api } from "../tools";

export const createModeration = async (message: { groupChatId: string, content: string }) => {
  try {
    const response = await api.post(`moderations/report`, {
      content: message.content
    });

    return response.data;
  } catch (error) {
    const err = error as AxiosError;

    if (err.response) {
      throw err;
    } else if (err.request) {
      throw new Error("No response from the server");
    } else {
      throw new Error("Error during query: " + err.message);
    }
  }
}

export const getModerations = async () => {
  try {

    const response = await api.get(`admin/moderations/`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load moderations : ${message}`);
    } else {
      throw new Error("Failed to load moderations : unknown error");
    }
  }
}