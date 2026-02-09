import { useEffect, useState } from "react";
import { getRecommendations } from "../api/recommendationApi";
import type { MovieData } from "../types";

export const useRecommendations = () => {
  const [movies, setMovies] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRecommendations()
      .then((res) => setMovies(res.data.data))
      .finally(() => setLoading(false));
  }, []);

  return { movies, loading };
};
