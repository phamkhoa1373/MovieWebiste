import React from "react";
import type { MovieData } from "../../types";

interface MovieCardProps {
  movie: MovieData;
  onView: (movie: MovieData) => void;
  onDelete: (id: number) => void;
  onEdit: (movie: MovieData) => void;
}

export const MovieCard: React.FC<MovieCardProps> = ({
  movie,
  onView,
  onDelete,
  onEdit,
}) => {
  const genresList = Array.isArray(movie.genres)
    ? movie.genres
    : (movie.genres as unknown as string)
    ? String(movie.genres)
        .replace(/[[\]"]/g, "")
        .split(",")
        .map((g: string) => g.trim())
        .filter((g) => g.length > 0)
    : [];

  return (
    <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-200/60 overflow-hidden group w-full max-w-[180px] mx-auto">
      {/* Poster Container */}
      <div className="relative bg-linear-to-br from-gray-50 to-gray-100 aspect-2/3 max-h-56 flex items-center justify-center w-full">
        <img
          src={
            movie.poster_url ||
            "https://via.placeholder.com/300x450/4F46E5/FFFFFF?text=Movie"
          }
          alt={movie.title}
          className="max-w-full max-h-56 w-auto h-auto object-contain object-center mx-auto group-hover:scale-105 transition-transform duration-500"
        />

        {/* Year Badge */}
        <div className="absolute top-2 right-2 bg-linear-to-r from-blue-600 to-blue-700 text-white px-2 py-0.5 rounded-full text-xs font-bold shadow-md">
          {movie.year}
        </div>
      </div>

      {/* Content */}
      <div className="p-3 flex flex-col justify-between h-[180px]">
        <div>
          <h3 className="font-semibold text-lg text-gray-900 mb-2 line-clamp-2 leading-tight min-h-[3rem] group-hover:text-blue-600 transition-colors">
            {movie.title}
          </h3>

          {/* Genres */}
          {genresList.length > 0 && (
            <div className="mb-2.5">
              <div className="flex flex-wrap gap-1">
                {genresList.slice(0, 2).map((genre, index) => (
                  <span
                    key={index}
                    className="inline-block bg-gray-100 hover:bg-gray-200 text-gray-700 px-2 py-0.5 rounded text-sm font-medium transition-colors"
                  >
                    {genre}
                  </span>
                ))}
                {genresList.length > 2 && (
                  <span className="inline-block text-gray-500 text-xs font-medium px-1.5 py-0.5">
                    +{genresList.length - 2}
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-3 gap-2 mt-auto">
          <button
            onClick={() => onView(movie)}
            className="flex-1 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-2 rounded-lg transition-all duration-200 font-medium text-sm shadow-sm hover:shadow-md"
          >
            See
          </button>

          <button
            onClick={() => onEdit(movie)}
            className="flex-1 bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white py-2 rounded-lg transition-all duration-200 font-medium text-sm shadow-sm hover:shadow-md"
          >
            Edit
          </button>

          <button
            onClick={() => onDelete(movie.id)}
            className="flex-1 bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2 rounded-lg transition-all duration-200 font-medium text-sm shadow-sm hover:shadow-md"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};
