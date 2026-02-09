import axios from "axios";
import { supabase } from "./supabase";
import type { Genre } from "../types";

const API_URL = "http://localhost:8000";

/* ===== Helper: lấy Authorization header ===== */
const getAuthHeaders = async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("No access token");
  }

  return {
    Authorization: `Bearer ${session.access_token}`,
  };
};

/* ===== USER ===== */
export const getGenres = async (): Promise<Genre[]> => {
  const res = await axios.get<Genre[]>(`${API_URL}/genres`);
  return res.data;
};

/* ===== ADMIN ===== */
export const adminGetGenres = async (): Promise<Genre[]> => {
  const headers = await getAuthHeaders();
  const res = await axios.get<Genre[]>(`${API_URL}/admin/genres`, { headers });
  return res.data;
};

export const adminCreateGenre = async (name: string): Promise<Genre> => {
  const headers = await getAuthHeaders();
  const res = await axios.post<Genre>(
    `${API_URL}/admin/genres`,
    { name },
    { headers }
  );
  return res.data;
};

export const adminUpdateGenre = async (
  id: number,
  name: string
): Promise<Genre> => {
  const headers = await getAuthHeaders();
  const res = await axios.put<Genre>(
    `${API_URL}/admin/genres/${id}`,
    { name },
    { headers }
  );
  return res.data;
};

export const adminDeleteGenre = async (id: number): Promise<void> => {
  const headers = await getAuthHeaders();
  await axios.delete(`${API_URL}/admin/genres/${id}`, { headers });
};
