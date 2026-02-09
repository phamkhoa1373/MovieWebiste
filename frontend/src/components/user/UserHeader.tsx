import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { useAuth } from "../../hooks/useAuth";
import { supabase } from "../../api/supabase";
import { useGenres } from "../../hooks/useGenres";
import { useUserProfile } from "../../hooks/useUserProfile";
import { useSearch } from "../../hooks/useSearch";

export function UserHeader() {
  const DEFAULT_AVATAR = "https://movieweb137.b-cdn.net/default-avatar.jpg";
  const DEFAULT_POSTER =
    "https://via.placeholder.com/150x225/1a1a1a/ffffff?text=No+Poster";

  const { user, loading } = useAuth();
  const navigate = useNavigate();

  const [openUserMenu, setOpenUserMenu] = useState(false);
  const [openGenre, setOpenGenre] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const genreDropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchDropdownRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  const genres = useGenres();
  const [profile, setProfile] = useUserProfile(user);
  const {
    keyword,
    results,
    openSearch,
    setOpenSearch,
    searchMode,
    handleSearchChange,
    toggleSearchMode,
  } = useSearch();

  // ===== CLICK OUTSIDE TO CLOSE DROPDOWNS =====
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        genreDropdownRef.current &&
        !genreDropdownRef.current.contains(event.target as Node)
      ) {
        setOpenGenre(false);
      }
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(event.target as Node)
      ) {
        setOpenUserMenu(false);
      }
      if (
        searchDropdownRef.current &&
        !searchDropdownRef.current.contains(event.target as Node)
      ) {
        setOpenSearch(false);
      }
      if (
        mobileMenuRef.current &&
        !mobileMenuRef.current.contains(event.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [setOpenSearch]);

  const handleLogout = async (): Promise<void> => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !e.target.files?.[0]) return;

    const file = e.target.files[0];
    const fileExt = file.name.split(".").pop();
    const fileName = `${user.id}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(fileName, file, { upsert: true });

    if (uploadError) {
      console.error(uploadError);
      return;
    }

    const { data } = supabase.storage.from("avatars").getPublicUrl(fileName);

    await supabase
      .from("users")
      .update({ avatar_url: data.publicUrl })
      .eq("id", user.id);

    setProfile((prev) =>
      prev ? { ...prev, avatar_url: data.publicUrl } : prev
    );

    setOpenUserMenu(false);
  };

  if (loading) return null;

  return (
    <header className="bg-zinc-900 px-4 sm:px-6 md:px-8 py-3 md:py-4 flex flex-wrap items-center gap-4 md:gap-8 relative z-50">
      {/* Logo */}
      <Link to="/" className="text-red-600 text-xl sm:text-2xl font-bold">
        MOVIE
      </Link>

      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        className="md:hidden ml-auto text-white p-2"
        aria-label="Toggle menu"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {mobileMenuOpen ? (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          ) : (
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          )}
        </svg>
      </button>

      {/* Menu - Desktop */}
      <nav className="hidden md:flex gap-6 text-sm relative">
        <Link to="/movies/single" className="hover:text-red-500">
          Single
        </Link>
        <Link to="/movies/series" className="hover:text-red-500">
          Series
        </Link>

        {/* Genre dropdown */}
        <div
          ref={genreDropdownRef}
          className="relative"
          onMouseEnter={() => setOpenGenre(true)}
          onMouseLeave={() => setOpenGenre(false)}
        >
          <button className="hover:text-red-500">Genre</button>
          {openGenre && (
            <div className="absolute top-full left-0 pt-2 bg-transparent z-50">
              <div className="bg-zinc-800 rounded-lg p-4 z-50">
                <div className="grid grid-cols-3 gap-3 min-w-[360px]">
                  {genres.map((g) => (
                    <Link
                      key={g.id}
                      to={`/genres/${g.name.toLowerCase()}`}
                      className="hover:text-red-500"
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <nav
          ref={mobileMenuRef}
          className="w-full md:hidden flex flex-col gap-4 pt-4 border-t border-zinc-700"
        >
          <Link
            to="/movies/single"
            className="hover:text-red-500 text-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            Single
          </Link>
          <Link
            to="/movies/series"
            className="hover:text-red-500 text-sm"
            onClick={() => setMobileMenuOpen(false)}
          >
            Series
          </Link>
          <div
            ref={genreDropdownRef}
            className="relative"
            onMouseEnter={() => setOpenGenre(true)}
            onMouseLeave={() => setOpenGenre(false)}
          >
            <button className="hover:text-red-500 text-sm">Genre</button>
            {openGenre && (
              <div className="mt-2 bg-zinc-800 rounded-lg p-4 z-50">
                <div className="grid grid-cols-2 gap-3">
                  {genres.map((g) => (
                    <Link
                      key={g.id}
                      to={`/genres/${g.name.toLowerCase()}`}
                      className="hover:text-red-500 text-sm"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setOpenGenre(false);
                      }}
                    >
                      {g.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>
      )}

      {/* Search */}
      <div
        ref={searchDropdownRef}
        className="w-full md:w-auto md:ml-auto relative flex items-center gap-2 order-last md:order-0"
      >
        {/* Toggle */}
        <button
          onClick={toggleSearchMode}
          className="px-2 sm:px-3 py-2 bg-zinc-800 rounded-lg text-xs hover:bg-zinc-700 shrink-0"
          title={
            searchMode === "movie"
              ? "Searching for movies"
              : "Searching for actors, directors"
          }
        >
          <span className="hidden sm:inline">
            {searchMode === "movie" ? " Movie" : "Person"}
          </span>
          <span className="sm:hidden">
            {searchMode === "movie" ? "Movie" : "Person"}
          </span>
        </button>

        {/* Input */}
        <input
          value={keyword}
          onChange={handleSearchChange}
          placeholder={
            searchMode === "movie"
              ? "Search movies..."
              : "Search actors, directors..."
          }
          className="bg-zinc-800 px-3 sm:px-4 py-2 rounded-lg text-sm outline-none w-full md:w-64"
        />

        {/* Result */}
        {openSearch && results && (
          <div className="absolute top-full left-0 w-full md:w-96 bg-zinc-800 rounded-lg mt-2 p-2 z-50 max-h-96 overflow-y-auto">
            {searchMode === "movie" && (
              <div className="space-y-1">
                {results.movies.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-zinc-400">
                    No movies found
                  </div>
                ) : (
                  results.movies.map((m) => (
                    <Link
                      key={m.id}
                      to={`/movie/${m.id}`}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-700 transition-colors"
                      onClick={() => setOpenSearch(false)}
                    >
                      <img
                        src={m.poster_url || DEFAULT_POSTER}
                        alt={m.title}
                        className="w-16 h-24 object-cover rounded shrink-0"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = DEFAULT_POSTER;
                        }}
                      />
                      <span className="text-sm text-white hover:text-red-500">
                        {m.title}
                      </span>
                    </Link>
                  ))
                )}
              </div>
            )}

            {searchMode === "person" && (
              <div className="space-y-1">
                {results.actors.length === 0 &&
                results.directors.length === 0 ? (
                  <div className="px-3 py-2 text-sm text-zinc-400">
                    No persons found
                  </div>
                ) : (
                  <>
                    {results.actors.map((a) => (
                      <Link
                        key={a.id}
                        to={`/person/actor/${a.id}`}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-700 transition-colors"
                        onClick={() => setOpenSearch(false)}
                      >
                        <img
                          src={a.avatar_url || DEFAULT_AVATAR}
                          alt={a.name}
                          className="w-20 h-20 rounded-full object-cover shrink-0"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = DEFAULT_AVATAR;
                          }}
                        />
                        <div className="flex flex-col">
                          <span className="text-sm text-white hover:text-red-500">
                            {a.name}
                          </span>
                          <span className="text-xs text-zinc-400">Actor</span>
                        </div>
                      </Link>
                    ))}
                    {results.directors.map((d) => (
                      <Link
                        key={d.id}
                        to={`/person/director/${d.id}`}
                        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-zinc-700 transition-colors"
                        onClick={() => setOpenSearch(false)}
                      >
                        <img
                          src={d.avatar_url || DEFAULT_AVATAR}
                          alt={d.name}
                          className="w-10 h-10 rounded-full object-cover shrink-0"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = DEFAULT_AVATAR;
                          }}
                        />
                        <div className="flex flex-col">
                          <span className="text-sm text-white hover:text-red-500">
                            {d.name}
                          </span>
                          <span className="text-xs text-zinc-400">
                            Director
                          </span>
                        </div>
                      </Link>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Auth */}
      {!user ? (
        <div className="flex items-center gap-2 md:gap-4 ml-auto md:ml-0">
          <Link to="/login" className="text-sm md:text-base hover:text-red-500">
            Log in
          </Link>
          <Link
            to="/register"
            className="bg-red-600 px-3 md:px-4 py-1.5 md:py-2 rounded text-sm md:text-base"
          >
            Register
          </Link>
        </div>
      ) : (
        <div className="relative ml-auto md:ml-0">
          {/* Avatar button */}
          <button
            onClick={() => setOpenUserMenu((prev) => !prev)}
            className="flex items-center gap-2 focus:outline-none"
          >
            <img
              src={profile?.avatar_url || DEFAULT_AVATAR}
              alt="avatar"
              className="w-8 h-8 md:w-9 md:h-9 rounded-full object-cover border border-zinc-700"
            />
            <span className="hidden sm:inline text-sm text-zinc-300">
              {profile?.username || user.email}
            </span>
          </button>

          {/* Dropdown */}
          {openUserMenu && (
            <div
              ref={userMenuRef}
              className="absolute right-0 mt-3 w-48 sm:w-56 bg-zinc-800 rounded-lg shadow-lg z-50 overflow-hidden"
            >
              {/* Update avatar */}
              <label className="block px-4 py-3 text-sm hover:bg-zinc-700 cursor-pointer">
                Update avatar
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </label>

              {/* Favorites */}
              <Link
                to="/favorites"
                className="block px-4 py-3 text-sm hover:bg-zinc-700"
                onClick={() => setOpenUserMenu(false)}
              >
                Favourite movies
              </Link>

              <Link
                to="/watch-history"
                className="block px-4 py-3 text-sm hover:bg-zinc-700"
              >
                Watch history
              </Link>

              <div className="border-t border-zinc-700" />

              {/* Logout */}
              <button
                onClick={handleLogout}
                className="w-full text-left px-4 py-3 text-sm text-red-500 hover:bg-zinc-700"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
