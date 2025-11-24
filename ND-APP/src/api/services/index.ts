import { AxiosError } from "axios";
import { api } from "../tools";
import { GetParams } from "../../assets/ts/interfaces";

export const getServices = async (params?: GetParams) => {
  try {

    const response = await api.get(`services/`, {
      params: params,
    });

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load services : ${message}`);
    } else {
      throw new Error("Failed to load services : unknown error");
    }
  }
};

export const getService = async (id: string) => {
  try {

    const response = await api.get(`services/${id}`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load services : ${message}`);
    } else {
      throw new Error("Failed to load services : unknown error");
    }
  }
};

export const createServices = async (service: any) => {
  try {
    const response = await api.post("services/", service);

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

export const updateService = async (id: string, service: any) => {
  try {
    const response = await api.patch(`services/${id}`, service);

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

export const createTransactionService = async (service: any) => {
  try {
    const response = await api.post("services/transaction", service);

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

export const updateTransactionService = async (id: string, service: any) => {
  try {
    const response = await api.patch(`services/transaction/${id}`, service);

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
export const getServicesAdmin = async (params?: GetParams) => {
  try {

    const response = await api.get(`admin/services/`, {
      params: params,
    });

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load services : ${message}`);
    } else {
      throw new Error("Failed to load services : unknown error");
    }
  }
};

export const deleteService = async (id: string) => {
  try {

    const response = await api.delete(`services/${id}`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load services : ${message}`);
    } else {
      throw new Error("Failed to load services : unknown error");
    }
  }
}