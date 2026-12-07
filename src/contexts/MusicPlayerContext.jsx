import { createContext, useContext, useEffect, useRef, useState } from "react";

const MusicPlayerContext = createContext(null);

export function MusicPlayerProvider({ children }) {
  const audioRef = useRef(null);
  const [track, setTrack] = useState(null);
  const [queue, setQueue] = useState([]);
  const [recentTracks, setRecentTracks] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("fiecfy-recent-tracks") || "[]",
      );
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackError, setPlaybackError] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(
        "fiecfy-recent-tracks",
        JSON.stringify(recentTracks),
      );
    } catch {}
  }, [recentTracks]);

  function playTrack(nextTrack, nextQueue = []) {
    if (!nextTrack?.preview && !nextTrack?.audio_url) {
      setPlaybackError("Esta faixa não possui prévia disponível.");
      return;
    }
    setPlaybackError("");
    setTrack(nextTrack);
    setRecentTracks((current) =>
      [nextTrack, ...current.filter((item) => item.id !== nextTrack.id)].slice(
        0,
        10,
      ),
    );
    setQueue(nextQueue.length ? nextQueue : [nextTrack]);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(true);
  }

  function togglePlay() {
    if (!track?.preview && !track?.audio_url) return;
    setPlaybackError("");
    setIsPlaying((playing) => !playing);
  }

  function playAdjacent(direction) {
    if (queue.length < 2 || !track) return;
    const index = queue.findIndex((item) => item.id === track.id);
    const nextIndex = (index + direction + queue.length) % queue.length;
    playTrack(queue[nextIndex], queue);
  }

  const value = {
    audioRef,
    track,
    queue,
    recentTracks,
    isPlaying,
    volume,
    currentTime,
    duration,
    playbackError,
    playTrack,
    togglePlay,
    playAdjacent,
    setVolume,
    setCurrentTime,
    setDuration,
    setIsPlaying,
    setPlaybackError,
  };

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
    </MusicPlayerContext.Provider>
  );
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (!context) throw new Error("Erro interno no sistema, 404");
  return context;
}
