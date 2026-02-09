import api from "./axios";

/* Movie */
export const trackMovieClick = (movieId: number) =>
  api.post(`/interactions/click/${movieId}`);

export const trackMovieWatch = (movieId: number) =>
  api.post(`/interactions/watch/${movieId}`);

export const addFavourite = (movieId: number) =>
  api.post(`/interactions/favourite/${movieId}`);

export const removeFavourite = (movieId: number) =>
  api.post(`/interactions/unfavourite/${movieId}`);

export const rateMovie = (movieId: number, rating: number) =>
  api.post(`/interactions/rating/${movieId}`, { rating });

export const trackComment = (movieId: number) =>
  api.post(`/interactions/comment/${movieId}`);

/* Actor / Director */
export const trackActorClick = (actorId: number) =>
  api.post(`/interactions/click/actor/${actorId}`);

export const trackDirectorClick = (directorId: number) =>
  api.post(`/interactions/click/director/${directorId}`);

export const recordWatchHistory = (movieId: number) =>
  api.post(`/interactions/watch-history/${movieId}`);

export const getWatchHistory = () => api.get("/interactions/watch-history");
