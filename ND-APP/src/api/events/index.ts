import { AxiosError } from "axios";
import { api } from "../tools";
import { Event, GetParams } from "../../assets/ts/interfaces";

export const getEvents = async (params?: GetParams) => {
  try {

    const response = await api.get(`events/`, { params: params });

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load events : ${message}`);
    } else {
      throw new Error("Failed to load events : unknown error");
    }
  }
}

export const getEvent = async (id: string) => {
  try {

    const response = await api.get(`events/${id}`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load event : ${message}`);
    } else {
      throw new Error("Failed to load event : unknown error");
    }
  }
}

export const createEvents = async (eventData: FormData) => {
  try {
    const response = await api.post("events/", eventData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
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
};

export const updateEvent = async (id: string, eventData: Event) => {
  try {
    const response = await api.patch(`events/${id}`, eventData);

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
};

export const participeToEvent = async (eventId: string) => {
  try {
    const response = await api.post(`events/${eventId}/participate`, {});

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

export const getEventsAdmin = async (params?: GetParams) => {
  try {

    const response = await api.get(`admin/events/`, { params: params });

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to load events : ${message}`);
    } else {
      throw new Error("Failed to load events : unknown error");
    }
  }
}

export const deleteEvent = async (id: string) => {
  try {

    const response = await api.delete(`events/${id}`);

    return response.data;

  } catch (error: unknown) {
    if (error instanceof AxiosError) {
      const message = error.response?.data?.message || error.message;
      throw new Error(`Failed to delete event : ${message}`);
    } else {
      throw new Error("Failed to delete event : unknown error");
    }
  }
}