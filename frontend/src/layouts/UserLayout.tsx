import { Outlet } from "react-router-dom";
import { UserHeader } from "../components/user/UserHeader";
import ScrollToTopButton from "../components/user/ScrollToTopButton";

export default function UserLayout() {
  return (
    <div className="bg-zinc-950 min-h-screen text-white">
      <UserHeader />
      <Outlet />
      <ScrollToTopButton />
    </div>
  );
}
