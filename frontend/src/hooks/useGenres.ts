import { useState, useEffect } from "react";
import type { Genre } from "../types";
import { getGenres } from "../api/genreApi";

export function useGenres() {
  const [genres, setGenres] = useState<Genre[]>([]);

  useEffect(() => {
    getGenres().then(setGenres).catch(console.error);
  }, []);

  return genres;
}
