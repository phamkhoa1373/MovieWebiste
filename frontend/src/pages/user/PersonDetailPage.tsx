import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import type { PersonDetailResponse } from "../../types";

type SortOption =
  | "default"
  | "year_desc"
  | "year_asc"
  | "views_desc"
  | "views_asc";

type MovieShortForPerson = {
  id: number;
  title: string;
  poster_url: string;
  year: number;
  movie_type: "single" | "series";
  views: number;
};

export default function PersonDetailPage() {
  const { type, id } = useParams<{
    type: "actor" | "director";
    id: string;
  }>();

  const [data, setData] = useState<PersonDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("default");

  // State cho phân trang
  const [displayedMovies, setDisplayedMovies] = useState<MovieShortForPerson[]>(
    []
  );
  const [allSortedMovies, setAllSortedMovies] = useState<MovieShortForPerson[]>(
    []
  );
  const [page, setPage] = useState(1);
  const LIMIT = 18;

  // Hàm sort movies
  const sortMovies = (movies: MovieShortForPerson[], sort: SortOption) => {
    const sorted = [...movies];
    switch (sort) {
      case "default":
        sorted.sort((a, b) => b.id - a.id);
        break;
      case "year_desc":
        sorted.sort((a, b) => (b.year || 0) - (a.year || 0));
        break;
      case "year_asc":
        sorted.sort((a, b) => (a.year || 0) - (b.year || 0));
        break;
      case "views_desc":
        sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
        break;
      case "views_asc":
        sorted.sort((a, b) => (a.views || 0) - (b.views || 0));
        break;
    }
    return sorted;
  };

  // Fetch person detail
  useEffect(() => {
    if (!type || !id) return;

    const fetchPersonDetail = async () => {
      setLoading(true);
      try {
        const url =
          type === "actor"
            ? `http://localhost:8000/actors/${id}/detail`
            : `http://localhost:8000/directors/${id}/detail`;

        const res = await axios.get<PersonDetailResponse>(url);
        setData(res.data);

        // Chuyển movies về MovieShortForPerson
        const movies = res.data.movies.map((m) => ({
          id: m.id,
          title: m.title,
          poster_url: m.poster_url,
          year: m.year,
          movie_type: m.movie_type,
          views: m.views ?? 0,
        }));

        // Sort và lưu toàn bộ danh sách
        const sorted = sortMovies(movies, sortBy);
        setAllSortedMovies(sorted);

        // Hiển thị 18 phim đầu tiên
        setDisplayedMovies(sorted.slice(0, LIMIT));
        setPage(1);
      } catch (err) {
        console.error(err);
        setData(null);
        setAllSortedMovies([]);
        setDisplayedMovies([]);
      } finally {
        setLoading(false);
      }
    };

    fetchPersonDetail();
  }, [type, id]);

  // Khi sortBy thay đổi, sort lại và reset về trang 1
  useEffect(() => {
    if (allSortedMovies.length > 0) {
      const sorted = sortMovies(allSortedMovies, sortBy);
      setAllSortedMovies(sorted);
      setDisplayedMovies(sorted.slice(0, LIMIT));
      setPage(1);
    }
  }, [sortBy]);

  // Load more handler
  const handleLoadMore = () => {
    setLoadingMore(true);

    // Simulate loading (có thể bỏ setTimeout nếu muốn load ngay)
    setTimeout(() => {
      const nextPage = page + 1;
      const startIndex = 0;
      const endIndex = nextPage * LIMIT;

      setDisplayedMovies(allSortedMovies.slice(startIndex, endIndex));
      setPage(nextPage);
      setLoadingMore(false);
    }, 300);
  };

  // Kiểm tra còn phim để load không
  const hasMore = displayedMovies.length < allSortedMovies.length;

  if (loading) return <div className="p-6 text-white">Loading...</div>;
  if (!data) return <div className="p-6 text-white">No data found.</div>;

  return (
    <div className="p-6 text-white">
      {/* HEADER */}
      <div className="flex gap-6 mb-6 md:mb-10">
        <img
          src={data.person.avatar_url}
          alt={data.person.name}
          className="w-48 h-64 object-cover rounded-xl shadow-lg"
        />

        <div>
          <h1 className="text-3xl font-bold">{data.person.name}</h1>
          <p className="text-sm text-gray-400 mt-1">
            {data.type === "actor" ? "Actor" : "Director"}
          </p>

          <p className="mt-4 text-gray-300 leading-relaxed whitespace-pre-line">
            {data.person.bio}
          </p>
        </div>
      </div>

      {/* SORT DROPDOWN */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">
          {data.type === "actor"
            ? "Films that have been participated in"
            : "The film was directed"}{" "}
          <span className="text-gray-400 text-base">
            ({displayedMovies.length}/{allSortedMovies.length})
          </span>
        </h2>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="bg-gray-800 text-white p-2 rounded-md border border-gray-700"
        >
          <option value="default">Default (newest)</option>
          <option value="year_desc">Year descending</option>
          <option value="year_asc">Year ascending</option>
          <option value="views_desc">Views decrease</option>
          <option value="views_asc">Views increase</option>
        </select>
      </div>

      {/* MOVIES */}
      {displayedMovies.length === 0 ? (
        <p className="text-gray-400">No movies.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {displayedMovies.map((movie) => (
              <Link key={movie.id} to={`/movie/${movie.id}`} className="group">
                <div className="bg-gray-900 rounded-xl overflow-hidden shadow-md">
                  <img
                    src={movie.poster_url}
                    alt={movie.title}
                    className="h-64 w-full object-cover group-hover:scale-105 transition"
                  />
                  <div className="p-3">
                    <h3 className="font-semibold text-sm line-clamp-2">
                      {movie.title}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      {movie.year} •{" "}
                      {movie.movie_type === "series" ? "Series" : "Single"}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* LOAD MORE BUTTON */}
          {hasMore && (
            <div className="flex justify-center mt-8">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-8 py-3 rounded-md font-semibold transition-colors"
              >
                {loadingMore ? "Loading..." : "Load More"}
              </button>
            </div>
          )}

          {/* Thông báo đã hết phim */}
          {!hasMore && allSortedMovies.length > LIMIT && (
            <p className="text-center text-gray-400 mt-8">
              All {allSortedMovies.length} movies have been displayed.
            </p>
          )}
        </>
      )}
    </div>
  );
}
