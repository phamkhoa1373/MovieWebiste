import React, { useEffect, useState, useRef } from "react";
import axios, { AxiosError } from "axios";
import { Modal } from "./Modal";
import type { Episode } from "../../types";

interface EpisodeManageModalProps {
  isOpen: boolean;
  onClose: () => void;
  seriesId: number;
}

const EpisodeManageModal: React.FC<EpisodeManageModalProps> = ({
  isOpen,
  onClose,
  seriesId,
}) => {
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [episodeNumber, setEpisodeNumber] = useState<number>(1);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [uploadedEpisodeUrl, setUploadedEpisodeUrl] = useState<string | null>(
    null
  );
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  /* ================= FETCH EPISODES ================= */
  const fetchEpisodes = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`http://localhost:8000/episodes/${seriesId}`);
      setEpisodes(res.data);
    } catch (err) {
      console.error("Fetch episodes error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) fetchEpisodes();
  }, [isOpen]);

  /* ================= UPLOAD VIDEO ONLY ================= */
  const handleUploadVideo = async () => {
    if (!file || episodeNumber <= 0) {
      alert("Vui lòng chọn file và số tập");
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append("file", file);
      formData.append("movie_id", String(seriesId));
      formData.append("episode_number", String(episodeNumber));

      const res = await axios.post(
        "http://localhost:8000/episodes/upload",
        formData
      );

      setUploadedEpisodeUrl(res.data.episode_url);
      alert("Upload video successfully");
    } catch (error) {
      const err = error as AxiosError<{ error?: string }>;
      alert(err.response?.data?.error || "Upload video failed");
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= SAVE EPISODE TO DB ================= */
  const handleSaveEpisode = async () => {
    if (!uploadedEpisodeUrl) {
      alert("Please upload video");
      return;
    }

    try {
      setSubmitting(true);

      await axios.post("http://localhost:8000/episodes", {
        movie_id: seriesId,
        episode_number: episodeNumber,
        episode_url: uploadedEpisodeUrl,
      });

      // reset
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setFile(null);
      setUploadedEpisodeUrl(null);
      setEpisodeNumber((prev) => prev + 1);
      fetchEpisodes();
    } catch (error) {
      const err = error as AxiosError<{ error?: string }>;
      alert(err.response?.data?.error || "Saving the episode failed.");
    } finally {
      setSubmitting(false);
    }
  };

  /* ================= DELETE EPISODE ================= */
  const handleDeleteEpisode = async (id: number) => {
    if (!window.confirm("Delete this episode?")) return;
    try {
      await axios.delete(`http://localhost:8000/episodes/${id}`);
      setEpisodes((prev) => prev.filter((e) => e.id !== id));
    } catch {
      alert("Failed to delete episode");
    }
  };

  return (
    <Modal title="Episode Management" isOpen={isOpen} onClose={onClose}>
      <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-2">
        {/* ===== ADD EPISODE ===== */}
        <div className="border-2 border-gray-200 rounded-lg p-4 space-y-4 bg-gray-50">
          <h3 className="font-semibold text-gray-800">Add new episode</h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="number"
              min={1}
              value={episodeNumber}
              onChange={(e) => setEpisodeNumber(Number(e.target.value))}
              className="text-black border-2 border-gray-200 rounded-lg px-3 py-2"
              placeholder="Episode number"
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="video/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-black border-2 border-gray-200 rounded-lg px-3 py-2 sm:col-span-2"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleUploadVideo}
              disabled={submitting}
              className="py-2 rounded-lg text-white font-semibold bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400"
            >
              Upload video
            </button>

            <button
              onClick={handleSaveEpisode}
              disabled={!uploadedEpisodeUrl || submitting}
              className="py-2 rounded-lg text-white font-semibold bg-green-500 hover:bg-green-600 disabled:bg-gray-400"
            >
              Save episode
            </button>
          </div>
        </div>

        {/* ===== EPISODE LIST ===== */}
        <div className="space-y-3">
          <h3 className="font-semibold text-gray-800">
            Episode list ({episodes.length})
          </h3>

          {loading ? (
            <p className="text-sm text-gray-500">Loading...</p>
          ) : episodes.length === 0 ? (
            <p className="text-sm text-gray-500 italic">No episodes yet</p>
          ) : (
            <div className="space-y-2">
              {episodes
                .slice()
                .sort((a, b) => a.episode_number - b.episode_number)
                .map((ep) => (
                  <div
                    key={ep.id}
                    className="flex items-center justify-between border-2 border-gray-200 rounded-lg p-3 hover:bg-gray-50"
                  >
                    <div>
                      <p className="text-black font-medium">
                        Episode {ep.episode_number}
                      </p>
                      <p className="text-xs text-gray-500 truncate max-w-[260px]">
                        {ep.episode_url}
                      </p>
                    </div>

                    <button
                      onClick={() => handleDeleteEpisode(ep.id)}
                      className="text-red-500 hover:text-red-700 font-semibold"
                    >
                      ✕
                    </button>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default EpisodeManageModal;
