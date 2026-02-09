import React from "react";
import { Modal } from "./Modal";
import type { MovieData, Actor, Director } from "../../types";
import { useAddMovie } from "../../hooks/useAddMovie";

type ItemWithName = { id: number; name: string };

interface AddMovieModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (newMovie: MovieData) => void;
}

// Reusable components
const Tag: React.FC<{
  label: string;
  onRemove: () => void;
  color: "blue" | "green" | "purple";
}> = ({ label, onRemove, color }) => {
  const colorClasses = {
    blue: "from-blue-500 to-blue-600 hover:bg-blue-700",
    green: "from-green-500 to-green-600 hover:bg-green-700",
    purple: "from-purple-500 to-purple-600 hover:bg-purple-700",
  };
  const buttonHoverClasses = {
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
        className={`ml-1 ${buttonHoverClasses[color]} rounded-full w-5 h-5 flex items-center justify-center transition-colors`}
        aria-label="Xóa"
      >
        ×
      </button>
    </div>
  );
};

const DropdownSelector: React.FC<{
  label: string;
  required?: boolean;
  placeholder: string;
  input: string;
  onInputChange: (v: string) => void;
  suggestions: ItemWithName[];
  onSelect: (item: ItemWithName) => void;
  hoverColor?: "blue" | "green" | "purple";
}> = ({
  label,
  required,
  placeholder,
  input,
  onInputChange,
  suggestions,
  onSelect,
  hoverColor = "blue",
}) => {
  const hoverColors = {
    blue: "hover:bg-blue-50",
    green: "hover:bg-green-50",
    purple: "hover:bg-purple-50",
  };
  return (
    <div>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        type="text"
        placeholder={placeholder}
        className="w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-black"
        value={input}
        onChange={(e) => onInputChange(e.target.value)}
      />
      {suggestions.length > 0 && (
        <div className="mt-2 border-2 border-gray-200 rounded-lg max-h-48 overflow-y-auto bg-white shadow-lg z-10">
          {suggestions.map((item) => (
            <div
              key={item.id}
              className={`px-4 py-2.5 ${hoverColors[hoverColor]} cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors`}
              onClick={() => onSelect(item)}
            >
              <span className="text-gray-700">{item.name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const FileInput: React.FC<{
  label: string;
  required?: boolean;
  accept: string;
  preview: string | null;
  onChange: (f: File | null) => void;
  isVideo?: boolean;
  disabled?: boolean;
}> = ({ label, required, accept, preview, onChange, isVideo, disabled }) => (
  <div className={`space-y-2 ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}>
    <label className="block text-sm font-semibold text-gray-700">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    <input
      type="file"
      accept={accept}
      disabled={disabled}
      onChange={(e) => {
        const f = e.target.files?.[0] || null;
        onChange(f);
      }}
      className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer border-2 border-gray-200 rounded-lg p-2 text-black disabled:cursor-not-allowed"
    />
    {preview && (
      <div className="mt-2">
        {isVideo ? (
          <video
            controls
            src={preview}
            className="w-full h-40 object-cover rounded-lg border-2 border-gray-200 shadow-sm"
          />
        ) : (
          <img
            src={preview}
            alt="Preview"
            className="max-h-60 object-contain rounded-lg border-2 border-gray-200 shadow-sm"
          />
        )}
      </div>
    )}
  </div>
);

const SectionHeader: React.FC<{ title: string; subtitle?: string }> = ({
  title,
  subtitle,
}) => (
  <div className="border-b border-gray-200 pb-2">
    <h3 className="text-lg font-semibold text-gray-800">{title}</h3>
    {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
  </div>
);

const AddMovieModal: React.FC<AddMovieModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const {
    movieType,
    setMovieType,
    title,
    setTitle,
    year,
    setYear,
    description,
    setDescription,
    availableGenres,
    selectedGenres,
    setSelectedGenres,
    media,
    handlePosterChange,
    handleTrailerChange,
    handleMovieChange,
    uploading,
    uploadedUrls,
    handleUploadMedia,
    selectedActors,
    actorInput,
    setActorInput,
    actorSuggestions,
    handleAddActor,
    handleRemoveActor,
    selectedDirector,
    directorInput,
    setDirectorInput,
    directorSuggestions,
    handleSelectDirector,
    setSelectedDirector,
    countries,
    selectedCountry,
    countryInput,
    setCountryInput,
    showCountryDropdown,
    setShowCountryDropdown,
    countrySuggestions,
    handleSelectCountry,
    handleRemoveCountry,
    handleAddMovie,
  } = useAddMovie({ isOpen, onClose, onSubmit });

  const inputClass =
    "w-full border-2 border-gray-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all outline-none text-black";

  return (
    <Modal title="Add new movie" isOpen={isOpen} onClose={onClose}>
      <div className="space-y-6 max-h-[85vh] pr-2">
        <div className="space-y-4">
          <SectionHeader title="Movie information" />
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Movie type <span className="text-red-500">*</span>
            </label>
            <div>
              <div className="flex items-center gap-6">
                {/* Phim lẻ */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={movieType === "single"}
                    onChange={() => setMovieType("single")}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Single
                  </span>
                </label>

                {/* Phim bộ */}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={movieType === "series"}
                    onChange={() => setMovieType("series")}
                    className="w-4 h-4 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm font-medium text-gray-700">
                    Series
                  </span>
                </label>
              </div>
            </div>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Movie name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter movie name..."
                className={inputClass}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Year <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                min="1900"
                max="2050"
                className={inputClass}
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Description
              </label>
              <textarea
                placeholder="Enter movie description..."
                className={`${inputClass} h-28 resize-none`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <SectionHeader title="Actors & Director" />
          <DropdownSelector
            label="Actors"
            placeholder="Searching and selecting actors..."
            input={actorInput}
            onInputChange={setActorInput}
            suggestions={actorSuggestions}
            onSelect={(a) => handleAddActor(a as Actor)}
            hoverColor="blue"
          />
          {selectedActors.length > 0 && (
            <div className="flex flex-wrap gap-2">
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
          <DropdownSelector
            label="Director"
            required
            placeholder="Searching and selecting director..."
            input={directorInput}
            onInputChange={setDirectorInput}
            suggestions={directorSuggestions}
            onSelect={(d) => handleSelectDirector(d as Director)}
            hoverColor="green"
          />
          {selectedDirector && (
            <Tag
              label={selectedDirector.name}
              onRemove={() => setSelectedDirector(null)}
              color="green"
            />
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Country <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            placeholder="Searching and selecting country..."
            className={inputClass}
            value={
              selectedCountry
                ? countries.find((c) => c.id === selectedCountry)?.name || ""
                : countryInput
            }
            onChange={(e) => {
              setCountryInput(e.target.value);
              setShowCountryDropdown(true);
            }}
            onFocus={() => setShowCountryDropdown(true)}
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
          {showCountryDropdown && countrySuggestions.length > 0 && (
            <div className="mt-2 border-2 border-gray-200 rounded-lg max-h-48 overflow-y-auto bg-white shadow-lg z-10">
              {countrySuggestions.map((c) => (
                <div
                  key={c.id}
                  className="px-4 py-2.5 hover:bg-purple-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelectCountry(c.id);
                  }}
                >
                  <span className="text-gray-700">{c.name}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <SectionHeader title="Genres" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-56 overflow-y-auto border-2 border-gray-200 rounded-lg p-4 bg-gray-50">
            {availableGenres.map((g) => {
              const isSelected = selectedGenres.includes(g.id);
              return (
                <label
                  key={g.id}
                  className={`flex items-center gap-2 cursor-pointer p-2 rounded-lg transition-all ${
                    isSelected
                      ? "bg-blue-100 border-2 border-blue-500"
                      : "bg-white border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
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
                      isSelected ? "text-blue-700" : "text-gray-700"
                    }`}
                  >
                    {g.name}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          <SectionHeader title="Media" subtitle="Upload poster, trailer" />
          <div className="space-y-4">
            <FileInput
              label="Poster"
              required
              accept="image/*"
              preview={media.posterPreview}
              onChange={handlePosterChange}
              disabled={uploading}
            />
            <FileInput
              label="Trailer"
              required
              accept="video/*"
              preview={media.trailerPreview}
              onChange={handleTrailerChange}
              isVideo
              disabled={uploading}
            />
            {movieType === "single" && (
              <FileInput
                label="Movie"
                required
                accept="video/*"
                preview={media.moviePreview}
                onChange={handleMovieChange}
                isVideo
                disabled={uploading}
              />
            )}
          </div>
        </div>

        <div className="pt-4 space-y-3 border-t border-gray-200">
          <button
            type="button"
            disabled={
              uploading ||
              !media.poster ||
              !media.trailer ||
              (movieType === "single" && !media.movie)
            }
            onClick={handleUploadMedia}
            className={`w-full py-3 rounded-lg text-white font-semibold transition-all duration-200 shadow-md ${
              uploading ||
              !media.poster ||
              !media.trailer ||
              (movieType === "single" && !media.movie)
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
              "Upload Media "
            )}
          </button>
          <button
            type="button"
            disabled={uploading || !uploadedUrls}
            onClick={handleAddMovie}
            className={`w-full py-3 rounded-lg text-white font-semibold transition-all duration-200 shadow-md ${
              uploading || !uploadedUrls
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-linear-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 hover:shadow-lg active:scale-[0.98]"
            }`}
          >
            Add Movie
          </button>
        </div>
      </div>
    </Modal>
  );
};
export default AddMovieModal;
