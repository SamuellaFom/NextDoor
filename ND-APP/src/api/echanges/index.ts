import { AxiosError } from "axios";
import { api } from "../tools";
import { Echange } from "../../assets/ts/interfaces";

export const createEchange = async (echangeData: Echange) => {
  try {

    const response = await api.post("echanges/", echangeData);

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