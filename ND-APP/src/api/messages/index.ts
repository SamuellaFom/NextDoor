import { AxiosError } from "axios";
import { api } from "../tools";
import { User } from "../../assets/ts/interfaces";

export const getMessages = async (userId: User["id"]) => {
  try {
    const response = await api.get(`messages/conversation/${userId}`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load messages : ${message}`);
    } else {
      throw new Error("Failed to load messages : unknown error");
    }
  }
}

export const getListUsers = async () => {
  try {
    const response = await api.get(`messages/list/`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load list users messages : ${message}`);
    } else {
      throw new Error("Failed to load list users messages : unknown error");
    }
  }
}

export const createMessage = async (message: {
  recuPar: string, content: string, type: string, transactionService?: string
  transactionTroc?: string
}) => {
  try {
    const response = await api.post("messages/", message);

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