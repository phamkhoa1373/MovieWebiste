import axios from "axios";
import type { SearchMovie, SearchPerson } from "../types";

export const searchMovies = async (query: string): Promise<SearchMovie[]> => {
  const res = await axios.get("http://localhost:8000/movies/search", {
    params: { query },
  });
  return res.data;
};

export const searchPersons = async (
  query: string
): Promise<{ actors: SearchPerson[]; directors: SearchPerson[] }> => {
  const [actorsRes, directorsRes] = await Promise.all([
    axios.get("http://localhost:8000/actors/search", { params: { query } }),
    axios.get("http://localhost:8000/directors/search", { params: { query } }),
  ]);

  return {
    actors: actorsRes.data,
    directors: directorsRes.data,
  };
};
