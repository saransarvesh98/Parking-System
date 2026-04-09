import API from "../api/api";

export const getSlots = () => {
  return API.get("/slots");
};