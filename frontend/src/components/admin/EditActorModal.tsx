import React, { useState, useEffect } from "react";
import axios, { AxiosError } from "axios";
import { Modal } from "./Modal";
import type { Actor } from "../../types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
  actor: Actor;
  form: {
    name: string;
    bio: string;
    avatar_url: string;
  };
  setForm: React.Dispatch<
    React.SetStateAction<{
      name: string;
      bio: string;
      avatar_url: string;
    }>
  >;
}

// Kiểu chi tiết lỗi validate từ FastAPI
interface ValidationErrorDetail {
  loc: string[];
  msg: string;
  type?: string;
}

export const EditActorModal: React.FC<Props> = ({
  isOpen,
  onClose,
  onUpdated,
  actor,
  form,
  setForm,
}) => {
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(form.avatar_url);
  const [loading, setLoading] = useState(false);

  // Update preview khi avatarFile thay đổi
  useEffect(() => {
    if (avatarFile) {
      const url = URL.createObjectURL(avatarFile);
      setPreviewUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setPreviewUrl(form.avatar_url);
    }
  }, [avatarFile, form.avatar_url]);

  // Upload avatar lên backend
  const uploadAvatar = async () => {
    if (!avatarFile) return alert("Please select the file first.!");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", avatarFile);

      const response = await axios.post<{ url: string }>(
        "http://localhost:8000/upload-avatar",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setForm((prev) => ({ ...prev, avatar_url: response.data.url }));
      alert("Upload avatar successfully!");
      setAvatarFile(null);
    } catch (error) {
      const err = error as AxiosError<{ detail?: string }>;
      console.error("Upload error:", err.response?.data?.detail || err.message);
      alert("Upload avatar failed.");
    } finally {
      setLoading(false);
    }
  };

  // Update actor
  const updateActor = async () => {
    if (!form.name.trim() || !form.bio.trim() || !form.avatar_url.trim()) {
      return alert("Please fill in all fields and upload an avatar!");
    }

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("bio", form.bio);
      formData.append("avatar_url", form.avatar_url);

      await axios.put(`http://localhost:8000/actors/${actor.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Update actor successfully!");
      onUpdated();
      onClose();
    } catch (error) {
      // Kiểu chi tiết lỗi validate
      const err = error as AxiosError<{
        detail?: ValidationErrorDetail[] | string;
      }>;
      console.error("Update error:", err.response?.data?.detail || err.message);

      if (Array.isArray(err.response?.data?.detail)) {
        const messages = err.response.data.detail
          .map((d) => `${d.loc.join(" > ")}: ${d.msg}`)
          .join("\n");
        alert("Validation error:\n" + messages);
      } else {
        alert("Update failed: " + (err.response?.data?.detail || err.message));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Actor">
      <div className="text-black">
        <label className="block mb-2 font-medium">Actor name</label>
        <input
          className="w-full p-2 border rounded mb-4"
          value={form.name}
          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
        />

        <label className="block mb-2 font-medium">Biography</label>
        <textarea
          className="w-full p-2 border rounded mb-4"
          value={form.bio}
          onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
        />

        <label className="block mb-2 font-medium">Avatar</label>
        <div className="mb-4 flex items-center gap-4">
          {previewUrl && (
            <img
              src={previewUrl}
              alt="avatar preview"
              className="w-20 h-20 object-cover rounded"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
          />
          {avatarFile && (
            <button
              onClick={uploadAvatar}
              disabled={loading}
              className="px-3 py-2 bg-green-600 text-white rounded"
            >
              {loading ? "Uploading..." : "Upload Avatar"}
            </button>
          )}
        </div>

        <button
          onClick={updateActor}
          disabled={loading}
          className="px-3 py-2 bg-blue-600 text-white rounded"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </Modal>
  );
};
