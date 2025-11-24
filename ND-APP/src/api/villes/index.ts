import { api } from "../tools";
import { GetParams, Ville } from "../../assets/ts/interfaces";
import { AxiosError } from "axios";

export const getVilles = async (params?: GetParams): Promise<Ville[]> => {
  try {
    const config = params ? { params } : {};

    const response = await api.get("villes/",
      config
    );
    return response.data.data;
  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load cities : ${message}`);
    } else {
      throw new Error("Failed to load cities : unknown error");
    }
  }
};
