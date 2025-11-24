import { AxiosError } from "axios";
import { GetParams } from "../../assets/ts/interfaces";
import { api } from "../tools";

export const getTrocs = async (params?: GetParams) => {
  try {
    
    const response = await api.get(`trocs/`, { params: params });

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load trocs : ${message}`);
    } else {
      throw new Error("Failed to load trocs : unknown error");
    }
  }
}

export const getTroc = async (id: string) => {
  try {
    
    const response = await api.get(`trocs/${id}`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load trocs : ${message}`);
    } else {
      throw new Error("Failed to load trocs : unknown error");
    }
  }
}

export const createTroc = async (troc: unknown) => {
  try {
    const response = await api.post("trocs/", troc);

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

export const updateTroc = async (id: string, troc: unknown) => {
  try {
    const response = await api.patch(`trocs/${id}`, troc);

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

export const createTransactionTroc = async (troc: unknown) => {
  try {
    const response = await api.post("trocs/transaction", troc);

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


export const updateTransactionTroc = async (id: string, troc: unknown) => {
  try {
    const response = await api.patch(`trocs/transaction/${id}`, troc);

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

export const getTrocsAdmin = async (params?: GetParams) => {
  try {

    const response = await api.get(`admin/trocs/`, { params: params });

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load trocs : ${message}`);
    } else {
      throw new Error("Failed to load trocs : unknown error");
    }
  }
}

export const deleteTroc = async (id: string) => {
  try {

    const response = await api.delete(`trocs/${id}`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load trocs : ${message}`);
    } else {
      throw new Error("Failed to load trocs : unknown error");
    }
  }
}