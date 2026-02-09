import { useEffect, useState } from "react";
import axios from "axios";
import { supabase } from "../../api/supabase";
import { useTrackInteraction } from "../../hooks/useTrackInteraction";

interface MovieRatingProps {
  movieId: number;
}

const MovieRating = ({ movieId }: MovieRatingProps) => {
  const [myRating, setMyRating] = useState(0);
  const [loading, setLoading] = useState(true);
  const { rateMovie: trackRating } = useTrackInteraction();

  const getAccessToken = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    return session?.access_token || null;
  };

  const fetchMyRating = async () => {
    try {
      const token = await getAccessToken();
      if (!token) return;

      const res = await axios.get(
        `http://localhost:8000/movies/${movieId}/my-rating`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setMyRating(res.data.rating || 0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRating();
  }, [movieId]);

  const handleRate = async (star: number) => {
    const token = await getAccessToken();
    if (!token) {
      alert("Login to rate the movie.");
      return;
    }

    await axios.post(
      `http://localhost:8000/movies/${movieId}/rate`,
      {
        movie_id: movieId,
        rating: star,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    setMyRating(star);
    // Track rating
    await trackRating(movieId, star);
  };

  const renderStars = (value: number, onRate?: (star: number) => void) => (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} onClick={() => onRate?.(star)} className="text-2xl">
          <span className={star <= value ? "text-yellow-400" : "text-gray-500"}>
            ★
          </span>
        </button>
      ))}
    </div>
  );

  if (loading) return null;

  return (
    <div>
      <h2 className="text-lg font-semibold mb-2">⭐ Your Rating</h2>

      {renderStars(myRating, handleRate)}

      {myRating > 0 && (
        <p className="text-sm text-gray-400 mt-1">
          You have rated {myRating} stars
        </p>
      )}
    </div>
  );
};

export default MovieRating;
