import React, { useState, useEffect } from "react";
import axios from "axios";
import { MovieCard } from "../../components/admin/MovieCard";
import AddMovieModal from "../../components/admin/AddMovieModal";
import EditMovieModal from "../../components/admin/EditMovieModal";
import { MovieDetailModal } from "../../components/admin/MovieDetailModal";
import type { MovieData } from "../../types";
import { useGenres } from "../../hooks/useGenres";
import { useMemo, useCallback } from "react";

const Dashboard: React.FC = () => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  const [selectedMovie, setSelectedMovie] = useState<MovieData | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [movieToEdit, setMovieToEdit] = useState<MovieData | null>(null);

  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  const [moviesByPage, setMoviesByPage] = useState<Record<number, MovieData[]>>(
    {}
  );
  const [search, setSearch] = useState("");
  const [movieType, setMovieType] = useState("");
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const genres = useGenres();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const [sort, setSort] = useState<string>("");

  const dropdownRef = React.useRef<HTMLDivElement>(null);
  const [searchInput, setSearchInput] = useState("");

  const stableGenresParam = useMemo(() => {
    return selectedGenres.length > 0
      ? [...selectedGenres].sort((a, b) => a - b).join(",")
      : undefined;
  }, [selectedGenres]);

  const movies = moviesByPage[page] || [];

  // FIX: Dùng useCallback để stable function
  const fetchMovies = useCallback(
    async (pageNumber: number, force = false) => {
      if (!force && moviesByPage[pageNumber]) return;

      try {
        setLoading(true);

        const res = await axios.get("http://localhost:8000/movies", {
          params: {
            page: pageNumber,
            limit,
            search: search || undefined,
            movie_type: movieType || undefined,
            genres: stableGenresParam,
            sort: sort || undefined,
          },
        });

        setMoviesByPage((prev) => ({
          ...prev,
          [pageNumber]: res.data?.data ?? [],
        }));

        setTotalPages(Math.ceil((res.data?.total ?? 0) / limit));
      } finally {
        setLoading(false);
      }
    },
    [limit, search, movieType, stableGenresParam, sort, moviesByPage]
  );

  // FIX: Effect cho filter changes - reset về page 1
  useEffect(() => {
    setMoviesByPage({});
    setPage(1);
    fetchMovies(1, true);
  }, [search, movieType, stableGenresParam, sort]);

  // FIX: Effect riêng cho page changes - không reset cache
  useEffect(() => {
    if (page !== 1) {
      fetchMovies(page);
    }
  }, [page, fetchMovies]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleAddMovie = () => {
    setMoviesByPage({});
    setPage(1);
    fetchMovies(1, true);
    setIsAddModalOpen(false);
  };

  const handleViewMovie = (movie: MovieData) => {
    if (!movie) return;
    setSelectedMovie(movie);
    setIsDetailModalOpen(true);
  };

  const handleDeleteMovie = async (id: number) => {
    if (!confirm("Are you sure you want to delete this movie?")) return;

    try {
      await axios.delete(`http://localhost:8000/movies/delete/${id}`);

      setMoviesByPage((prev) => ({
        ...prev,
        [page]: prev[page]?.filter((m) => m.id !== id) ?? [],
      }));

      alert("Movie deleted successfully!");
    } catch {
      alert("Failed to delete movie!");
    }
  };

  const handleEditMovie = (movie: MovieData) => {
    if (!movie) return;
    setMovieToEdit(movie);
    setIsEditModalOpen(true);
  };

  const handleUpdateMovie = (updatedMovie: MovieData) => {
    if (!updatedMovie || !updatedMovie.id) {
      console.error("Invalid updated movie data:", updatedMovie);
      return;
    }

    setMoviesByPage((prev) => ({
      ...prev,
      [page]:
        prev[page]?.map((m) => (m.id === updatedMovie.id ? updatedMovie : m)) ??
        [],
    }));

    setIsEditModalOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <main className="flex-1 p-8">
        <div className="mb-8"></div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Movie list</h2>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
            >
              + Add movie
            </button>
          </div>

          <div className="flex flex-wrap gap-4 mb-6">
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search movie..."
              className="border border-black text-black placeholder-gray-500 px-3 py-2 rounded w-64 focus:outline-none focus:ring-1 focus:ring-black"
            />

            <select
              value={movieType}
              onChange={(e) => setMovieType(e.target.value)}
              className="border border-black text-black px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-black"
            >
              <option value="">All types</option>
              <option value="single">Single</option>
              <option value="series">Series</option>
            </select>

            <div className="relative w-64" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((o) => !o)}
                className="w-full border border-black px-3 py-2 rounded text-left flex justify-between items-center focus:outline-none focus:ring-1 focus:ring-black text-black"
              >
                {selectedGenres.length === 0
                  ? "Select genres"
                  : `${selectedGenres.length} genres selected`}
                <span className="ml-2">&#9662;</span>
              </button>

              {dropdownOpen && (
                <div className="absolute z-10 w-full mt-1 max-h-60 overflow-auto bg-white border border-gray-300 rounded shadow-lg">
                  {genres.map((g) => (
                    <label
                      key={g.id}
                      className="flex items-center px-3 py-2 cursor-pointer hover:bg-gray-100 text-black"
                    >
                      <input
                        type="checkbox"
                        checked={selectedGenres.includes(g.id)}
                        onChange={() => {
                          if (selectedGenres.includes(g.id)) {
                            setSelectedGenres(
                              selectedGenres.filter((id) => id !== g.id)
                            );
                          } else {
                            setSelectedGenres([...selectedGenres, g.id]);
                          }
                        }}
                        className="mr-2 text-black"
                      />
                      {g.name}
                    </label>
                  ))}
                </div>
              )}
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border text-black border-black px-3 py-2 rounded focus:outline-none focus:ring-1 focus:ring-black"
            >
              <option value="">Default</option>
              <option value="year_asc">Year ascending</option>
              <option value="year_desc">Year descending</option>
              <option value="views_asc">Views increase</option>
              <option value="views_desc">Views decrease</option>
            </select>
          </div>

          {loading && movies.length === 0 && (
            <p className="text-center text-gray-500 py-6">Loading data...</p>
          )}

          {movies.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No movies listed yet. Please add new movies!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {movies.map(
                (movie) =>
                  movie && (
                    <MovieCard
                      key={movie.id}
                      movie={movie}
                      onView={() => handleViewMovie(movie)}
                      onDelete={() => handleDeleteMovie(movie.id)}
                      onEdit={() => handleEditMovie(movie)}
                    />
                  )
              )}
            </div>
          )}
        </div>
        {totalPages > 1 && (
          <div className="flex justify-center mt-8 gap-2">
            <button
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="px-3 py-1 rounded bg-gray-200 disabled:opacity-50"
            >
              ‹
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .slice(Math.max(0, page - 3), page + 2)
              .map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`px-3 py-1 rounded ${
                    p === page
                      ? "bg-blue-500 text-white"
                      : "bg-gray-200 hover:bg-gray-300"
                  }`}
                >
                  {p}
                </button>
              ))}

            <button
              disabled={page === totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 rounded bg-gray-200 disabled:opacity-50"
            >
              ›
            </button>
          </div>
        )}
      </main>

      {/* Add Movie */}
      <AddMovieModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddMovie}
      />

      {/* View Movie */}
      <MovieDetailModal
        movie={selectedMovie}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
      />

      {/* Edit Movie */}
      <EditMovieModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        movie={movieToEdit}
        onUpdated={handleUpdateMovie}
      />
    </div>
  );
};

export default Dashboard;
