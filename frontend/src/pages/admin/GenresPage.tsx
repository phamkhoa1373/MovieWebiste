import { useEffect, useState } from "react";
import {
  adminGetGenres,
  adminCreateGenre,
  adminUpdateGenre,
  adminDeleteGenre,
} from "../../api/genreApi";
import type { Genre } from "../../types";
import { Modal } from "../../components/admin/Modal";

export default function GenresPage() {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGenre, setEditingGenre] = useState<Genre | null>(null);
  const [name, setName] = useState("");

  const fetchGenres = async () => {
    try {
      const data = await adminGetGenres();
      setGenres(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGenres();
  }, []);

  // ---------- MODAL ACTIONS ----------
  const openCreateModal = () => {
    setEditingGenre(null);
    setName("");
    setIsModalOpen(true);
  };

  const openEditModal = (genre: Genre) => {
    setEditingGenre(genre);
    setName(genre.name); // 👈 fill tên cũ
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingGenre(null);
    setName("");
  };

  const handleSubmit = async () => {
    if (!name.trim()) return;

    if (editingGenre) {
      await adminUpdateGenre(editingGenre.id, name);
    } else {
      await adminCreateGenre(name);
    }

    closeModal();
    fetchGenres();
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this genre?")) return;
    await adminDeleteGenre(id);
    fetchGenres();
  };

  if (loading) {
    return <div className="p-6 text-gray-700">Loading...</div>;
  }

  return (
    <div className="p-8 bg-white min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            Genres Management
          </h1>

          <button
            onClick={openCreateModal}
            className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
          >
            + Add Genre
          </button>
        </div>

        {/* List */}
        {genres.length === 0 ? (
          <p className="text-gray-500">No genres yet.</p>
        ) : (
          <ul className="space-y-3">
            {genres.map((g) => (
              <li
                key={g.id}
                className="flex justify-between items-center bg-white border rounded-lg px-5 py-3 shadow-sm hover:shadow-md transition"
              >
                <span className="text-gray-800 font-medium">{g.name}</span>

                <div className="flex gap-4">
                  <button
                    onClick={() => openEditModal(g)}
                    className="text-yellow-600 hover:text-yellow-700 font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(g.id)}
                    className="text-red-600 hover:text-red-700 font-medium"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ===== MODAL ===== */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingGenre ? "Update genre" : "Add new genre"}
      >
        <div className="space-y-4">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Genre name"
            className="w-full px-4 py-2 border border-black text-black rounded-md outline-none focus:ring-2 focus:ring-black focus:border-black"
          />
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={closeModal}
              className="px-4 py-2 rounded-md border text-gray-600 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="px-5 py-2 rounded-md bg-blue-600 hover:bg-blue-700 text-white font-semibold"
            >
              {editingGenre ? "Update" : "Add"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
