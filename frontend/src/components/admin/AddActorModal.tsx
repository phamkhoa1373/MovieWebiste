import React, { useState } from "react";
import axios from "axios";
import { Modal } from "./Modal";

interface AddActorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdded: () => void; // callback reload list
}

export const AddActorModal: React.FC<AddActorModalProps> = ({
  isOpen,
  onClose,
  onAdded,
}) => {
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarUrl, setAvatarUrl] = useState("");

  const uploadMedia = async () => {
    if (!avatarFile) return alert("You haven't selected a file.!");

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
  };

  const uploadActor = async () => {
    if (!name || !bio || !avatarUrl)
      return alert("Fill in all fields and upload an image first!");

    const formData = new FormData();
    formData.append("name", name);
    formData.append("bio", bio);
    formData.append("avatar_url", avatarUrl);

    await axios.post("http://localhost:8000/actors", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });

    onClose();
    onAdded();
    setName("");
    setBio("");
    setAvatarFile(null);
    setAvatarUrl("");
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add new actor">
      <div className="text-black">
        <label className="block mb-2 font-medium">Actor name</label>
        <input
          className="w-full p-2 border rounded mb-4"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label className="block mb-2 font-medium">Biography</label>
        <textarea
          className="w-full p-2 border rounded mb-4"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
        />

        <label className="block mb-2 font-medium">Avatar</label>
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
          onClick={uploadActor}
          className="px-3 py-2 bg-blue-600 text-white rounded"
        >
          Upload
        </button>
      </div>
    </Modal>
  );
};
