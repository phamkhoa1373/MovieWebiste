import { Outlet } from "react-router-dom";
import { SideBar } from "../components/admin/SideBar";

export default function AdminLayout() {
  return (
    <div className="flex min-h-screen bg-zinc-900 text-white">
      <SideBar />
      <main className="flex-1 p-6 ml-48">
        <Outlet />
      </main>
    </div>
  );
}
