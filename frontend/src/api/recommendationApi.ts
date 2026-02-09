import axios from "./axios";

export const getRecommendations = (limit = 20) => {
  return axios.get("/recommendations", {
    params: { limit },
  });
};
