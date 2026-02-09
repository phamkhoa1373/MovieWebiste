import { useState, useEffect } from "react";
import axios from "axios";
import type {
  MovieData,
  Genre,
  UploadedUrls,
  Actor,
  Director,
  Country,
  PaginationResponse,
} from "../types";

interface UseEditMovieProps {
  movie: MovieData | null;
  onUpdated?: (updated: MovieData) => void;
  onClose: () => void;
}

export const useEditMovie = ({
  movie,
  onUpdated,
  onClose,
}: UseEditMovieProps) => {
  // Form state
  const [title, setTitle] = useState("");
  const [year, setYear] = useState(2024);
  const [description, setDescription] = useState("");

  // Genres
  const [availableGenres, setAvailableGenres] = useState<Genre[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);

  // Actors
  const [allActors, setAllActors] = useState<Actor[]>([]);
  const [selectedActors, setSelectedActors] = useState<Actor[]>([]);
  const [actorInput, setActorInput] = useState("");

  // Directors
  const [allDirectors, setAllDirectors] = useState<Director[]>([]);
  const [selectedDirector, setSelectedDirector] = useState<Director | null>(
    null
  );
  const [directorInput, setDirectorInput] = useState("");

  // Media files
  const [poster, setPoster] = useState<File | null>(null);
  const [trailer, setTrailer] = useState<File | null>(null);
  const [movieFile, setMovieFile] = useState<File | null>(null);

  // Media previews
  const [posterPreview, setPosterPreview] = useState<string | null>(null);
  const [trailerPreview, setTrailerPreview] = useState<string | null>(null);
  const [moviePreview, setMoviePreview] = useState<string | null>(null);

  // Upload state
  const [uploadedUrls, setUploadedUrls] = useState<UploadedUrls | null>(null);
  const [uploading, setUploading] = useState(false);

  // Countries
  const [countries, setCountries] = useState<Country[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<number | null>(null);
  const [countryInput, setCountryInput] = useState("");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [isTypingCountry, setIsTypingCountry] = useState(false);

  // Load movie data + genres + actors + directors
  useEffect(() => {
    if (!movie) return;

    setTitle(movie.title);
    setYear(movie.year);
    setDescription(movie.description);
    setSelectedActors(movie.actors ?? []);
    setSelectedDirector(movie.directors?.[0] ?? null);
    setPoster(null);
    setTrailer(null);
    setMovieFile(null);
    setUploadedUrls(null);
    setActorInput("");
    setDirectorInput("");
    setCountryInput("");
    setPosterPreview(movie.poster_url);
    setTrailerPreview(movie.trailer_url);
    setMoviePreview(movie.movie_url);

    Promise.all([
      axios.get<Genre[]>("http://localhost:8000/genres"),
      axios.get<PaginationResponse<Actor>>("http://localhost:8000/actors"),
      axios.get<PaginationResponse<Director>>(
        "http://localhost:8000/directors"
      ),
      axios.get<Country[]>("http://localhost:8000/countries"),
    ])
      .then(([genresRes, actorsRes, directorsRes, countriesRes]) => {
        setAvailableGenres(genresRes.data);
        setSelectedGenres(
          genresRes.data
            .filter((g) => movie.genres.includes(g.name))
            .map((g) => g.id)
        );
        // Backend trả về dạng phân trang { data: Actor[], total }
        setAllActors(actorsRes.data.data);
        setAllDirectors(directorsRes.data.data);
        setCountries(countriesRes.data);
        setSelectedCountry(movie.country?.id ?? null);
      })
      .catch(console.error);
  }, [movie]);

  // Filter suggestions helper
  const filterSuggestions = <T extends { id: number; name: string }>(
    input: string,
    allItems: T[] | undefined | null,
    selectedItems: T[] | T | null
  ) => {
    if (!input) return [];
    if (!Array.isArray(allItems)) return []; // tránh crash

    return allItems.filter(
      (item) =>
        (!Array.isArray(selectedItems) ||
          !selectedItems.some((si) => si.id === item.id)) &&
        item.name.toLowerCase().includes(input.toLowerCase())
    );
  };

  // Computed suggestions
  const actorSuggestions = filterSuggestions(
    actorInput,
    allActors,
    selectedActors
  );
  const directorSuggestions = filterSuggestions(
    directorInput,
    allDirectors,
    selectedDirector ? [selectedDirector] : null
  );
  const countrySuggestions = countryInput
    ? filterSuggestions(
        countryInput,
        countries,
        selectedCountry
          ? countries.filter((c) => c.id === selectedCountry)
          : null
      )
    : countries.filter((c) => !selectedCountry || c.id !== selectedCountry);

  // Handle media file changes
  const handleMediaChange = (
    file: File | null,
    setter: (f: File | null) => void,
    previewSetter: (url: string | null) => void,
    fallbackUrl: string | null
  ) => {
    setter(file);
    previewSetter(file ? URL.createObjectURL(file) : fallbackUrl);
  };

  // Specific media handlers
  const handlePosterChange = (file: File | null) => {
    handleMediaChange(
      file,
      setPoster,
      setPosterPreview,
      movie?.poster_url || null
    );
  };

  const handleTrailerChange = (file: File | null) => {
    handleMediaChange(
      file,
      setTrailer,
      setTrailerPreview,
      movie?.trailer_url || null
    );
  };

  const handleMovieFileChange = (file: File | null) => {
    handleMediaChange(
      file,
      setMovieFile,
      setMoviePreview,
      movie?.movie_url || null
    );
  };

  // Upload media
  const handleUploadMedia = async () => {
    if (!poster && !trailer && !movieFile) {
      alert("No new files to upload.!");
      return;
    }

    setUploading(true);

    const formData = new FormData();

    // ===== FILES =====
    if (poster) formData.append("poster", poster);
    if (trailer) formData.append("trailer", trailer);
    if (movieFile) formData.append("movie", movieFile);

    // ===== OLD URLS (để backend xoá media cũ) =====
    if (movie?.poster_url) formData.append("old_poster_url", movie.poster_url);

    if (movie?.trailer_url)
      formData.append("old_trailer_url", movie.trailer_url);

    if (movie?.movie_url) formData.append("old_movie_url", movie.movie_url);

    try {
      const res = await axios.post<{
        status: string;
        data: UploadedUrls;
      }>("http://localhost:8000/movies/upload-media", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      const uploaded = res.data.data;

      setUploadedUrls(uploaded);

      // ===== UPDATE PREVIEW =====
      if (uploaded.poster_url) setPosterPreview(uploaded.poster_url);
      if (uploaded.trailer_url) setTrailerPreview(uploaded.trailer_url);
      if (uploaded.movie_url) setMoviePreview(uploaded.movie_url);

      setPoster(null);
      setTrailer(null);
      setMovieFile(null);

      alert("Upload media successfull!");
    } catch (err) {
      console.error(err);
      alert("Upload failed!");
    } finally {
      setUploading(false);
    }
  };

  // Update movie
  const handleUpdateMovie = async () => {
    if (!movie) return;
    const formData = new FormData();
    formData.append("title", title);
    formData.append("year", String(year));
    formData.append("description", description);
    formData.append(
      "genres",
      JSON.stringify(
        availableGenres
          .filter((g) => selectedGenres.includes(g.id))
          .map((g) => g.name)
      )
    );
    formData.append("poster_url", uploadedUrls?.poster_url ?? movie.poster_url);
    formData.append(
      "trailer_url",
      uploadedUrls?.trailer_url ?? movie.trailer_url
    );
    formData.append("movie_url", uploadedUrls?.movie_url ?? movie.movie_url);
    formData.append(
      "actors",
      JSON.stringify(selectedActors.map((a) => a.name))
    );
    formData.append(
      "directors",
      selectedDirector ? JSON.stringify([selectedDirector.name]) : JSON.stringify([])
    );
    if (selectedCountry) formData.append("country_id", String(selectedCountry));
    try {
      const res = await axios.put<{ status: string; data: MovieData }>(
        `http://localhost:8000/movies/update/${movie.id}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      if (res.data?.data) {
        onUpdated?.(res.data.data);
      }
      onClose();
      alert("Update movie successfully!");
    } catch (err) {
      console.error(err);
      alert("Update failed!");
    }
  };

  // Actor handlers
  const handleAddActor = (actorId: number) => {
    const actor = allActors.find((act) => act.id === actorId);
    if (actor) setSelectedActors([...selectedActors, actor]);
    setActorInput("");
  };

  const handleRemoveActor = (actorId: number) => {
    setSelectedActors(selectedActors.filter((sa) => sa.id !== actorId));
  };

  // Director handlers
  const handleSelectDirector = (directorId: number) => {
    const director = allDirectors.find((dir) => dir.id === directorId);
    if (director) setSelectedDirector(director);
    setDirectorInput("");
  };

  // Country handlers
  const handleSelectCountry = (countryId: number) => {
    setSelectedCountry(countryId);
    setCountryInput("");
    setIsTypingCountry(false);
    setShowCountryDropdown(false);
  };

  const handleRemoveCountry = () => {
    setSelectedCountry(null);
    setCountryInput("");
  };

  return {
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
    allActors,
    selectedActors,
    actorInput,
    setActorInput,
    actorSuggestions,
    handleAddActor,
    handleRemoveActor,

    // Directors
    allDirectors,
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
    uploadedUrls,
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
  };
};
