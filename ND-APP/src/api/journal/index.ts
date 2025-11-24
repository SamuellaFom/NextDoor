import { AxiosError } from "axios";
import { api } from "../tools";

export const createArticle = async (articleData: FormData) => {
  try {
    const response = await api.post("journal/", articleData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error) {
    const err = error as AxiosError;
    if (err.response) throw err;
    if (err.request) throw new Error("No response from the server");
    throw new Error("Error during query: " + err.message);
  }
};

export const createComment = async (id: string, comment: { content: string }) => {
  try {
    const response = await api.post(`journal/${id}/comments`, comment);
    return response.data;
  } catch (error) {
    const err = error as AxiosError;
    if (err.response) throw err;
    if (err.request) throw new Error("No response from the server");
    throw new Error("Error during query: " + err.message);
  }
};

export const getJournals = async () => {
  try {
    const response = await api.get(`journal/articles`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load journals : ${message}`);
    } else {
      throw new Error("Failed to load journals : unknown error");
    }
  }
}