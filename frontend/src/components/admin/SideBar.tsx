import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../../api/supabase";
import { useAuthContext } from "../../context/AuthContext";

export const SideBar: React.FC = () => {
  const navigate = useNavigate();
  const { user, username, avatar_url } = useAuthContext();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const displayUsername = username || user?.email?.split("@")[0] || "Admin";
  const displayAvatarUrl = avatar_url;
  const email = user?.email || "admin@movieai.com";
  const initial = displayUsername.charAt(0).toUpperCase();
  return (
    <aside className="w-48 bg-linear-to-b from-gray-900 to-gray-800 text-white h-screen fixed left-0 top-0 shadow-xl flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-700">
        <h2 className="text-2xl font-bold bg-linear-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
          Admin Panel
        </h2>
      </div>

      {/* Navigation */}
      <nav className="p-4 flex-1">
        <ul className="space-y-2">
          {/* Dashboard */}
          <li>
            <Link
              to="/admin/movie"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors duration-200 group"
            >
              <svg
                className="w-5 h-5 text-gray-400 group-hover:text-green-400 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
                />
              </svg>
              <span className="font-medium group-hover:text-green-400 transition-colors">
                Movies
              </span>
            </Link>
          </li>

          {/* Actors */}
          <li>
            <Link
              to="/admin/actors"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors duration-200 group"
            >
              <svg
                className="w-5 h-5 text-gray-400 group-hover:text-yellow-400 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5.121 17.804A4 4 0 018 17h8a4 4 0 012.879 1.804M15 11a3 3 0 10-6 0 3 3 0 006 0z"
                />
              </svg>
              <span className="font-medium group-hover:text-yellow-400 transition-colors">
                Actors
              </span>
            </Link>
          </li>

          {/* Directors */}
          <li>
            <Link
              to="/admin/directors"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-700 transition-colors duration-200 group"
            >
              <svg
                className="w-5 h-5 text-gray-400 group-hover:text-pink-400 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 6v6l4 2M5 20h14M5 4h14M7 8h.01M17 8h.01"
                />
              </svg>
              <span className="font-medium group-hover:text-pink-400 transition-colors">
                Directors
              </span>
            </Link>
          </li>
          {/* Genres */}
          <li>
            <Link
              to="/admin/genres"
              className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-700 transition group"
            >
              <svg
                className="w-5 h-5 text-gray-400 group-hover:text-indigo-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h7"
                />
              </svg>
              <span className="group-hover:text-indigo-400">Genres</span>
            </Link>
          </li>
        </ul>
      </nav>

      {/* Footer user info */}
      <div className="p-4 border-t border-gray-700">
        <div className="flex items-center gap-3 px-4 py-3">
          {displayAvatarUrl ? (
            <img
              src={displayAvatarUrl}
              alt="Avatar"
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 bg-linear-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center">
              <span className="text-white font-bold">{initial}</span>
            </div>
          )}
          <div>
            <p className="text-sm font-medium">{displayUsername}</p>
            <p className="text-xs text-gray-400">{email}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full mt-3 px-4 py-2 bg-red-600 hover:bg-red-700 rounded-lg transition-colors duration-200 font-medium"
        >
          Logout
        </button>
      </div>
    </aside>
  );
};
