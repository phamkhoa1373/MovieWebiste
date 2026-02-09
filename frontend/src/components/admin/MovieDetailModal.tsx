import React from "react";
import type { MovieData } from "../../types";

interface MovieDetailModalProps {
  movie: MovieData | null;
  isOpen: boolean;
  onClose: () => void;
}

export const MovieDetailModal: React.FC<MovieDetailModalProps> = ({
  movie,
  isOpen,
  onClose,
}) => {
  if (!movie) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-center items-center bg-black/50 transition-opacity ${
        isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}
      aria-modal="true"
      role="dialog"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-6xl rounded-2xl shadow-2xl p-6 relative max-h-[95vh] overflow-hidden flex flex-col mx-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700 text-2xl font-bold z-10 bg-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-gray-100 transition-colors"
          aria-label="Close modal"
        >
          ✕
        </button>

        {/* Header */}
        <h2 className="text-3xl font-bold mb-6 pr-10 text-gray-900">
          {movie.title}
        </h2>

        {/* Scrollable content */}
        <div className="space-y-6 overflow-y-auto pr-2 flex-1">
          <div className="flex gap-6 flex-col md:flex-row">
            {/* Poster */}
            <div className="rounded-2xl bg-gray-50 p-3 shadow-inner flex items-center justify-center h-fit md:w-[180px] shrink-0">
              <img
                src={
                  movie.poster_url ||
                  "https://via.placeholder.com/300x450/4F46E5/FFFFFF?text=Movie"
                }
                alt={movie.title}
                className="w-full h-auto rounded-xl object-contain max-h-320px"
              />
            </div>

            {/* Info */}
            <div className="flex-1 space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm text-gray-900">
              {/* Top row: Năm và Thể loại */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pb-4 border-b border-gray-200">
                {/* Năm phát hành */}
                <div>
                  <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-1">
                    Year
                  </span>
                  <span className="font-bold text-lg text-gray-900">
                    {movie.year}
                  </span>
                </div>

                {/* Thể loại */}
                <div>
                  <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-1">
                    Genres
                  </span>
                  <p className="text-base font-medium text-gray-900">
                    {Array.isArray(movie.genres)
                      ? movie.genres.join(", ")
                      : (movie.genres as unknown as string)
                      ? String(movie.genres)
                          .replace(/[[\]"]/g, "")
                          .split(",")
                          .map((g: string) => g.trim())
                          .filter((g) => g.length > 0)
                          .join(", ")
                      : "None"}
                  </p>
                </div>

                {/* Quốc gia */}
                <div>
                  <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-1">
                    Country
                  </span>
                  <span className="font-bold text-lg text-gray-900">
                    {movie.country?.name ?? "None"}
                  </span>
                </div>
              </div>

              {/* Middle row: Actors và Directors ngang nhau */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-gray-200">
                {/* Actors */}
                <div>
                  <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-2">
                    Actors
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {movie.actors && movie.actors.length > 0 ? (
                      movie.actors.map((actor) => (
                        <span
                          key={actor.id}
                          className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-full text-sm font-medium hover:bg-blue-200 transition-colors"
                        >
                          {actor.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-400 text-sm">Chưa có</span>
                    )}
                  </div>
                </div>

                {/* Directors */}
                <div>
                  <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-2">
                    Directors
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {movie.directors && movie.directors.length > 0 ? (
                      movie.directors.map((d) => (
                        <span
                          key={d.id}
                          className="px-3 py-1.5 bg-green-100 text-green-800 rounded-full text-sm font-medium hover:bg-green-200 transition-colors"
                        >
                          {d.name}
                        </span>
                      ))
                    ) : (
                      <span className="text-gray-400 text-sm">None</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Mô tả */}
              <div>
                <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-2">
                  Description
                </span>
                <p className="leading-relaxed text-gray-700 text-base">
                  {movie.description || "No description"}
                </p>
              </div>
              {/* Views + Rating */}
              <div className="col-span-1 md:col-span-2 pt-2 border-t border-gray-200">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-2">
                  {/* Lượt xem */}
                  <div>
                    <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-1">
                      Views
                    </span>
                    <span className="font-bold text-lg text-gray-900">
                      {movie.views ?? 0}
                    </span>
                  </div>

                  {/* Điểm đánh giá */}
                  <div>
                    <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-1">
                      Rating
                    </span>
                    <span className="font-bold text-lg text-yellow-500">
                      ⭐ {movie.rating ? movie.rating.toFixed(1) : "0.0"} / 5
                    </span>
                  </div>

                  {/* Số lượt đánh giá */}
                  <div>
                    <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold block mb-1">
                      Ratings
                    </span>
                    <span className="font-bold text-lg text-gray-900">
                      {movie.rating_count ?? 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Trailer */}
          {movie.trailer_url && (
            <section className="space-y-3 rounded-2xl bg-linear-to-br from-gray-50 to-gray-100 p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-gray-900">Trailer</h3>
                <span className="text-xs uppercase tracking-wide text-gray-500 font-semibold">
                  Watch preview
                </span>
              </div>
              <div
                className="relative w-full rounded-lg overflow-hidden bg-black"
                style={{ paddingBottom: "56.25%" }}
              >
                <iframe
                  src={movie.trailer_url}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="absolute top-0 left-0 w-full h-full rounded-lg"
                />
              </div>
            </section>
          )}

          {/* Movie đầy đủ */}
          {movie.movie_url && (
            <section className="space-y-3 rounded-2xl bg-linear-to-br from-gray-900 to-gray-800 p-5 text-white shadow-lg">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold">Full Movie</h3>
                <span className="text-xs uppercase tracking-wide text-white/70 font-semibold">
                  Watch full
                </span>
              </div>
              <div
                className="relative w-full rounded-lg overflow-hidden bg-black"
                style={{ paddingBottom: "56.25%" }}
              >
                <iframe
                  src={movie.movie_url}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  className="absolute top-0 left-0 w-full h-full rounded-lg"
                />
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
};
