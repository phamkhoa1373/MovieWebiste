import { useState, useEffect, useRef } from "react";
import type { SearchResult } from "../types";
import { searchMovies, searchPersons } from "../api/searchApi";

type SearchMode = "movie" | "person";

export function useSearch() {
  const [keyword, setKeyword] = useState<string>("");
  const [results, setResults] = useState<SearchResult | null>(null);
  const [openSearch, setOpenSearch] = useState<boolean>(false);
  const [searchMode, setSearchMode] = useState<SearchMode>("movie");
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // If keyword is empty, clear results
    if (keyword.trim().length < 1) {
      setResults(null);
      setOpenSearch(false);
      return;
    }

    // Set debounce timer
    debounceTimerRef.current = setTimeout(() => {
      const fetchSearch = async (): Promise<void> => {
        try {
          if (searchMode === "movie") {
            const movies = await searchMovies(keyword);
            setResults({ movies, actors: [], directors: [] });
          } else {
            const people = await searchPersons(keyword);
            setResults({
              movies: [],
              actors: people.actors,
              directors: people.directors,
            });
          }
          setOpenSearch(true);
        } catch (error) {
          console.error("Search error:", error);
          setResults(null);
        }
      };

      fetchSearch();
    }, 300);

    // Cleanup function
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [keyword, searchMode]);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    setKeyword(value);

    if (value.trim().length < 1) {
      setResults(null);
      setOpenSearch(false);
    }
  };

  const toggleSearchMode = (): void => {
    setSearchMode((prev) => (prev === "movie" ? "person" : "movie"));
    setResults(null);
    setOpenSearch(false);
  };

  return {
    keyword,
    setKeyword,
    results,
    openSearch,
    setOpenSearch,
    searchMode,
    handleSearchChange,
    toggleSearchMode,
  };
}
