import React from "react";
import { Modal } from "./Modal";
import type { Actor } from "../../types";

interface ActorDetailModalProps {
  actor: Actor | null;
  isOpen: boolean;
  onClose: () => void;
}

export const ActorDetailModal: React.FC<ActorDetailModalProps> = ({
  actor,
  isOpen,
  onClose,
}) => {
  if (!actor) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Actor Details">
      <div className="text-black">
        <div className="mb-4 flex items-center gap-4">
          <img
            src={actor.avatar_url}
            alt={actor.name}
            className="w-24 h-24 rounded object-cover"
          />
          <div>
            <h2 className="text-xl font-semibold">{actor.name}</h2>
          </div>
        </div>

        <div className="mb-4">
          <h3 className="font-medium mb-1">Biography:</h3>
          <p className="whitespace-pre-wrap leading-relaxed">{actor.bio}</p>
        </div>
      </div>
    </Modal>
  );
};
