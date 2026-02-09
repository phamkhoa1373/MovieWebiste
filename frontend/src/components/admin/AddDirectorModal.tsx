import React, { useState } from "react";
import axios from "axios";
import { Modal } from "./Modal";

interface AddDirectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdded: () => void;
}

export const AddDirectorModal: React.FC<AddDirectorModalProps> = ({
  isOpen,
  onClose,
  onAdded,
}) => {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState("");

  const uploadMedia = async () => {
    if (!avatarFile) return alert("Chọn file trước!");

    const formData = new FormData();
    formData.append("file", avatarFile);

    const res = await axios.post(
      "http://localhost:8000/upload-media",
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );

    setAvatarUrl(res.data.url);
    alert("Upload ảnh thành công!");
  };

  const uploadDirector = async () => {
    if (!name || !bio || !avatarUrl)
      return alert("Hãy nhập đầy đủ và upload ảnh!");

    await axios.post("http://localhost:8000/directors", {
      name,
      bio,
      avatar_url: avatarUrl,
    });

    onClose();
    onAdded();
    setName("");
    setBio("");
    setAvatarFile(null);
    setAvatarUrl("");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Thêm đạo diễn mới">
      <div className="text-black">
        <label className="block mb-2 font-medium">Tên đạo diễn</label>
        <input
          className="w-full p-2 border rounded mb-4"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label className="block mb-2 font-medium">Mô tả</label>
        <textarea
          className="w-full p-2 border rounded mb-4"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />

        <label className="block mb-2 font-medium">Ảnh</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
          className="mb-4"
        />

        <button
          onClick={uploadMedia}
          className="px-3 py-2 bg-green-600 text-white rounded mr-3"
        >
          Upload Media
        </button>

        <button
          onClick={uploadDirector}
          className="px-3 py-2 bg-blue-600 text-white rounded"
        >
          Upload
        </button>
      </div>
    </Modal>
  );
};
