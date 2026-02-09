import type { User } from "@supabase/supabase-js";

export interface UploadedUrls {
  poster_url: string;
  trailer_url: string;
  movie_url: string | null;
}

export interface MovieData {
  id: number;
  title: string;
  year: number;
  description: string;
  genres: string[];
  poster_url: string;
  trailer_url: string;
  movie_url: string;
  country_id: number | null;
  country?: { id: number; name: string } | null;
  actors: Actor[];
  directors: Director[];
  views: number;
  rating: number;
  rating_count: number;
  movie_type: "single" | "series";
}

export interface Genre {
  id: number;
  name: string;
}

export interface Actor {
  id: number;
  name: string;
  bio: string;
  avatar_url: string;
}

export interface Director {
  id: number;
  name: string;
  bio: string;
  avatar_url: string;
}

export interface Country {
  id: number;
  name: string;
}

export interface Episode {
  id: number;
  movie_id: number;
  episode_number: number;
  episode_url: string;
  created_at?: string;
}

export interface CreateEpisodePayload {
  movie_id: number;
  episode_number: number;
  episode_url: string;
}

export type PersonDetailResponse =
  | {
      type: "actor";
      person: Actor;
      movies: MovieShort[];
    }
  | {
      type: "director";
      person: Director;
      movies: MovieShort[];
    };

export interface MovieShort {
  id: number;
  title: string;
  poster_url: string;
  year: number;
  movie_type: "single" | "series";
  views: number;
}

export interface UseAuthResult {
  user: User | null;
  role: "admin" | "user" | null;
  username: string | null;
  avatar_url: string | null;
  loading: boolean;
}

export interface SearchMovie {
  id: number;
  title: string;
  poster_url: string | null;
}

export interface SearchPerson {
  id: number;
  name: string;
  avatar_url?: string | null;
}

export interface SearchResult {
  movies: SearchMovie[];
  actors: SearchPerson[];
  directors: SearchPerson[];
}

export interface UserProfile {
  id: string;
  username: string;
  avatar_url: string | null;
}

export interface CommentItem {
  id: string;
  content: string;
  created_at: string;
  user: UserProfile;
  replies: CommentItem[];
}

export interface MovieRatedEventDetail {
  movieId: number;
  rating: number;
  count: number;
}

export interface WatchHistoryItem {
  movie_id: number;
  watched_at: string;
  movie: MovieData;
}

export type FilterOption<T> = {
  label: string;
  value: T;
};

export type FilterConfig<T> =
  | {
      name: string;
      value: T;
      options: FilterOption<T>[];
      onChange: (value: T) => void;
      multiple?: false;
    }
  | {
      name: string;
      value: T[];
      options: FilterOption<T>[];
      onChange: (value: T[]) => void;
      multiple: true;
    };

export type PaginationResponse<T> = {
  data: T[];
  page: number;
  total: number;
  total_pages: number;
};

export interface RegisterFormValues {
  username: string;
  email: string;
  password: string;
}
