import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";

import UserMovieCard from "../../components/user/UserMovieCard";
import type { MovieData } from "../../types";

type MovieType = "single" | "series";
type SortOption =
  | "default"
  | "year_desc"
  | "year_asc"
  | "views_desc"
  | "views_asc";

const MovieListPage = () => {
  const params = useParams();
  const type = params.type as MovieType | undefined;
  const genre = params.genre;

  const [movies, setMovies] = useState<MovieData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const LIMIT = 18;

  const fetchMovies = async (pageNumber: number, append = false) => {
    try {
      setLoading(true);
      const res = await axios.get<{
        data: MovieData[];
        has_more: boolean;
      }>("http://localhost:8000/movies", {
        params: {
          movie_type: type,
          genres: genre,
          sort: sortBy,
          limit: LIMIT,
          page: pageNumber,
        },
      });

      if (append) {
        setMovies((prev) => [...prev, ...res.data.data]);
      } else {
        setMovies(res.data.data);
      }

      // FIX: Xử lý has_more an toàn
      const apiHasMore = res.data.has_more;
      if (typeof apiHasMore === "boolean") {
        setHasMore(apiHasMore);
      } else {
        setHasMore(res.data.data.length === LIMIT);
      }
    } catch (error) {
      console.error("Fetch movies error:", error);
      if (!append) setMovies([]);
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  };

  // Lần đầu fetch hoặc khi filter/sort thay đổi
  useEffect(() => {
    setPage(1);
    setHasMore(true);
    fetchMovies(1, false);
  }, [type, genre, sortBy]);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchMovies(nextPage, true);
  };

  const title = type
    ? type === "series"
      ? "Series"
      : "Single"
    : genre
    ? `Genre: ${genre.charAt(0).toUpperCase() + genre.slice(1)}`
    : "Movie list";

  return (
    <div className="px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold capitalize">{title}</h1>

        {/* Dropdown sắp xếp */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="bg-gray-800 text-white p-2 rounded-md"
        >
          <option value="default">Default (newest)</option>
          <option value="year_desc">Year descending</option>
          <option value="year_asc">Year ascending</option>
          <option value="views_desc">Views decrease</option>
          <option value="views_asc">Views increase</option>
        </select>
      </div>

      {/* Loading lần đầu */}
      {loading && movies.length === 0 && (
        <div className="text-center py-12">Loading...</div>
      )}

      {/* Không có phim */}
      {!loading && movies.length === 0 && (
        <div className="text-center py-12">No movies.</div>
      )}

      {/* Có phim */}
      {movies.length > 0 && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {movies.map((movie) => (
              <UserMovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          {/* Load More Section */}
          <div className="flex justify-center mt-6">
            {hasMore ? (
              <button
                onClick={handleLoadMore}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 text-white px-6 py-2 rounded-md transition-colors"
              >
                {loading ? "Loading..." : "Load More"}
              </button>
            ) : (
              <p className="text-gray-500">All movies have been displayed.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default MovieListPage;
