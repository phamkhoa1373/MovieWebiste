import { useEffect, useState } from "react";
import type { MovieData } from "../../types";
import UserMovieCard from "../../components/user/UserMovieCard";
import { getRecommendations } from "../../api/recommendationApi";
import axios from "../../api/axios";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function HomePage() {
  const [recommended, setRecommended] = useState<MovieData[]>([]);
  const [newMovies, setNewMovies] = useState<MovieData[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const LIMIT = 18;

  // Fetch New Movies
  const fetchNewMovies = async (pageNumber: number) => {
    try {
      const res = await axios.get("/movies/home", {
        params: { limit: LIMIT, page: pageNumber },
      });

      // Lấy mảng phim từ data
      const movies: MovieData[] = res.data.data || [];

      // Nếu số phim trả về < limit hoặc has_more = false, tắt nút load more
      if (!res.data.has_more) setHasMore(false);

      setNewMovies((prev) => [...prev, ...movies]);
    } catch (error) {
      console.error("Fetch new movies failed:", error);
    }
  };

  useEffect(() => {
    // GỢI Ý PHIM
    getRecommendations(7)
      .then((res) => setRecommended(res.data.data))
      .catch(() => setRecommended([]));

    // PHIM MỚI lần đầu (fix lỗi setState trong effect)
    const loadInitialMovies = async () => {
      await fetchNewMovies(1);
    };

    loadInitialMovies();
  }, []);

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchNewMovies(nextPage);
  };

  return (
    <div className="bg-zinc-950 min-h-screen text-white">
      <main className="px-4 sm:px-6 md:px-8 py-4 sm:py-6">
        {/* ===== RECOMMENDATION SLIDER ===== */}
        {recommended.length > 0 && (
          <div className="mb-8 sm:mb-10">
            <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">
              Recommend for you
            </h2>

            <div className="relative group">
              {/* Nút Previous - Hidden on mobile */}
              <button
                onClick={() => {
                  const container =
                    document.getElementById("recommended-slider");
                  if (container) {
                    container.scrollBy({ left: -800, behavior: "smooth" });
                  }
                }}
                className="hidden md:block absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-black/90 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Slider Container */}
              <div
                id="recommended-slider"
                className="flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide scroll-smooth px-2 -mx-2"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
              >
                {recommended.map((movie) => (
                  <div
                    key={movie.id}
                    className="shrink-0 w-32 sm:w-40 md:w-48"
                  >
                    <UserMovieCard movie={movie} />
                  </div>
                ))}
              </div>

              {/* Nút Next - Hidden on mobile */}
              <button
                onClick={() => {
                  const container =
                    document.getElementById("recommended-slider");
                  if (container) {
                    container.scrollBy({ left: 800, behavior: "smooth" });
                  }
                }}
                className="hidden md:block absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-black/70 hover:bg-black/90 p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}

        {/* ===== NEW MOVIES ===== */}
        <h2 className="text-lg sm:text-xl font-semibold mb-3 sm:mb-4">
          New Movies
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
          {newMovies.map((movie) => (
            <UserMovieCard key={movie.id} movie={movie} />
          ))}
        </div>

        {hasMore && (
          <div className="mt-6 text-center">
            <button
              onClick={handleLoadMore}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-md transition text-sm sm:text-base"
            >
              Load More
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
