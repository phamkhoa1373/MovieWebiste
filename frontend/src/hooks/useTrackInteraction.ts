import {
  trackMovieClick,
  trackMovieWatch,
  addFavourite,
  removeFavourite,
  rateMovie,
  trackComment,
} from "../api/userInteractionApi";

export const useTrackInteraction = () => {
  return {
    clickMovie: async (movieId: number) => {
      try {
        await trackMovieClick(movieId);
      } catch (err) {
        console.warn("Track click failed", err);
      }
    },

    watchMovie: async (movieId: number) => {
      try {
        await trackMovieWatch(movieId);
      } catch (err) {
        console.warn("Track watch failed", err);
      }
    },

    favouriteMovie: async (movieId: number) => {
      try {
        await addFavourite(movieId);
      } catch (err) {
        console.warn("Track favourite failed", err);
      }
    },

    unfavouriteMovie: async (movieId: number) => {
      try {
        await removeFavourite(movieId);
      } catch (err) {
        console.warn("Track unfavourite failed", err);
      }
    },

    rateMovie: async (movieId: number, rating: number) => {
      try {
        await rateMovie(movieId, rating);
      } catch (err) {
        console.warn("Track rating failed", err);
      }
    },

    commentMovie: async (movieId: number) => {
      try {
        await trackComment(movieId);
      } catch (err) {
        console.warn("Track comment failed", err);
      }
    },
  };
};
