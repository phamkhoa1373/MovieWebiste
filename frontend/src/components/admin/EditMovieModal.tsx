import React from "react";
import { Modal } from "./Modal";
import type { MovieData } from "../../types";
import { useEditMovie } from "../../hooks/useEditMovie";
import EpisodeManageModal from "./EpisodeManageModal";
import { useState } from "react";

interface EditMovieModalProps {
  isOpen: boolean;
  onClose: () => void;
  movie: MovieData | null;
  onUpdated?: (updated: MovieData) => void;
}

// Helper Components
const SectionHeader: React.FC<{ title: string; subtitle?: string }> = ({
  title,
  subtitle,
}) => (
  <div className="border-b border-gray-200 pb-2">
    <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
    {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
  </div>
);

const InputField: React.FC<{
  label: string;
  required?: boolean;
  children: React.ReactNode;
}> = ({ label, required, children }) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-2">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
  </div>
);

const AutocompleteDropdown: React.FC<{
  suggestions: Array<{ id: number; name: string }>;
  onSelect: (item: { id: number; name: string }) => void;
  color?: "blue" | "green" | "purple";
}> = ({ suggestions, onSelect, color = "blue" }) => {
  const colorClasses = {
    blue: "hover:bg-blue-50",
    green: "hover:bg-green-50",
    purple: "hover:bg-purple-50",
  };
  if (suggestions.length === 0) return null;
  return (
    <div className="mt-2 border-2 border-gray-200 rounded-lg max-h-48 overflow-y-auto bg-white shadow-lg z-10">
      {suggestions.map((item) => (
        <div
          key={item.id}
          className={`px-4 py-2.5 ${colorClasses[color]} cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors`}
          onClick={() => onSelect(item)}
        >
          <span className="text-gray-700">{item.name}</span>
        </div>
      ))}
    </div>
  );
};

const Tag: React.FC<{
  label: string;
  onRemove: () => void;
  color?: "blue" | "green" | "purple";
}> = ({ label, onRemove, color = "blue" }) => {
  const colorClasses = {
    blue: "from-blue-500 to-blue-600 hover:bg-blue-700",
    green: "from-green-500 to-green-600 hover:bg-green-700",
    purple: "from-purple-500 to-purple-600 hover:bg-purple-700",
  };
  const buttonColorClasses = {
    blue: "hover:bg-blue-700",
    green: "hover:bg-green-700",
    purple: "hover:bg-purple-700",
  };
  return (
    <div
      className={`inline-flex items-center gap-2 bg-linear-to-r ${colorClasses[color]} text-white px-3 py-1.5 rounded-full text-sm font-medium shadow-sm`}
    >
      <span>{label}</span>
      <button
        type="button"
        onClick={onRemove}
        className={`ml-1 ${buttonColorClasses[color]} rounded-full w-5 h-5 flex items-center justify-center transition-colors`}
        aria-label={`Xóa ${label}`}
      >
        ×
      </button>
    </div>
  );
};

const MediaFileInput: React.FC<{
  label: string;
  accept: string;
  preview: string | null;
  onChange: (file: File | null) => void;
  previewType?: "image" | "video";
  disabled?: boolean;
}> = ({ label, accept, preview, onChange, previewType = "image", disabled }) => (
  <div className={`space-y-2 ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}>
    <label className="block text-sm font-semibold text-gray-700">{label}</label>
    <input
      type="file"
      accept={accept}
      disabled={disabled}
      onChange={(e) => onChange(e.target.files?.[0] || null)}
      className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer border-2 border-gray-200 rounded-lg p-2 disabled:cursor-not-allowed"
    />
    {preview && (
      <div className="mb-2">
        {previewType === "image" ? (
          <img
            src={preview}
            alt="Preview"
            className="max-h-60 object-contain rounded-lg border-2 border-gray-200 shadow-sm"
          />
        ) : (
          <iframe
            src={preview}
            title={label}
            className="w-full h-96 rounded-lg border-2 border-gray-200 shadow-sm"
            allowFullScreen
          />
        )}
      </div>
    )}
  </div>
);

const EditMovieModal: React.FC<EditMovieModalProps> = ({
  isOpen,
  onClose,
  movie,
  onUpdated,
}) => {
  const {
    // Form state
    title,
    setTitle,
    year,
    setYear,
    description,
    setDescription,

    // Genres
    availableGenres,
    selectedGenres,
    setSelectedGenres,

    // Actors
    selectedActors,
    actorInput,
    setActorInput,
    actorSuggestions,
    handleAddActor,
    handleRemoveActor,

    // Directors
    selectedDirector,
    directorInput,
    setDirectorInput,
    directorSuggestions,
    handleSelectDirector,
    setSelectedDirector,

    // Media
    poster,
    trailer,
    movieFile,
    posterPreview,
    trailerPreview,
    moviePreview,
    handlePosterChange,
    handleTrailerChange,
    handleMovieFileChange,

    // Upload
    uploading,
    handleUploadMedia,

    // Countries
    countries,
    selectedCountry,
    countryInput,
    setCountryInput,
    showCountryDropdown,
    setShowCountryDropdown,
    isTypingCountry,
    setIsTypingCountry,
    countrySuggestions,
    handleSelectCountry,
    handleRemoveCountry,

    // Actions
    handleUpdateMovie,
  } = useEditMovie({ movie, onUpdated, onClose });

  const [openEpisodeModal, setOpenEpisodeModal] = useState(false);
  const isSeries = movie?.movie_type === "series";

  const inputClassName =
    "w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-gray-900 bg-white";

  return (
    <Modal title="Edit Movie" isOpen={isOpen} onClose={onClose}>
      <div className="space-y-6 max-h-[85vh] pr-2">
        {/* Basic Information Section */}
        <div className="space-y-4">
          <SectionHeader title="Movie information" />
          <div className="space-y-4">
            <InputField label="Movie name" required>
              <input
                type="text"
                placeholder="Enter movie name"
                className={inputClassName}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </InputField>
            <InputField label="Year" required>
              <input
                type="number"
                min="1900"
                max="2100"
                className={inputClassName}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              />
            </InputField>
            <InputField label="Description">
              <textarea
                placeholder="Enter movie description..."
                className={`${inputClassName} h-28 resize-none`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </InputField>
          </div>
        </div>

        {/* Cast & Crew Section */}
        <div className="space-y-4">
          <SectionHeader title="Cast & Crew" />
          <InputField label="Actors">
            <input
              type="text"
              placeholder="Searching and select actors..."
              className={inputClassName}
              value={actorInput}
              onChange={(e) => setActorInput(e.target.value)}
            />
            {selectedActors.length > 0 && (
              <div className="flex flex-wrap mt-3 gap-2">
                {selectedActors.map((a) => (
                  <Tag
                    key={a.id}
                    label={a.name}
                    onRemove={() => handleRemoveActor(a.id)}
                    color="blue"
                  />
                ))}
              </div>
            )}
            <AutocompleteDropdown
              suggestions={actorSuggestions}
              onSelect={(a) => handleAddActor(a.id)}
              color="blue"
            />
          </InputField>
          <InputField label="Director" required>
            <input
              type="text"
              placeholder="Searching and select director..."
              className={inputClassName}
              value={directorInput}
              onChange={(e) => setDirectorInput(e.target.value)}
            />
            {selectedDirector && (
              <div className="mt-3">
                <Tag
                  label={selectedDirector.name}
                  onRemove={() => setSelectedDirector(null)}
                  color="green"
                />
              </div>
            )}
            <AutocompleteDropdown
              suggestions={directorSuggestions}
              onSelect={(d) => handleSelectDirector(d.id)}
              color="green"
            />
          </InputField>
        </div>

        {/* Country */}
        <InputField label="Country" required>
          <input
            type="text"
            placeholder="Searching and select country..."
            className={inputClassName}
            value={
              isTypingCountry
                ? countryInput
                : selectedCountry
                ? countries.find((c) => c.id === selectedCountry)?.name || ""
                : countryInput
            }
            onFocus={() => {
              setIsTypingCountry(true);
              setShowCountryDropdown(true);
            }}
            onChange={(e) => {
              setCountryInput(e.target.value);
              setIsTypingCountry(true);
              setShowCountryDropdown(true);
            }}
            onBlur={() => setTimeout(() => setShowCountryDropdown(false), 200)}
          />
          {selectedCountry && (
            <div className="mt-3">
              <Tag
                label={
                  countries.find((c) => c.id === selectedCountry)?.name || ""
                }
                onRemove={handleRemoveCountry}
                color="purple"
              />
            </div>
          )}
          {showCountryDropdown && (
            <AutocompleteDropdown
              suggestions={countrySuggestions}
              onSelect={(c) => handleSelectCountry(c.id)}
              color="purple"
            />
          )}
        </InputField>

        {/* Genres Section */}
        <div className="space-y-4">
          <SectionHeader title="Genres" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-56 overflow-y-auto border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
            {availableGenres.map((g) => (
              <label
                key={g.id}
                className={`flex items-center gap-2 cursor-pointer p-2 rounded-lg transition-all ${
                  selectedGenres.includes(g.id)
                    ? "bg-blue-100 border-2 border-blue-500"
                    : "bg-white border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50"
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedGenres.includes(g.id)}
                  onChange={() =>
                    setSelectedGenres((prev) =>
                      prev.includes(g.id)
                        ? prev.filter((x) => x !== g.id)
                        : [...prev, g.id]
                    )
                  }
                  className="w-4 h-4 text-blue-600 focus:ring-blue-500 rounded"
                />
                <span
                  className={`text-sm font-medium ${
                    selectedGenres.includes(g.id)
                      ? "text-blue-700"
                      : "text-gray-700"
                  }`}
                >
                  {g.name}
                </span>
              </label>
            ))}
          </div>
        </div>

        {/* Media Upload Section */}
        <div className="space-y-4">
          <SectionHeader
            title="Media"
            subtitle={
              isSeries
                ? "The series will be managed by episodes."
                : "Choose a new file to replace the current media (if any)"
            }
          />

          <div className="space-y-4">
            {/* Poster & Trailer luôn có */}
            <MediaFileInput
              label="Poster"
              accept="image/*"
              preview={posterPreview}
              onChange={handlePosterChange}
              previewType="image"
              disabled={uploading}
            />

            <MediaFileInput
              label="Trailer"
              accept="video/*"
              preview={trailerPreview}
              onChange={handleTrailerChange}
              previewType="video"
              disabled={uploading}
            />

            {!isSeries && (
              <MediaFileInput
                label="Movie"
                accept="video/*"
                preview={moviePreview}
                onChange={handleMovieFileChange}
                previewType="video"
                disabled={uploading}
              />
            )}

            {isSeries && (
              <button
                type="button"
                disabled={uploading}
                onClick={() => setOpenEpisodeModal(true)}
                className={`w-full py-3 rounded-lg font-semibold text-white transition-all shadow-md ${
                  uploading
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-linear-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700"
                }`}
              >
                Manage episodes
              </button>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 space-y-3 border-t border-gray-200">
          <button
            type="button"
            disabled={uploading || (!poster && !trailer && !movieFile)}
            onClick={handleUploadMedia}
            className={`w-full py-3 rounded-lg text-white font-semibold transition-all duration-200 shadow-md ${
              uploading || (!poster && !trailer && !movieFile)
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-linear-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 hover:shadow-lg active:scale-[0.98]"
            }`}
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <svg
                  className="animate-spin h-5 w-5"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Uploading...
              </span>
            ) : (
              "Upload Media"
            )}
          </button>
          <button
            type="button"
            disabled={uploading}
            onClick={handleUpdateMovie}
            className={`w-full py-3 rounded-lg text-white font-semibold transition-all duration-200 shadow-md ${
              uploading
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-linear-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 hover:shadow-lg active:scale-[0.98]"
            }`}
          >
            Update Movie
          </button>
        </div>
      </div>
      {isSeries && movie && (
        <EpisodeManageModal
          isOpen={openEpisodeModal}
          onClose={() => setOpenEpisodeModal(false)}
          seriesId={movie.id}
        />
      )}
    </Modal>
  );
};

export default EditMovieModal;
