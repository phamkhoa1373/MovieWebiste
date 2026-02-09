import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getFavorites } from "../../api/favoriteApi";
import { useAuth } from "../../hooks/useAuth";
import type { MovieData } from "../../types";
import UserMovieCard from "../../components/user/UserMovieCard";

const FavoriteMoviesPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [movies, setMovies] = useState<MovieData[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      navigate("/login");
      return;
    }

    const fetchFavorites = async () => {
      try {
        const res = await getFavorites();
        setMovies(res.data);
      } finally {
        setFetching(false);
      }
    };

    fetchFavorites();
  }, [user, loading, navigate]);

  if (fetching) {
    return <div className="text-center text-white">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6 text-white">
      <h1 className="text-3xl font-bold mb-6">❤️ Phim yêu thích</h1>

      {movies.length === 0 ? (
        <p className="text-gray-400">
          Bạn chưa thêm phim nào vào danh sách yêu thích.
        </p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {movies.map((movie) => (
            <UserMovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  );
};

export default FavoriteMoviesPage;
