import { useEffect, useRef, useState } from "react";
import Sidebar from "../components/Sidebar";
import Player from "../components/Player";
import Header from "../components/Header";
import PlaylistCard from "../components/PlaylistCard";
import PlaylistLibrary from "../components/PlaylistLibrary";
import Toast from "../components/Toast";
import { playlistData } from "../data/mockData";
import {
  API_URL,
  getAlbum,
  searchAlbums,
  searchArtists,
  searchTracks,
} from "../services/bluefy";
import { apiRequest } from "../services/bluefyApi";
import { useMusicPlayer } from "../contexts/MusicPlayerContext";

function formatDuration(duration) {
  if (!Number.isFinite(duration) || duration < 0) return "--:--";
  const seconds = Math.floor(duration > 10_000 ? duration / 1_000 : duration);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

function getCover(album) {
  return (
    album?.cover_xl ||
    album?.cover_big ||
    album?.cover_medium ||
    album?.cover_small ||
    album?.cover ||
    ""
  );
}

function Home({ onLogout, user }) {
  const {
    track: playingTrack,
    playTrack,
    togglePlay,
    isPlaying,
    recentTracks,
  } = useMusicPlayer();
  const searchInputRef = useRef(null);
  const artistsListRef = useRef(null);
  const albumsListRef = useRef(null);
  const [search, setSearch] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [tracks, setTracks] = useState([]);
  const [likedTracks, setLikedTracks] = useState(() => {
    try {
      const savedTracks = JSON.parse(
        localStorage.getItem("fiecfy-liked-tracks") || "[]",
      );
      return Array.isArray(savedTracks) ? savedTracks : [];
    } catch {
      return [];
    }
  });
  const [showLikedTracks, setShowLikedTracks] = useState(false);
  const [resultsFor, setResultsFor] = useState("");
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [albumLoading, setAlbumLoading] = useState(null);
  const [albumErrors, setAlbumErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [playlists, setPlaylists] = useState([]);
  const [artists, setArtists] = useState([]);
  const [completeTracks, setCompleteTracks] = useState([]);

  useEffect(() => {
    let active = true;
    const featuredArtists = ["Vintage", "Drake", "Matuê", "Travis Scott"];
    setCompleteTracks([]);
    featuredArtists.forEach((artistName) => {
      (async () => {
        const result = await apiRequest(
          `/songs?search=${encodeURIComponent(artistName)}`,
          { auth: false },
        );
        const songs = result.data || [];
        let song = songs.find(
          (item) =>
            item.audio_url &&
            item.artist?.name
              ?.toLocaleLowerCase("pt-BR")
              .includes(artistName.toLocaleLowerCase("pt-BR")),
        );
        if (!song) song = songs.find((item) => item.audio_url);
        if (artistName === "Vintage") {
          song = {
            ...song,
            id: song?.id || "vintage-i-will-find",
            title: "I Will Find",
            audio_url: `${API_URL}/audio/i-will-find.mp3`,
            artist: { ...song?.artist, name: "Vintage Culture" },
          };
        }
        if (!song && artistName === "Travis Scott") {
          song = {
            id: "travis-highest-in-the-room",
            title: "HIGHEST IN THE ROOM",
            audio_url: `${API_URL}/audio/highest-in-the-room.mp3`,
            artist: { name: "Travis Scott" },
          };
        }
        if (!song) return;
        const metadata = await searchTracks(
          `${song.title} ${song.artist?.name || artistName}`,
        ).catch(() => []);
        const match =
          metadata.find(
            (item) =>
              item.title?.toLocaleLowerCase("pt-BR") ===
                song.title?.toLocaleLowerCase("pt-BR") &&
              item.artist?.name
                ?.toLocaleLowerCase("pt-BR")
                .includes(artistName.toLocaleLowerCase("pt-BR")),
          ) ||
          metadata.find((item) =>
            item.artist?.name
              ?.toLocaleLowerCase("pt-BR")
              .includes(artistName.toLocaleLowerCase("pt-BR")),
          );
        const completeTrack = {
          ...match,
          ...song,
          artist: { ...match?.artist, ...song.artist },
          album: { ...match?.album, ...song.album },
        };
        if (active)
          setCompleteTracks((current) => [
            ...current.filter((track) => track.id !== completeTrack.id),
            completeTrack,
          ]);
      })().catch(() => {});
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadPlaylists = async () => {
      try {
        const result = await apiRequest("/playlists");
        if (active) setPlaylists(result.data || []);
      } catch {
        if (active) setPlaylists([]);
      }
    };
    const refreshPlaylists = () => loadPlaylists();
    loadPlaylists();
    window.addEventListener("playlists:updated", refreshPlaylists);
    return () => {
      active = false;
      window.removeEventListener("playlists:updated", refreshPlaylists);
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all(
      [
        "Matuê",
        "Travis Scott",
        "Drake",
        "Teto",
        "Veigh",
        "WIU",
        "L7NNON",
        "Kayblack",
        "Filipe Ret",
        "Orochi",
        "MC Cabelinho",
        "Borges",
      ].map(searchArtists),
    )
      .then((results) => {
        if (active)
          setArtists(results.map((items) => items[0]).filter(Boolean));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  async function addTrackToPlaylist(track, playlist) {
    try {
      await apiRequest(`/playlists/${playlist.id}/songs`, {
        method: "POST",
        body: {
          bluefy_id: track.id,
          title: track.title,
          duration: track.duration,
          preview: track.preview || null,
          artist: { id: track.artist?.id, name: track.artist?.name },
          album: {
            id: track.album?.id,
            title: track.album?.title,
            cover: getCover(track.album),
          },
        },
      });
      setToast({
        message: `Música adicionada à playlist ${playlist.name}.`,
        type: "success",
      });
    } catch (error) {
      setToast({
        message: error.message || "Não foi possível adicionar a música.",
        type: "error",
      });
    }
  }
  const normalizedSearch = search.trim().toLocaleLowerCase("pt-BR");
  const filteredPlaylists = playlistData.filter((item) =>
    `${item.title} ${item.description}`
      .toLocaleLowerCase("pt-BR")
      .includes(normalizedSearch),
  );
  const isSearchLoading =
    normalizedSearch.length >= 2 &&
    (loadingTracks || resultsFor !== search.trim());

  async function playAlbumPreview(item) {
    setAlbumLoading(item.id);
    setAlbumErrors((current) => ({ ...current, [item.id]: "" }));
    try {
      const matches = await searchAlbums(item.title);
      const album =
        matches.find(
          (entry) =>
            entry.title?.toLocaleLowerCase("pt-BR") ===
            item.title.toLocaleLowerCase("pt-BR"),
        ) || matches[0];
      if (!album?.id) throw new Error("Álbum não encontrado no Deezer.");
      const details = await getAlbum(album.id);
      const albumTracks = details.tracks?.data || [];
      const firstPreview = albumTracks.find((track) => track.preview);
      if (!firstPreview)
        throw new Error("Este álbum não possui prévias disponíveis.");
      playTrack({ ...firstPreview, album: details.album || details });
    } catch (error) {
      setAlbumErrors((current) => ({
        ...current,
        [item.id]: error.message || "Não foi possível carregar o álbum.",
      }));
    } finally {
      setAlbumLoading(null);
    }
  }

  useEffect(() => {
    try {
      localStorage.setItem("fiecfy-liked-tracks", JSON.stringify(likedTracks));
    } catch {
      setToast({
        message: "Não foi possível salvar as músicas curtidas neste navegador.",
        type: "error",
      });
    }
  }, [likedTracks]);

  useEffect(() => {
    const term = search.trim();
    if (term.length < 2) {
      let active = true;
      const clearTimeoutId = setTimeout(() => {
        if (!active) return;
        setTracks([]);
        setResultsFor("");
        setSearchError("");
        setLoadingTracks(false);
      }, 0);
      return () => {
        active = false;
        clearTimeout(clearTimeoutId);
      };
    }

    let active = true;
    const timeoutId = setTimeout(async () => {
      setLoadingTracks(true);
      setSearchError("");
      try {
        const [results, localResult] = await Promise.all([
          searchTracks(term),
          apiRequest(`/songs?search=${encodeURIComponent(term)}`, {
            auth: false,
          }).catch(() => ({ data: [] })),
        ]);
        const localTracks = localResult.data || [];
        if (active) {
          setTracks(
            results.map((track) => {
              const localTrack = localTracks.find(
                (song) =>
                  song.title?.trim().toLocaleLowerCase("pt-BR") ===
                    track.title?.trim().toLocaleLowerCase("pt-BR") &&
                  song.artist?.name?.trim().toLocaleLowerCase("pt-BR") ===
                    track.artist?.name?.trim().toLocaleLowerCase("pt-BR"),
              );
              const hasHighestInTheRoomAudio =
                track.title?.trim().toLocaleLowerCase("pt-BR") ===
                  "highest in the room" &&
                track.artist?.name?.trim().toLocaleLowerCase("pt-BR") ===
                  "travis scott";
              const audioBaseUrl = API_URL.replace(/\/api\/?$/, "");

              return {
                ...track,
                ...(localTrack?.audio_url && {
                  audio_url: localTrack.audio_url,
                }),
                ...(localTrack?.duration && { duration: localTrack.duration }),
                ...(hasHighestInTheRoomAudio && {
                  audio_url: `${audioBaseUrl}/audio/highest-in-the-room.mp3`,
                }),
              };
            }),
          );
          setResultsFor(term);
        }
      } catch (error) {
        if (active) {
          setTracks([]);
          setResultsFor(term);
          setSearchError(
            error.message || "Não foi possível realizar a pesquisa.",
          );
          setToast({
            message: error.message || "Não foi possível realizar a pesquisa.",
            type: "error",
          });
        }
      } finally {
        if (active) setLoadingTracks(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [search]);

  return (
    <div className="flex h-screen flex-col bg-black text-white">
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <Sidebar
          likedTracks={likedTracks}
          recentTracks={recentTracks}
          onRecentTrackClick={(track) => playTrack(track, recentTracks)}
          onLogout={onLogout}
          onHomeClick={() => {
            setShowLikedTracks(false);
            setSearch("");
          }}
          onLikedTracksClick={() => {
            setShowLikedTracks(true);
            setSearch("");
          }}
          onSearchClick={() => {
            const shouldOpen = !isSearchOpen;
            setIsSearchOpen(shouldOpen);
            if (shouldOpen)
              requestAnimationFrame(() => searchInputRef.current?.focus());
          }}
          onExploreClick={() => {
            setShowLikedTracks(false);
            setSearch("");
            document
              .getElementById("explorar-musicas")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        />

        <main className="min-h-0 flex-1 overflow-y-auto scrollbar-hidden rounded-lg bg-[radial-gradient(ellipse_at_top,_#0B3B78_0%,_#061A35_40%,_#020B18_75%,_#000000_100%)] m-2 p-6">
          <Header
            searchValue={search}
            onSearchChange={setSearch}
            searchInputRef={searchInputRef}
            isSearchOpen={isSearchOpen}
          />
          <PlaylistLibrary
            tracks={tracks}
            onPlay={(track, queue) => playTrack(track, queue)}
          />
          {showLikedTracks && search.trim().length < 2 ? (
            <section aria-labelledby="musicas-curtidas" className="mb-8">
              <h2 id="musicas-curtidas" className="mb-4 text-2xl font-bold">
                Músicas curtidas
              </h2>
              {likedTracks.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-zinc-300">
                  Você ainda não curtiu nenhuma música.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {likedTracks.map((track) => (
                    <TrackCard
                      key={track.id}
                      track={track}
                      isPlaying={playingTrack?.id === track.id && isPlaying}
                      onTogglePlay={() =>
                        playingTrack?.id === track.id
                          ? togglePlay()
                          : playTrack(track, likedTracks)
                      }
                      liked
                      playlists={playlists}
                      onAddToPlaylist={addTrackToPlaylist}
                      onToggleLike={() =>
                        setLikedTracks((current) =>
                          current.filter((item) => item.id !== track.id),
                        )
                      }
                    />
                  ))}
                </div>
              )}
            </section>
          ) : search.trim().length >= 2 ? (
            <section
              aria-live="polite"
              aria-labelledby="resultados-bluefy"
              className="mb-8"
            >
              <h2 id="resultados-bluefy" className="mb-4 text-2xl font-bold">
                Resultados para “{search.trim()}”
              </h2>
              {searchError && (
                <p role="status" className="mb-4 text-sm text-amber-300">
                  {searchError}
                </p>
              )}
              {isSearchLoading && (
                <div
                  aria-label="Carregando músicas"
                  className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {Array.from({ length: 6 }, (_, index) => (
                    <div
                      key={`skeleton-${index}`}
                      className="flex animate-pulse gap-4 rounded-2xl border border-white/10 bg-white/5 p-4"
                    >
                      <div className="h-20 w-20 shrink-0 rounded-xl bg-white/10" />
                      <div className="flex flex-1 flex-col gap-3 py-2">
                        <div className="h-4 w-3/4 rounded bg-white/10" />
                        <div className="h-3 w-1/2 rounded bg-white/10" />
                        <div className="h-3 w-2/3 rounded bg-white/10" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {!isSearchLoading && !searchError && tracks.length === 0 && (
                <p className="rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-zinc-300">
                  Nenhuma música encontrada. Tente outro nome ou artista.
                </p>
              )}
              {!isSearchLoading && tracks.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {tracks.map((track) => (
                    <TrackCard
                      key={track.id}
                      track={track}
                      isPlaying={playingTrack?.id === track.id && isPlaying}
                      onTogglePlay={() =>
                        playingTrack?.id === track.id
                          ? togglePlay()
                          : playTrack(track, tracks)
                      }
                      liked={likedTracks.some((item) => item.id === track.id)}
                      playlists={playlists}
                      onAddToPlaylist={addTrackToPlaylist}
                      onToggleLike={() =>
                        setLikedTracks((current) =>
                          current.some((item) => item.id === track.id)
                            ? current.filter((item) => item.id !== track.id)
                            : [...current, track],
                        )
                      }
                    />
                  ))}
                </div>
              )}
            </section>
          ) : (
            <>
              <h2 className="mb-6 text-2xl font-bold">
                Seja bem-vindo
                {user?.name ? `, ${user.name.trim().split(/\s+/)[0]}` : ""}!
              </h2>
              {completeTracks.length > 0 && (
                <section aria-labelledby="faixas-completas" className="mb-8">
                  <h3
                    id="faixas-completas"
                    className="mb-4 text-lg font-bold sm:text-xl"
                  >
                    Faixas completas
                  </h3>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
                    {completeTracks.map((track) => (
                      <PlaylistCard
                        key={track.id}
                        id={`complete-track-${track.id}`}
                        title={track.title}
                        description={`Música • ${track.artist?.name || "Artista desconhecido"}`}
                        imgurl={
                          getCover(track.album) ||
                          track.artist?.picture_medium ||
                          track.artist?.picture
                        }
                        isLoading={false}
                        playLabel="Tocar faixa completa"
                        onPlay={() => playTrack(track, completeTracks)}
                      />
                    ))}
                  </div>
                </section>
              )}
              {artists.length > 0 && (
                <section aria-labelledby="artistas-populares" className="mb-8">
                  <h3
                    id="artistas-populares"
                    className="mb-4 text-lg font-bold sm:text-xl"
                  >
                    Artistas populares
                  </h3>
                  <div className="relative">
                    <div
                      ref={artistsListRef}
                      className="flex gap-5 overflow-x-auto pb-3 scrollbar-hidden scroll-smooth"
                    >
                      {artists.map((artist) => (
                        <article
                          key={artist.id}
                          className="w-28 shrink-0 text-center"
                        >
                          <img
                            src={artist.picture_medium || artist.picture}
                            alt={artist.name}
                            loading="lazy"
                            className="mx-auto h-24 w-24 rounded-full object-cover shadow-lg"
                          />
                          <p className="mt-3 truncate text-sm font-medium">
                            {artist.name}
                          </p>
                        </article>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        artistsListRef.current?.scrollBy({
                          left: -280,
                          behavior: "smooth",
                        })
                      }
                      aria-label="Ver artistas anteriores"
                      className="absolute left-0 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-slate-950/80 px-3 py-2 text-xl shadow-lg backdrop-blur hover:bg-blue-900/90"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        artistsListRef.current?.scrollBy({
                          left: 280,
                          behavior: "smooth",
                        })
                      }
                      aria-label="Ver mais artistas"
                      className="absolute right-0 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-slate-950/80 px-3 py-2 text-xl shadow-lg backdrop-blur hover:bg-blue-900/90"
                    >
                      ›
                    </button>
                  </div>
                </section>
              )}
              <section aria-labelledby="albuns" className="mb-8">
                <h3 id="albuns" className="mb-4 text-lg font-bold sm:text-xl">
                  Álbuns
                </h3>
                <div className="relative" id="explorar-musicas">
                  {filteredPlaylists.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        albumsListRef.current?.scrollBy({
                          left: -280,
                          behavior: "smooth",
                        })
                      }
                      aria-label="Ver albuns anteriores"
                      className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 bg-slate-950/80 px-3 py-2 text-xl shadow-lg backdrop-blur hover:bg-blue-900/90"
                    >
                      ‹
                    </button>
                  )}
                  <div
                    ref={albumsListRef}
                    className="flex gap-4 overflow-x-auto pb-3 scrollbar-hidden scroll-smooth"
                  >
                    {filteredPlaylists.map((item) => (
                      <div
                        key={`${item.id}-${item.title}`}
                        className="w-40 shrink-0 sm:w-52"
                      >
                        <PlaylistCard
                          description={item.description}
                          title={item.title}
                          imgurl={item.imgurl}
                          id={`album-${item.id}`}
                          isLoading={albumLoading === item.id}
                          error={albumErrors[item.id]}
                          onPlay={() => playAlbumPreview(item)}
                        />
                      </div>
                    ))}
                    {filteredPlaylists.length === 0 && (
                      <p className="w-full text-zinc-400">
                        Nenhum resultado encontrado para {search}.
                      </p>
                    )}
                  </div>
                  {filteredPlaylists.length > 0 && (
                    <button
                      type="button"
                      onClick={() =>
                        albumsListRef.current?.scrollBy({
                          left: 280,
                          behavior: "smooth",
                        })
                      }
                      aria-label="Ver mais albuns"
                      className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-white/15 bg-slate-950/80 px-3 py-2 text-xl shadow-lg backdrop-blur hover:bg-blue-900/90"
                    >
                      ›
                    </button>
                  )}
                </div>{" "}
              </section>
            </>
          )}
        </main>
      </div>
      <Player />
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}

function TrackCard({
  track,
  liked,
  onToggleLike,
  isPlaying,
  onTogglePlay,
  playlists = [],
  onAddToPlaylist,
}) {
  const cover = getCover(track.album);
  const [showPlaylists, setShowPlaylists] = useState(false);

  return (
    <article className="min-w-0 overflow-hidden rounded-2xl border border-white/10 bg-slate-950/55 p-4 transition hover:border-sky-400/40 hover:bg-slate-900">
      <div className="flex min-w-0 items-center gap-4">
        {cover ? (
          <img
            src={cover}
            alt={`Capa do álbum ${track.album?.title || "sem título"}`}
            loading="lazy"
            className="h-20 w-20 shrink-0 rounded-xl object-cover"
          />
        ) : (
          <div
            aria-label="Capa indisponível"
            className="grid h-20 w-20 shrink-0 place-items-center rounded-xl bg-white/10 text-2xl text-zinc-400"
          >
            ♫
          </div>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold">
            {track.title_short || track.title}
          </h3>
          <p className="truncate text-sm text-zinc-300">
            {track.artist?.name || "Artista indisponível"}
          </p>
          <p className="truncate text-xs text-zinc-500">
            {track.album?.title || "Álbum indisponível"}
          </p>
        </div>
        <span className="shrink-0 text-xs tabular-nums text-zinc-400">
          {formatDuration(track.duration)}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-1 border-t border-white/10 pt-3 sm:gap-2">
        {track.audio_url || track.preview ? (
          <>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={
                isPlaying
                  ? `Pausar ${track.title}`
                  : `${track.audio_url ? "Tocar faixa completa" : "Tocar prévia"} de ${track.title}`
              }
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-blue-500 text-white transition hover:bg-blue-400"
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
            <span className="flex-1 text-xs text-zinc-400">
              {track.audio_url
                ? "Tocar faixa completa"
                : "Prévia de 30 segundos"}
            </span>
          </>
        ) : (
          <span className="flex-1 text-xs text-zinc-500">
            Prévia indisponível
          </span>
        )}
        <button
          type="button"
          aria-label={
            liked ? `Descurtir ${track.title}` : `Curtir ${track.title}`
          }
          aria-pressed={liked}
          onClick={onToggleLike}
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border text-xl transition ${liked ? "border-rose-400/40 bg-rose-500/15 text-rose-300" : "border-white/10 text-slate-300 hover:bg-white/10 hover:text-white"}`}
        >
          <span aria-hidden="true">{liked ? "\u2665" : "\u2661"}</span>
        </button>
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowPlaylists((value) => !value)}
            aria-expanded={showPlaylists}
            className="min-h-10 rounded-full border border-white/10 px-3 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
          >
            Adicionar à playlist
          </button>
          {showPlaylists && (
            <div className="absolute bottom-full right-0 z-30 mb-2 max-h-48 w-52 overflow-y-auto rounded-lg border border-white/10 bg-[#102744] p-1 shadow-xl">
              {playlists.length ? (
                playlists.map((playlist) => (
                  <button
                    key={playlist.id}
                    type="button"
                    onClick={() => {
                      onAddToPlaylist?.(track, playlist);
                      setShowPlaylists(false);
                    }}
                    className="block w-full truncate rounded px-3 py-2 text-left text-sm text-white hover:bg-blue-500/20"
                  >
                    {playlist.name}
                  </button>
                ))
              ) : (
                <p className="px-3 py-2 text-xs text-zinc-400">
                  Nenhuma playlist disponível
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export default Home;
