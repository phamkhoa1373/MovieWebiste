import axios from "./axios";

export const toggleFavorite = (movieId: number) =>
  axios.post(`/favorites/${movieId}`);

export const checkFavorite = (movieId: number) =>
  axios.get(`/favorites/${movieId}/check`);

export const getFavorites = () => axios.get("/favorites");
