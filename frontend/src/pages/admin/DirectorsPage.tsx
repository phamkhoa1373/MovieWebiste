import { useEffect, useState } from "react";
import axios from "axios";
import { debounce } from "lodash";
import { Modal } from "../../components/admin/Modal";
import { DirectorDetailModal } from "../../components/admin/DirectorDetailModal";
import type { Director } from "../../types";

const PAGE_SIZE = 20;

export default function DirectorPage() {
  const [directors, setDirectors] = useState<Director[]>([]);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [isOpen, setIsOpen] = useState(false);
  const [editingDirector, setEditingDirector] = useState<Director | null>(null);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState("");

  const [detailDirector, setDetailDirector] = useState<Director | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);

  // FETCH DIRECTORS
  const fetchDirectors = async (page = 1, query = "") => {
    try {
      const res = await axios.get<{ data: Director[]; total: number }>(
        "http://localhost:8000/directors",
        { params: { search: query || undefined, page, page_size: PAGE_SIZE } }
      );

      setDirectors(res.data.data || []);
      setTotalPages(Math.ceil((res.data.total || 0) / PAGE_SIZE));
    } catch (err) {
      console.error("Lỗi load directors:", err);
      setDirectors([]);
      setTotalPages(1);
    }
  };

  // Debounce search
  useEffect(() => {
    const debounced = debounce(() => {
      setCurrentPage(1); // reset về trang 1 khi search
      fetchDirectors(1, search);
    }, 500);

    debounced();
    return () => debounced.cancel();
  }, [search]);

  // Fetch khi đổi page
  useEffect(() => {
    const load = async () => {
      await fetchDirectors(currentPage, search);
    };
    load();
  }, [currentPage]);

  // UPLOAD AVATAR
  const uploadMedia = async () => {
    if (!avatarFile) return alert("Chọn ảnh trước!");
    try {
      const formData = new FormData();
      formData.append("file", avatarFile);
      const res = await axios.post(
        "http://localhost:8000/upload-avatar",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      setAvatarUrl(res.data.url);
      alert("Upload ảnh thành công!");
    } catch (err) {
      console.error("Upload media lỗi:", err);
      alert("Upload thất bại!");
    }
  };

  // ADD / UPDATE DIRECTOR
  const saveDirector = async () => {
    if (!name || !bio || !avatarUrl)
      return alert("Điền đầy đủ thông tin và upload ảnh!");
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("bio", bio);
      formData.append("avatar_url", avatarUrl);

      if (editingDirector) {
        await axios.put(
          `http://localhost:8000/directors/${editingDirector.id}`,
          formData,
          {
            headers: { "Content-Type": "multipart/form-data" },
          }
        );
        alert("Cập nhật đạo diễn thành công!");
      } else {
        await axios.post("http://localhost:8000/directors", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        alert("Thêm đạo diễn thành công!");
      }

      setIsOpen(false);
      setEditingDirector(null);
      setName("");
      setBio("");
      setAvatarFile(null);
      setAvatarUrl("");

      fetchDirectors(currentPage, search);
    } catch (err) {
      console.error("Lỗi lưu director:", err);
      alert("Lưu director thất bại!");
    }
  };

  // DELETE DIRECTOR
  const deleteDirector = async (id: number) => {
    if (!confirm("Bạn có chắc muốn xoá đạo diễn này?")) return;
    try {
      await axios.delete(`http://localhost:8000/directors/${id}`);
      fetchDirectors(currentPage, search);
      alert("Xoá thành công!");
    } catch (err) {
      console.error("Lỗi xoá director:", err);
      alert("Xoá thất bại!");
    }
  };

  // OPEN EDIT MODAL
  const openEditModal = (director: Director) => {
    setEditingDirector(director);
    setName(director.name);
    setBio(director.bio);
    setAvatarUrl(director.avatar_url);
    setAvatarFile(null);
    setIsOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-linear-to-br from-gray-50 to-gray-100">
      <main className="flex-1 p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Danh sách đạo diễn
          </h1>
          <p className="text-gray-600">
            Quản lý danh sách đạo diễn trong hệ thống
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          {/* Toolbar: search + add */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <input
              type="text"
              placeholder="Tìm kiếm đạo diễn..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-black text-black border px-3 py-2 rounded w-64 shrink-0"
            />
            <button
              onClick={() => {
                setEditingDirector(null);
                setName("");
                setBio("");
                setAvatarFile(null);
                setAvatarUrl("");
                setIsOpen(true);
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-medium shrink-0"
            >
              + Thêm đạo diễn mới
            </button>
          </div>

          {/* Director grid */}
          {directors.length === 0 ? (
            <p className="text-gray-500 text-center py-8">
              Chưa có đạo diễn nào hoặc không tìm thấy kết quả!
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {directors.map((d) => (
                <div
                  key={d.id}
                  className="bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-lg transition overflow-hidden"
                >
                  <img
                    src={d.avatar_url}
                    alt={d.name}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-4 flex flex-col">
                    <h2 className="text-lg font-semibold text-gray-800">
                      {d.name}
                    </h2>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-3">
                      {d.bio}
                    </p>

                    <div className="mt-3 flex gap-2">
                      <button
                        className="px-3 py-1 bg-linear-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        onClick={() => {
                          setDetailDirector(d);
                          setIsDetailOpen(true);
                        }}
                      >
                        View
                      </button>
                      <button
                        className="px-3 py-1 bg-linear-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        onClick={() => openEditModal(d)}
                      >
                        Edit
                      </button>
                      <button
                        className="px-3 py-1 bg-linear-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white rounded-lg transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                        onClick={() => deleteDirector(d.id)}
                      >
                        Xoá
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-6 gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
              >
                Prev
              </button>
              <span className="px-3 py-1">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>

      {/* MODAL ADD/EDIT */}
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={editingDirector ? "Chỉnh sửa đạo diễn" : "Thêm đạo diễn mới"}
      >
        <div>
          <label className="block mb-2 text-black">Tên đạo diễn</label>
          <input
            className="w-full p-2 bg-gray-200 rounded mb-4 text-black"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <label className="block mb-2 text-black">Mô tả</label>
          <textarea
            className="w-full p-2 bg-gray-200 rounded mb-4 text-black"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
          <label className="block mb-2 text-black">Ảnh đại diện</label>
          <input
            type="file"
            accept="image/*"
            className="mb-4 text-black"
            onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
          />
          <div className="flex gap-3 mb-4">
            <button
              className="px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-white"
              onClick={uploadMedia}
            >
              Upload Media
            </button>
            <button
              className="px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-white"
              onClick={saveDirector}
            >
              {editingDirector ? "Lưu thay đổi" : "Upload Director"}
            </button>
          </div>
        </div>
      </Modal>

      {/* MODAL DETAIL */}
      <DirectorDetailModal
        director={detailDirector}
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
      />
    </div>
  );
}
