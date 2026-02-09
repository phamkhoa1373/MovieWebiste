import React, { useState, useEffect } from "react";
import axios, { AxiosError } from "axios";
import { Modal } from "./Modal";
import type { Director } from "../../types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
  director: Director;
  form: {
    name: string;
    bio: string;
    photo_url: string;
  };
  setForm: React.Dispatch<
    React.SetStateAction<{
      name: string;
      bio: string;
      photo_url: string;
    }>
  >;
}

interface ValidationErrorDetail {
  loc: string[];
  msg: string;
  type?: string;
}

export const EditDirectorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onUpdated,
  director,
  form,
  setForm,
}) => {
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(form.photo_url);
  const [loading, setLoading] = useState(false);

  // Update preview ảnh khi đổi file
  useEffect(() => {
    if (photoFile) {
      const url = URL.createObjectURL(photoFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(form.photo_url);
    }
  }, [photoFile, form.photo_url]);

  // Upload photo lên backend
  const uploadPhoto = async () => {
    if (!photoFile) return alert("Vui lòng chọn file trước!");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", photoFile);

      const response = await axios.post<{ url: string }>(
        "http://localhost:8000/upload-director-photo",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setForm((prev) => ({ ...prev, photo_url: response.data.url }));
      alert("Upload ảnh thành công!");
      setPhotoFile(null);
    } catch (error) {
      const err = error as AxiosError<{ detail?: string }>;
      console.error("Upload error:", err.response?.data?.detail || err.message);
      alert("Upload ảnh thất bại.");
    } finally {
      setLoading(false);
    }
  };

  // Update director
  const updateDirector = async () => {
    if (!form.name.trim() || !form.bio.trim() || !form.photo_url.trim()) {
      return alert("Vui lòng điền đầy đủ thông tin và upload ảnh!");
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("bio", form.bio);
      formData.append("photo_url", form.photo_url);

      await axios.put(
        `http://localhost:8000/directors/${director.id}`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      alert("Cập nhật director thành công!");
      onUpdated();
      onClose();
    } catch (error) {
      const err = error as AxiosError<{
        detail?: ValidationErrorDetail[] | string;
      }>;
      console.error("Update error:", err.response?.data?.detail || err.message);

      if (Array.isArray(err.response?.data?.detail)) {
        const messages = err.response.data.detail
          .map((d) => `${d.loc.join(" > ")}: ${d.msg}`)
          .join("\n");
        alert("Lỗi validate:\n" + messages);
      } else {
        alert(
          "Cập nhật thất bại: " + (err.response?.data?.detail || err.message)
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Director">
      <div className="text-black">
        <label className="block mb-2 font-medium">Tên director</label>
        <input
          className="w-full p-2 border rounded mb-4"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
        />

        <label className="block mb-2 font-medium">Tiểu sử</label>
        <textarea
          className="w-full p-2 border rounded mb-4"
          value={form.bio}
          onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
        />

        <label className="block mb-2 font-medium">Ảnh</label>
        <div className="mb-4 flex items-center gap-4">
          {previewUrl && (
            <img
              src={previewUrl}
              alt="photo preview"
              className="w-20 h-20 object-cover rounded"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
          />
          {photoFile && (
            <button
              onClick={uploadPhoto}
              disabled={loading}
              className="px-3 py-2 bg-green-600 text-white rounded"
            >
              {loading ? "Uploading..." : "Upload Photo"}
            </button>
          )}
        </div>

        <button
          onClick={updateDirector}
          disabled={loading}
          className="px-3 py-2 bg-blue-600 text-white rounded"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </Modal>
  );
};
