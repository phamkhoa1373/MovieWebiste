import { useEffect, useState } from "react";
import axios from "axios";
import { debounce } from "lodash";
import { AddActorModal } from "../../components/admin/AddActorModal";
import { EditActorModal } from "../../components/admin/EditActorModal";
import { ActorDetailModal } from "../../components/admin/ActorDetailModal";
import type { Actor } from "../../types";

const PAGE_SIZE = 20; // mỗi trang 20 actor

export default function ActorPage() {
  const [actors, setActors] = useState<Actor[]>([]);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Selected for edit
  const [editActor, setEditActor] = useState<Actor | null>(null);
  const [detailActor, setDetailActor] = useState<Actor | null>(null);
  const [showDetail, setShowDetail] = useState(false);

  const [editForm, setEditForm] = useState({
    name: "",
    bio: "",
    avatar_url: "",
  });

  // Fetch actors với pagination và search
  const fetchActors = async (page = 1, query = "") => {
    try {
      const res = await axios.get<{ data: Actor[]; total: number }>(
        "http://localhost:8000/actors",
        {
          params: {
            search: query || undefined,
            page,
            page_size: PAGE_SIZE,
          },
        }
      );
      setActors(res.data.data || []);
      setTotalPages(Math.ceil((res.data.total || 0) / PAGE_SIZE));
    } catch (err) {
      console.error(err);
      setActors([]);
      setTotalPages(1);
    }
  };

  // Debounce search
  useEffect(() => {
    const debouncedFetch = debounce(() => {
      setCurrentPage(1); // reset page khi search
      fetchActors(1, search);
    }, 500);

    debouncedFetch();
    return () => debouncedFetch.cancel();
  }, [search]);

  // Fetch khi đổi page
  useEffect(() => {
    const fetchData = async () => {
      await fetchActors(currentPage, search);
    };
    fetchData();
  }, [currentPage]);

  // Delete actor
  const deleteActor = async (id: number) => {
    if (!confirm("Are you sure you want to delete this actor?")) return;
    try {
      await axios.delete(`http://localhost:8000/actors/${id}`);
      fetchActors(currentPage, search);
      alert("Deleting successfull!");
    } catch {
      alert("Delete failed!");
    }
  };

  return (
    <div className="flex min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Actors Management
          </h1>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          {/* Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <input
              type="text"
              placeholder="Searching actor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-black text-black border px-3 py-2 rounded w-64 shrink-0"
            />
            <button
              onClick={() => setIsAddOpen(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium shrink-0"
            >
              + Add Actor
            </button>
          </div>

          {/* Actor grid */}
          {actors.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              No actors found, or no results found!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {actors.map((actor) => (
                <div
                  key={actor.id}
                  className="bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-lg transition overflow-hidden"
                >
                  <img
                    src={actor.avatar_url}
                    alt={actor.name}
                    className="w-full h-44 object-cover cursor-pointer"
                    onClick={() => {
                      setDetailActor(actor);
                      setShowDetail(true);
                    }}
                  />
                  <div className="p-4 flex flex-col">
                    <h2 className="text-lg font-semibold text-gray-800">
                      {actor.name}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-3">
                      {actor.bio}
                    </p>
                    <div className="flex gap-2 mt-3">
                      <button
                        className="flex-1 px-3 py-1 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        onClick={() => {
                          setDetailActor(actor);
                          setShowDetail(true);
                        }}
                      >
                        See
                      </button>
                      <button
                        className="flex-1 px-3 py-1 bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        onClick={() => {
                          setEditActor(actor);
                          setEditForm({
                            name: actor.name,
                            bio: actor.bio,
                            avatar_url: actor.avatar_url,
                          });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        className="flex-1 px-3 py-1 bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        onClick={() => deleteActor(actor.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`px-3 py-1 rounded ${
                  page === currentPage
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                }`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
          </div>
        </div>
      </main>

      {/* Modals */}
      <AddActorModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        onAdded={() => fetchActors(currentPage, search)}
      />
      {editActor && (
        <EditActorModal
          isOpen={!!editActor}
          actor={editActor}
          form={editForm}
          setForm={setEditForm}
          onClose={() => setEditActor(null)}
          onUpdated={() => fetchActors(currentPage, search)}
        />
      )}
      <ActorDetailModal
        actor={detailActor}
        isOpen={showDetail}
        onClose={() => setShowDetail(false)}
      />
    </div>
  );
}
