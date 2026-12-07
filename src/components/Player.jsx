import { useEffect, useRef } from "react";
import { useMusicPlayer } from "../contexts/MusicPlayerContext";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

function readDuration(audio) {
  return Number.isFinite(audio.duration) ? audio.duration : 0;
}

function Player() {
  const {
    audioRef,
    track,
    isPlaying,
    volume,
    currentTime,
    duration,
    playbackError,
    togglePlay,
    playAdjacent,
    setVolume,
    setCurrentTime,
    setDuration,
    setIsPlaying,
    setPlaybackError,
  } = useMusicPlayer();
  const isSeeking = useRef(false);
  const cover =
    track?.album?.cover_xl ||
    track?.album?.cover_big ||
    track?.album?.cover_medium ||
    track?.album?.cover_small;
  const progress =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  function seekTo(value) {
    const audio = audioRef.current;
    const time = Number(value);
    if (!audio || !Number.isFinite(time)) return;
    const seekLimit = Number.isFinite(audio.duration)
      ? audio.duration
      : duration;
    if (seekLimit > 0) {
      audio.currentTime = Math.max(0, Math.min(time, seekLimit));
      setCurrentTime(audio.currentTime);
    }
  }

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || (!track?.preview && !track?.audio_url)) return;
    if (isPlaying) {
      audio.play().catch(() => {
        setIsPlaying(false);
        setPlaybackError(
          "Não foi possível reproduzir esta prévia. Tente novamente.",
        );
      });
    } else {
      audio.pause();
    }
  }, [audioRef, track, isPlaying, setIsPlaying, setPlaybackError]);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [audioRef, volume]);

  return (
    <footer className="z-10 mx-2 mb-2 grid min-h-20 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-white/5 bg-[#071426] px-3 py-3 text-white sm:px-6">
      <audio
        ref={audioRef}
        src={track?.audio_url || track?.preview || undefined}
        preload="metadata"
        className="sr-only"
        onTimeUpdate={(event) => {
          if (!isSeeking.current)
            setCurrentTime(event.currentTarget.currentTime);
        }}
        onLoadedMetadata={(event) =>
          setDuration(readDuration(event.currentTarget))
        }
        onDurationChange={(event) =>
          setDuration(readDuration(event.currentTarget))
        }
        onSeeked={(event) => {
          if (!isSeeking.current)
            setCurrentTime(event.currentTarget.currentTime);
        }}
        onEnded={() => setIsPlaying(false)}
        onError={() => {
          if (track?.preview || track?.audio_url) {
            setIsPlaying(false);
            setPlaybackError("Esta faixa está indisponível.");
          }
        }}
      />
      <div className="flex min-w-0 items-center gap-3">
        {cover ? (
          <img
            src={cover}
            alt={`Capa de ${track?.album?.title || track?.title}`}
            className="h-10 w-10 shrink-0 rounded-lg object-cover sm:h-14 sm:w-14"
          />
        ) : (
          <div
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-900 text-xl sm:h-14 sm:w-14"
          >
            ♫
          </div>
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">
            {track?.title_short || track?.title || "Nenhuma música selecionada"}
          </p>
          <p className="truncate text-xs text-zinc-400">
            {track?.artist?.name || "Escolha uma música para começar"}
          </p>
        </div>
      </div>

      <div className="flex min-w-0 flex-col items-center gap-2">
        <div className="flex items-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => playAdjacent(-1)}
            disabled={!track || (!track.preview && !track.audio_url)}
            aria-label="Faixa anterior"
            className="hidden text-zinc-400 transition hover:text-white disabled:opacity-40 sm:inline-flex"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-4 w-4 fill-current"
            >
              <path d="M6 5h2v14H6zm3 7 10 7V5z" />
            </svg>
          </button>
          <button
            type="button"
            onClick={togglePlay}
            disabled={!track?.preview && !track?.audio_url}
            aria-label={isPlaying ? "Pausar faixa" : "Reproduzir faixa"}
            className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#071426] transition hover:scale-105 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPlaying ? (
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-4 w-4 fill-current"
              >
                <path d="M7 5h4v14H7zm6 0h4v14h-4z" />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="h-4 w-4 fill-current"
              >
                <path d="m8 5 12 7-12 7z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            onClick={() => playAdjacent(1)}
            disabled={!track || (!track.preview && !track.audio_url)}
            aria-label="Próxima faixa"
            className="hidden text-zinc-400 transition hover:text-white disabled:opacity-40 sm:inline-flex"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-4 w-4 fill-current"
            >
              <path d="M16 5h2v14h-2zM5 5v14l10-7z" />
            </svg>
          </button>
        </div>
        <div className="flex w-[min(58vw,34rem)] items-center gap-2 text-[10px] tabular-nums text-zinc-400 sm:w-[min(48vw,34rem)] sm:gap-3 sm:text-xs">
          <span className="w-8 text-right">{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 1}
            step="0.1"
            value={Math.min(currentTime, duration || 1)}
            disabled={!duration}
            aria-label="Progresso da faixa"
            aria-valuetext={`${formatTime(currentTime)} de ${formatTime(duration)}`}
            onPointerDown={() => {
              isSeeking.current = true;
            }}
            onPointerUp={(event) => {
              seekTo(event.currentTarget.value);
              isSeeking.current = false;
            }}
            onPointerCancel={() => {
              isSeeking.current = false;
            }}
            onChange={(event) => seekTo(event.currentTarget.value)}
            style={{
              background: `linear-gradient(to right, #60a5fa ${progress}%, #334155 ${progress}%)`,
            }}
            className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full accent-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
          />
          <span className="w-8">{formatTime(duration)}</span>
        </div>
        {playbackError && (
          <p
            role="status"
            className="max-w-56 truncate text-[10px] text-amber-300"
          >
            {playbackError}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2">
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="hidden h-4 w-4 fill-none stroke-zinc-400 stroke-2 sm:block"
        >
          <path d="M4 9v6h4l5 4V5L8 9H4zm12-1a6 6 0 0 1 0 8m2-11a10 10 0 0 1 0 14" />
        </svg>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(event) => setVolume(Number(event.target.value))}
          aria-label="Volume"
          aria-valuetext={`${Math.round(volume * 100)}%`}
          className="h-1 w-14 cursor-pointer accent-blue-400 sm:w-24"
        />
      </div>
    </footer>
  );
}

export default Player;
