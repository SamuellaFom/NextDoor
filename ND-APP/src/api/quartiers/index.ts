import { AxiosError } from "axios";
import { Quartier } from "../../assets/ts/interfaces";
import { api } from "../tools";

export const getQuartiers = async (villeId: number): Promise<Quartier[]> => {
  try {
    const response = await api.get(`quartiers/${villeId}`);
    return response.data.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load neighborhoods : ${message}`);
    } else {
      throw new Error("Failed to load neighborhoods : unknown error");
    }
  }
};