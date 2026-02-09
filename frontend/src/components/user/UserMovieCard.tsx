import { useNavigate } from "react-router-dom";
import type { MovieData } from "../../types";
import { useTrackInteraction } from "../../hooks/useTrackInteraction";

interface MovieCardProps {
  movie: MovieData;
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const navigate = useNavigate();
  const { clickMovie } = useTrackInteraction();

  const handleClick = () => {
    // fire-and-forget tracking
    clickMovie(movie.id);

    navigate(`/movie/${movie.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="cursor-pointer rounded-lg overflow-hidden bg-zinc-900 hover:scale-105 transition flex flex-col h-full"
    >
      {/* Poster - chiều cao cố định */}
      <img
        src={movie.poster_url}
        alt={movie.title}
        className="w-full h-64 object-cover shrink-0"
      />

      {/* Content - chiều cao cố định */}
      <div className="p-3 flex flex-col grow">
        {/* Title - luôn chiếm 2 dòng */}
        <h3 className="text-sm font-semibold line-clamp-2 min-h-2.5rem">
          {movie.title}
        </h3>

        {/* Info - đẩy xuống dưới */}
        <p className="text-xs text-gray-400 mt-auto">
          {movie.year} • {movie.movie_type === "series" ? "Series" : "Single"}
        </p>
      </div>
    </div>
  );
};

export default MovieCard;
