import { Routes, Route } from "react-router-dom";
import HomePage from "./pages/user/HomePage";
import MoviePage from "./pages/admin/MoviePage";
import ActorPage from "./pages/admin/ActorPage";
import DirectorsPage from "./pages/admin/DirectorsPage";
import UserLayout from "./layouts/UserLayout";
import AdminLayout from "./layouts/AdminLayout";
import MovieDetailPage from "./pages/user/MovieDetailPage";
import WatchMoviePage from "./pages/user/WatchMoviePage";
import MovieListPage from "./pages/user/MovieListPage";
import PersonDetailPage from "./pages/user/PersonDetailPage";
import LoginPage from "./pages/user/LoginPage";
import RegisterPage from "./pages/user/RegisterPage";
import FavoriteMoviesPage from "./pages/user/FavoriteMoviesPage";
import UserRoute from "./routes/UserRoute";
import AdminRoute from "./routes/AdminRoute";
import { AuthProvider } from "./context/AuthProvider";
import WatchHistoryPage from "./pages/user/WatchHistoryPage";
import GenresPage from "./pages/admin/GenresPage";

function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<UserLayout />}>
          <Route index element={<HomePage />} />

          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />

          {/* LIST */}
          <Route path="movies/:type" element={<MovieListPage />} />
          <Route path="genres/:genre" element={<MovieListPage />} />

          {/* DETAIL */}
          <Route path="movie/:id" element={<MovieDetailPage />} />
          <Route path="person/:type/:id" element={<PersonDetailPage />} />

          {/* WATCH */}
          <Route path="watch/:id" element={<WatchMoviePage />} />
          <Route path="watch/:id/episode/:ep" element={<WatchMoviePage />} />

          {/* WATCH HISTORY */}
          <Route path="/watch-history" element={<WatchHistoryPage />} />
          {/* FAVORITES (user only) */}
          <Route
            path="favorites"
            element={
              <UserRoute>
                <FavoriteMoviesPage />
              </UserRoute>
            }
          />
        </Route>

        {/* ADMIN */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route path="movie" element={<MoviePage />} />
          <Route path="actors" element={<ActorPage />} />
          <Route path="directors" element={<DirectorsPage />} />
          <Route path="genres" element={<GenresPage />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}

export default App;
