import { useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import type { MovieData, Episode } from "../../types";
import {
  trackMovieWatch,
  recordWatchHistory,
} from "../../api/userInteractionApi";

interface VideoPlayerProps {
  url: string;
  iframeRef?: React.RefObject<HTMLIFrameElement | null>;
}

const VideoPlayer = ({ url, iframeRef }: VideoPlayerProps) => {
  // Check if URL is an iframe URL or HTML embed code
  const isIframeUrl =
    url.includes("iframe.mediadelivery.net") ||
    url.includes("iframe") ||
    url.startsWith("http");
  const isHtmlEmbed = url.includes("<iframe");

  if (isHtmlEmbed) {
    return (
      <div className="w-full aspect-video rounded-xl overflow-hidden shadow-2xl">
        <div
          dangerouslySetInnerHTML={{ __html: url }}
          className="w-full h-full"
        />
      </div>
    );
  }

  if (isIframeUrl) {
    return (
      <div className="w-full aspect-video rounded-xl overflow-hidden shadow-2xl bg-black">
        <iframe
          ref={iframeRef}
          src={url}
          className="w-full h-full border-0"
          allow="autoplay; fullscreen"
          allowFullScreen
        />
      </div>
    );
  }

  return null;
};

const WatchMoviePage = () => {
  const { id, ep } = useParams<{ id: string; ep?: string }>();

  const [movie, setMovie] = useState<MovieData | null>(null);
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [currentUrl, setCurrentUrl] = useState<string>("");
  const [selectedEpisode, setSelectedEpisode] = useState<number>(1);

  const WATCH_THRESHOLD = 50;

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const [watchTracked, setWatchTracked] = useState(false);

  const resetWatchState = () => {
    setWatchedSeconds(0);
    setWatchTracked(false);
  };

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      const movieRes = await axios.get(`http://localhost:8000/movies/${id}`);
      const m = movieRes.data.data;
      setMovie(m);
      console.log("Fetched movie:", m);

      if (m.movie_type === "single") {
        if (!m.movie_url) {
          console.warn(
            "Movie has no movie_url. Available fields:",
            Object.keys(m)
          );
          console.log("Full movie data:", m);
        } else {
          setCurrentUrl(m.movie_url);
        }
        return;
      }

      if (m.movie_type === "series") {
        const epRes = await axios.get(
          `http://localhost:8000/movies/${id}/episodes`
        );
        const eps: Episode[] = epRes.data.data;
        setEpisodes(eps);

        let selected = Number(ep) || 1;
        const foundEpisode = eps.find((e) => e.episode_number === selected);

        if (foundEpisode) {
          resetWatchState();
          setCurrentUrl(foundEpisode.episode_url);
          setSelectedEpisode(selected);
        } else if (eps.length > 0) {
          setCurrentUrl(eps[0].episode_url);
          setSelectedEpisode(eps[0].episode_number);
        }
      }
    };

    fetchData();
  }, [id, ep]);

  useEffect(() => {
    // Track time spent on page
    const startTime = Date.now();

    const interval = setInterval(() => {
      const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
      console.log(" Elapsed time:", elapsedSeconds);
      setWatchedSeconds(elapsedSeconds);
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    console.log("Track watch effect:", {
      watchedSeconds,
      WATCH_THRESHOLD,
      watchTracked,
      movieId: movie?.id,
    });

    if (!movie || watchTracked) {
      console.log("Skip: movie not loaded or already tracked");
      return;
    }

    if (watchedSeconds >= WATCH_THRESHOLD) {
      console.log(
        `Trigger track watch: ${watchedSeconds}s >= ${WATCH_THRESHOLD}s`
      );
      trackMovieWatch(movie.id)
        .then(() => {
          console.log("Track watch success");
          setWatchTracked(true);
        })
        .catch((err) => {
          console.error("Track watch failed:", err);
        });
    }
  }, [watchedSeconds, watchTracked, movie]);

  useEffect(() => {
    if (!movie?.id) return;

    const updateWatch = async () => {
      try {
        await recordWatchHistory(movie.id); // lịch sử xem
        await axios.post(`http://localhost:8000/interactions/${movie.id}/view`);
        console.log("Views + history updated");
      } catch (err) {
        console.error("Error updating watch info:", err);
      }
    };

    updateWatch();
  }, [movie?.id]);

  const handleEpisodeChange = (episodeNumber: number) => {
    const selected = episodes.find((e) => e.episode_number === episodeNumber);
    if (selected) {
      resetWatchState();
      setCurrentUrl(selected.episode_url);
      setSelectedEpisode(episodeNumber);
    }
  };

  if (!movie) return null;

  return (
    <div className="bg-linear-to-b from-zinc-950 via-black to-zinc-950 min-h-screen text-white pb-8">
      <div className="max-w-7xl mx-auto px-4 pt-6">
        {/* Video Player */}
        <div className="mb-8">
          {currentUrl ? (
            <VideoPlayer url={currentUrl} iframeRef={iframeRef} />
          ) : (
            <div className="w-full aspect-video bg-zinc-900 rounded-xl flex items-center justify-center">
              <span className="text-zinc-500">No video</span>
            </div>
          )}
        </div>

        {/* Movie Info */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">{movie.title}</h1>
          <p className="text-zinc-400 text-sm">
            {movie.movie_type === "series" ? "Web series" : "Movie"}
          </p>
        </div>

        {/* Episode Selector */}
        {movie.movie_type === "series" && episodes.length > 0 && (
          <div className="bg-zinc-900 rounded-xl p-6">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="w-1 h-6 bg-red-600 rounded"></span>
              Episode List ({episodes.length})
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {episodes.map((episode) => (
                <button
                  key={episode.id}
                  onClick={() => handleEpisodeChange(episode.episode_number)}
                  className={`p-3 rounded-lg font-medium transition-all duration-200 ${
                    selectedEpisode === episode.episode_number
                      ? "bg-red-600 text-white shadow-lg shadow-red-600/50"
                      : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white"
                  }`}
                >
                  Episode {episode.episode_number}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default WatchMoviePage;
