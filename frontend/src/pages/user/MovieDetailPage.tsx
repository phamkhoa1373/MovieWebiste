import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import type { MovieData, Episode } from "../../types";
import CommentSection from "../../components/user/CommentSection";
import MovieRating from "../../components/user/MovieRating";
import { useAuth } from "../../hooks/useAuth";
import { toggleFavorite, checkFavorite } from "../../api/favoriteApi";
import { supabase } from "../../api/supabase";
import {
  trackActorClick,
  trackDirectorClick,
} from "../../api/userInteractionApi";

const MovieDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [movie, setMovie] = useState<MovieData | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [loading, setLoading] = useState(true);

  const [avgRating, setAvgRating] = useState(0);
  const [totalRating, setTotalRating] = useState(0);

  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const movieRes = await axios.get(`http://localhost:8000/movies/${id}`);
        const m: MovieData = movieRes.data.data;
        setMovie(m);

        const ratingRes = await axios.get(
          `http://localhost:8000/movies/${id}/rating-summary`
        );

        setAvgRating(ratingRes.data.average);
        setTotalRating(ratingRes.data.total);

        if (user) {
          const favRes = await checkFavorite(Number(id));
          setIsFavorite(favRes.data.favorite);

          // Track click when user views movie
          try {
            const {
              data: { session },
            } = await supabase.auth.getSession();
            const token = session?.access_token;
            if (token) {
              await axios.post(
                `http://localhost:8000/interactions/click/${id}`,
                {},
                {
                  headers: {
                    Authorization: `Bearer ${token}`,
                  },
                }
              );
            }
          } catch {
            // Fail silently if tracking fails
          }
        } else {
          setIsFavorite(false);
        }

        if (m.movie_type === "series") {
          const epRes = await axios.get(
            `http://localhost:8000/movies/${id}/episodes`
          );
          setEpisodes(epRes.data.data);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, user?.id]);

  const handleToggleFavorite = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    if (!movie) return;

    const res = await toggleFavorite(movie.id);
    setIsFavorite(res.data.favorite);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.access_token) {
        await axios.post(
          `http://localhost:8000/interactions/${
            res.data.favorite ? "favourite" : "unfavourite"
          }/${movie.id}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${session.access_token}`,
            },
          }
        );
      }
    } catch {
      // silent fail
    }
  };

  if (loading) return <div className="text-center text-white">Loading...</div>;
  if (!movie) return <div className="text-white">Movie not found</div>;

  return (
    <div className="max-w-7xl mx-auto p-6 text-white">
      {/* TOP GRID */}
      <div className="grid grid-cols-12 gap-6">
        {/* POSTER */}
        <div className="col-span-12 md:col-span-3">
          <img
            src={movie.poster_url}
            alt={movie.title}
            className="w-full rounded-lg shadow-lg"
          />
        </div>

        {/* CENTER */}
        <div className="col-span-12 md:col-span-6 space-y-6">
          {/* TRAILER */}
          <div className="aspect-video bg-black rounded-lg overflow-hidden">
            {movie.trailer_url ? (
              <iframe
                src={movie.trailer_url}
                allowFullScreen
                title="Trailer"
                className="w-full h-full"
              />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-400">
                No trailer available
              </div>
            )}
          </div>

          {/* INFO */}
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">{movie.title}</h1>

            <p className="text-gray-300">
              <b>Year:</b> {movie.year}
            </p>

            <p className="text-gray-300">
              <b>Country:</b>{" "}
              {movie.country ? movie.country.name : "Updating..."}
            </p>

            <p className="text-gray-300">
              <b>Genres:</b>{" "}
              {Array.isArray(movie.genres) && movie.genres.length > 0
                ? movie.genres.join(", ")
                : "Updating..."}
            </p>

            <p className="text-gray-300">
              <b>Views:</b> {movie.views}
            </p>

            <div className="flex items-center gap-3">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={
                      star <= Math.round(avgRating)
                        ? "text-yellow-400 text-xl"
                        : "text-gray-500 text-xl"
                    }
                  >
                    ★
                  </span>
                ))}
              </div>

              <span className="text-sm text-gray-300">
                {avgRating}/5 • {totalRating} ratings
              </span>
            </div>

            <p className="text-gray-200 mt-2">
              <b>Description: </b>
              {movie.description}
            </p>
          </div>

          {/* EPISODES */}
          {movie.movie_type === "series" && episodes.length > 0 && (
            <div>
              <h2 className="text-lg font-semibold mb-3">Episode List</h2>
              <div className="flex gap-2 flex-wrap">
                {episodes.map((ep) => (
                  <button
                    key={ep.id}
                    onClick={() =>
                      navigate(
                        `/watch/${movie.id}/episode/${ep.episode_number}`
                      )
                    }
                    className="bg-zinc-800 px-4 py-2 rounded hover:bg-zinc-700"
                  >
                    Episode {ep.episode_number}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* WATCH BUTTON */}
          <div className="flex gap-4 items-center">
            <button
              onClick={handleToggleFavorite}
              className={`px-5 py-3 rounded font-semibold transition
      ${
        isFavorite
          ? "bg-pink-600 hover:bg-pink-700"
          : "bg-zinc-700 hover:bg-zinc-600"
      }
    `}
            >
              {isFavorite ? "Favorited" : "Add to favourite"}
            </button>

            <button
              onClick={() => navigate(`/watch/${movie.id}`)}
              className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded font-semibold"
            >
               Watch Movie
            </button>
          </div>
        </div>

        {/* RIGHT */}
        <div className="col-span-12 md:col-span-3 space-y-6">
          {/* DIRECTOR */}
          <div>
            <h3 className="font-semibold mb-2">Director</h3>

            {movie.directors.length > 0 ? (
              movie.directors.map((d) => (
                <div
                  key={d.id}
                  onClick={() => {
                    trackDirectorClick(d.id);
                    navigate(`/person/director/${d.id}`);
                  }}
                  className="flex flex-col items-center cursor-pointer hover:opacity-80"
                >
                  <img
                    src={d.avatar_url}
                    alt={d.name}
                    className="w-28 h-28 rounded-full object-cover"
                  />
                  <span className="mt-2 text-lg">{d.name}</span>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-lg">Updating...</p>
            )}
          </div>

          {/* ACTORS */}
          <div>
            <h3 className="font-semibold mb-2">Actors</h3>

            <div className="grid grid-cols-2 gap-3">
              {movie.actors.length > 0 ? (
                movie.actors.map((a) => (
                  <div
                    key={a.id}
                    onClick={() => {
                      trackActorClick(a.id);
                      navigate(`/person/actor/${a.id}`);
                    }}
                    className="flex flex-col items-center text-center cursor-pointer hover:opacity-80"
                  >
                    <img
                      src={a.avatar_url}
                      alt={a.name}
                      className="w-28 h-28 rounded-full object-cover"
                    />
                    <span className="text-lg mt-1">{a.name}</span>
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-sm">Updating...</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* RATING */}
      <div className="mt-12 border-t border-zinc-800 pt-6">
        <MovieRating movieId={movie.id} />
      </div>

      {/* COMMENT */}
      <div className="mt-12 border-t border-zinc-800 pt-6">
        <h2 className="text-xl font-semibold mb-4">Comments</h2>
        <CommentSection movieId={movie.id} />
      </div>
    </div>
  );
};

export default MovieDetailPage;
