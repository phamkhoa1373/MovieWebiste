import React from "react";
import { Modal } from "./Modal";
import type { Director } from "../../types";

interface Props {
  director: Director | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DirectorDetailModal: React.FC<Props> = ({
  director,
  isOpen,
  onClose,
}) => {
  if (!director) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Thông tin đạo diễn">
      <div className="text-black">
        <img
          src={director.avatar_url}
          alt={director.name}
          className="w-32 h-32 object-cover rounded mb-4"
        />
        <h2 className="text-xl font-bold mb-2">{director.name}</h2>
        <p className="text-gray-700 whitespace-pre-line">{director.bio}</p>
      </div>
    </Modal>
  );
};
