import { useState, useEffect } from "react";
import axios, { AxiosError } from "axios";
import type {
  MovieData,
  UploadedUrls,
  Genre,
  Actor,
  Director,
  PaginationResponse,
} from "../types";

type ItemWithName = { id: number; name: string };

interface UseAddMovieProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit?: (newMovie: MovieData) => void;
}

export const useAddMovie = ({
  isOpen,
  onClose,
  onSubmit,
}: UseAddMovieProps) => {
  const [movieType, setMovieType] = useState<"single" | "series">("single");
  const [title, setTitle] = useState("");
  const [year, setYear] = useState(2024);
  const [description, setDescription] = useState("");
  const [availableGenres, setAvailableGenres] = useState<Genre[]>([]);
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [media, setMedia] = useState({
    poster: null as File | null,
    trailer: null as File | null,
    movie: null as File | null,
    posterPreview: null as string | null,
    trailerPreview: null as string | null,
    moviePreview: null as string | null,
  });
  const [uploading, setUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<UploadedUrls | null>(null);
  const [allActors, setAllActors] = useState<Actor[]>([]);
  const [allDirectors, setAllDirectors] = useState<Director[]>([]);
  const [actorInput, setActorInput] = useState("");
  const [directorInput, setDirectorInput] = useState("");
  const [selectedActors, setSelectedActors] = useState<Actor[]>([]);
  const [selectedDirector, setSelectedDirector] = useState<Director | null>(
    null
  );
  const [countries, setCountries] = useState<ItemWithName[]>([]);
  const [selectedCountry, setSelectedCountry] = useState<number | null>(null);
  const [countryInput, setCountryInput] = useState("");
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    Promise.all([
      axios.get<Genre[]>("http://localhost:8000/genres"),
      axios.get<PaginationResponse<Actor>>("http://localhost:8000/actors"),
      axios.get<PaginationResponse<Director>>(
        "http://localhost:8000/directors"
      ),
      axios.get<ItemWithName[]>("http://localhost:8000/countries"),
    ])
      .then(([genres, actors, directors, countries]) => {
        setAvailableGenres(genres.data);
        // Backend trả về dạng { data: Actor[], total: number }
        setAllActors(actors.data.data);
        setAllDirectors(directors.data.data);
        setCountries(countries.data);
      })
      .catch(console.error);
  }, [isOpen]);

  const handleUploadMedia = async () => {
    if (!media.poster || !media.trailer) {
      return alert("Please upload poster and trailer!");
    }
    if (movieType === "single" && !media.movie) {
      return alert("For single movie, you need to upload the movie file.!");
    }

    setUploading(true);
    const formData = new FormData();
    formData.append("poster", media.poster);
    formData.append("trailer", media.trailer);
    if (movieType === "single" && media.movie) {
      formData.append("movie", media.movie);
    }

    try {
      const res = await axios.post(
        "http://localhost:8000/movies/upload-media",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      // ✅ URL nằm trong res.data.data
      const urls = res.data.data;

      if (!urls?.poster_url || !urls?.trailer_url) {
        throw new Error("Upload media failed, missing URLs");
      }

      setUploadedUrls({
        poster_url: urls.poster_url,
        trailer_url: urls.trailer_url,
        movie_url: movieType === "single" ? urls.movie_url ?? null : null,
      });

      setMedia((prev) => ({
        ...prev,
        posterPreview: urls.poster_url,
        trailerPreview: urls.trailer_url,
        moviePreview: movieType === "single" ? urls.movie_url ?? null : null,
      }));

      alert("Upload media successfull!");
    } catch (err) {
      console.error("Upload media error:", err);
      alert("Upload media failed!");
    } finally {
      setUploading(false);
    }
  };

  const handleAddMovie = async () => {
    if (!uploadedUrls) return alert("Please upload media first!");
    if (!selectedDirector) return alert("Select a director!");
    if (!selectedCountry) return alert("Select a country!");

    const genresNames = availableGenres
      .filter((g) => selectedGenres.includes(g.id))
      .map((g) => g.name);
    const countryName =
      countries.find((c) => c.id === selectedCountry)?.name || "";

    const formData = new FormData();
    formData.append("title", title);
    formData.append("year", String(year));
    formData.append("description", description);
    formData.append("genres", JSON.stringify(genresNames));
    formData.append("poster_url", uploadedUrls.poster_url);
    formData.append("trailer_url", uploadedUrls.trailer_url);
    if (movieType === "single" && uploadedUrls.movie_url) {
      formData.append("movie_url", uploadedUrls.movie_url);
    }
    formData.append(
      "actors",
      JSON.stringify(selectedActors.map((a) => a.name))
    );
    formData.append("director", selectedDirector.name);
    formData.append("country", countryName);
    formData.append("movie_type", movieType);

    try {
      const res = await axios.post<{ data: MovieData[] }>(
        "http://localhost:8000/movies/create",
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      onSubmit?.(res.data.data[0]);

      // Reset all state
      setTitle("");
      setYear(2024);
      setDescription("");
      setSelectedGenres([]);
      setMedia({
        poster: null,
        trailer: null,
        movie: null,
        posterPreview: null,
        trailerPreview: null,
        moviePreview: null,
      });
      setUploadedUrls(null);
      setSelectedActors([]);
      setSelectedDirector(null);
      setActorInput("");
      setDirectorInput("");
      setCountryInput("");
      setSelectedCountry(null);

      onClose();
      alert("Add movie successfully!");
    } catch (err) {
      const axiosErr = err as AxiosError;
      console.error(
        "Error adding movie:",
        axiosErr.response?.data || axiosErr.message
      );
      alert("Add movie failed! Check console for details.");
    }
  };

  const filterSuggestions = <T extends ItemWithName>(
    input: string,
    allItems: T[] | unknown,
    selectedIds: number[]
  ) => {
    if (!input) return [];

    // Nếu backend trả về không phải mảng (ví dụ { data: [...] }) thì tránh crash
    if (!Array.isArray(allItems)) {
      console.warn("filterSuggestions expected array, got:", allItems);
      return [];
    }

    return allItems.filter((item) => {
      // Đảm bảo item có name hợp lệ trước khi thao tác chuỗi để tránh crash
      if (!item || typeof item !== "object") return false;
      const anyItem = item as ItemWithName;
      if (!anyItem.name || typeof anyItem.name !== "string") return false;

      return (
        !selectedIds.includes(anyItem.id) &&
        anyItem.name.toLowerCase().includes(input.toLowerCase())
      );
    });
  };

  const actorSuggestions = filterSuggestions(
    actorInput,
    allActors,
    selectedActors.map((a) => a.id)
  );
  const directorSuggestions = filterSuggestions(
    directorInput,
    allDirectors,
    selectedDirector ? [selectedDirector.id] : []
  );
  const countrySuggestions = countryInput
    ? filterSuggestions(
        countryInput,
        countries,
        selectedCountry ? [selectedCountry] : []
      )
    : countries.filter((c) => !selectedCountry || c.id !== selectedCountry);

  const handleMovieTypeChange = (type: "single" | "series") => {
    setMovieType(type);
    if (type === "series") {
      setMedia((prev) => ({
        ...prev,
        movie: null,
        moviePreview: null,
      }));
    }
  };

  const handlePosterChange = (file: File | null) => {
    setMedia((prev) => ({
      ...prev,
      poster: file,
      posterPreview: file ? URL.createObjectURL(file) : null,
    }));
  };

  const handleTrailerChange = (file: File | null) => {
    setMedia((prev) => ({
      ...prev,
      trailer: file,
      trailerPreview: file ? URL.createObjectURL(file) : null,
    }));
  };

  const handleMovieChange = (file: File | null) => {
    setMedia((prev) => ({
      ...prev,
      movie: file,
      moviePreview: file ? URL.createObjectURL(file) : null,
    }));
  };

  const handleAddActor = (actor: Actor) => {
    setSelectedActors([...selectedActors, actor]);
    setActorInput("");
  };

  const handleRemoveActor = (actorId: number) => {
    setSelectedActors(selectedActors.filter((sa) => sa.id !== actorId));
  };

  const handleSelectDirector = (director: Director) => {
    setSelectedDirector(director);
    setDirectorInput("");
  };

  const handleSelectCountry = (countryId: number) => {
    const country = countries.find((c) => c.id === countryId);
    if (!country) return;

    setSelectedCountry(countryId);
    setCountryInput(country.name);
    setShowCountryDropdown(false);
  };

  const handleRemoveCountry = () => {
    setSelectedCountry(null);
    setCountryInput("");
  };

  return {
    // Movie type
    movieType,
    setMovieType: handleMovieTypeChange,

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

    // Media
    media,
    handlePosterChange,
    handleTrailerChange,
    handleMovieChange,

    // Upload
    uploading,
    uploadedUrls,
    handleUploadMedia,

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

    // Countries
    countries,
    selectedCountry,
    countryInput,
    setCountryInput,
    showCountryDropdown,
    setShowCountryDropdown,
    countrySuggestions,
    handleSelectCountry,
    handleRemoveCountry,

    // Actions
    handleAddMovie,
  };
};
