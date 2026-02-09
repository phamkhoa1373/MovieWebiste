import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { getWatchHistory } from "../../api/userInteractionApi";
import UserMovieCard from "../../components/user/UserMovieCard";
import type { WatchHistoryItem } from "../../types";

const WatchHistoryPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [history, setHistory] = useState<WatchHistoryItem[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      navigate("/login");
      return;
    }

    const fetchHistory = async () => {
      try {
        const res = await getWatchHistory();
        setHistory(res.data || []);
      } finally {
        setFetching(false);
      }
    };

    fetchHistory();
  }, [user, loading, navigate]);

  if (fetching) {
    return <div className="text-center text-white">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-6 text-white">
      <h1 className="text-3xl font-bold mb-6">Your Watch History</h1>

      {history.length === 0 ? (
        <p className="text-gray-400">You haven't watched any movies yet.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {history.map((item) => (
            <UserMovieCard key={item.movie.id} movie={item.movie} />
          ))}
        </div>
      )}
    </div>
  );
};

export default WatchHistoryPage;
