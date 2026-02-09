import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import type { PaginationResponse } from "../types";

type Params = Record<string, string | number | undefined>;

export const useAdminList = <T>(endpoint: string, params: Params) => {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  // ✅ memo params để dependency ổn định
  const memoParams = useMemo(() => params, [params]);

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setLoading(true);

      try {
        const res = await axios.get<PaginationResponse<T>>(endpoint, {
          params: {
            page,
            limit: 20,
            ...memoParams,
          },
        });

        if (!cancelled) {
          setData(res.data.data);
          setTotalPages(res.data.total_pages);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [endpoint, page, memoParams]);

  return {
    data,
    loading,
    page,
    totalPages,
    setPage,
  };
};
