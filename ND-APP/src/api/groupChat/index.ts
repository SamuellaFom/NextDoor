import { AxiosError } from "axios";
import { api } from "../tools";
import { GroupChat } from "../../assets/ts/interfaces";

export const getChatMessages = async (groupChatId: GroupChat["id"]) => {
  try {
    const response = await api.get(`groupchats/${groupChatId}/messages`);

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

export const createChatMessage = async (message: { groupChatId: string, content: string}) => {
  try {
    const response = await api.post(`groupchats/${message.groupChatId}/messages`, {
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