import { useEffect, useState } from "react";
import { getWatchHistory } from "../api/userInteractionApi";
import type { WatchHistoryItem } from "../types";

export const useWatchHistory = () => {
  const [data, setData] = useState<WatchHistoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    getWatchHistory()
      .then((res) => setData(res.data as WatchHistoryItem[]))
      .finally(() => setLoading(false));
  }, []);

  return { data, loading };
};
