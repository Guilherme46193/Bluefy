import { useEffect, useState } from "react";
import { apiRequest } from "../services/bluefyApi";
import Swal from "sweetalert2";

function HomeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-6 w-6 fill-current"
    >
      <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-6 w-6 fill-none stroke-current stroke-[2.2]"
    >
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 5 5" />
    </svg>
  );
}

function LibraryIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="h-6 w-6 fill-none stroke-current stroke-2"
    >
      <path d="M4 4v16M9 4v16M14 4v16M19 4v16" />
    </svg>
  );
}

function Sidebar({
  onHomeClick,
  onSearchClick,
  onExploreClick,
  likedTracks = [],
  onLikedTracksClick,
  recentTracks = [],
  onRecentTrackClick,
  onLogout,
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [isCreatingPlaylist, setIsCreatingPlaylist] = useState(false);
  const [playlistName, setPlaylistName] = useState("");
  const [isSavingPlaylist, setIsSavingPlaylist] = useState(false);
  const [playlistError, setPlaylistError] = useState("");
  const [playlists, setPlaylists] = useState([]);
  const [playlistsExpanded, setPlaylistsExpanded] = useState(true);

  async function loadPlaylists() {
    try {
      const result = await apiRequest("/playlists");
      setPlaylists(result.data || []);
    } catch {
      setPlaylists([]);
    }
  }

  useEffect(() => {
    loadPlaylists();
    window.addEventListener("playlists:updated", loadPlaylists);
    return () => window.removeEventListener("playlists:updated", loadPlaylists);
  }, []);

  async function createPlaylist(event) {
    event.preventDefault();
    const name = playlistName.trim();
    if (!name || isSavingPlaylist) return;

    setIsSavingPlaylist(true);
    setPlaylistError("");
    try {
      const result = await apiRequest("/playlists", {
        method: "POST",
        body: { name },
      });
      setPlaylistName("");
      setIsCreatingPlaylist(false);
      window.dispatchEvent(
        new CustomEvent("playlists:updated", { detail: result.data }),
      );
      window.dispatchEvent(
        new CustomEvent("playlist:selected", { detail: result.data }),
      );
    } catch (error) {
      const message = error.message || "Não foi possível criar a playlist.";
      setPlaylistError(message);
      Swal.fire({
        title: "Não foi possível criar a playlist",
        text: message,
        icon: "error",
        confirmButtonText: "Entendi",
        background: "#071426",
        color: "#ffffff",
        confirmButtonColor: "#3b82f6",
        cancelButtonColor: "#334155",
      });
    } finally {
      setIsSavingPlaylist(false);
    }
  }

  return (
    <aside className="m-2 mr-0 flex min-h-0 w-56 min-w-0 shrink-0 flex-col gap-2 rounded-xl bg-[#071426] p-2 text-white lg:w-64 max-md:w-20 max-md:items-center max-md:px-2">
      <nav
        aria-label="Navegação principal"
        className="flex flex-col gap-1 rounded-lg bg-[#0B1B30] p-2"
      >
        <button
          type="button"
          onClick={onHomeClick}
          aria-current="page"
          className="group flex items-center gap-4 rounded-md px-3 py-3 text-left text-sm font-semibold text-white transition-colors hover:bg-blue-500/15 max-md:justify-center max-md:px-2"
        >
          <span className="text-white">
            <HomeIcon />
          </span>
          <span className="max-md:hidden">Início</span>
        </button>
        <button
          type="button"
          onClick={onSearchClick}
          className="group flex w-full items-center gap-4 rounded-md px-3 py-3 text-left text-sm font-semibold text-zinc-400 transition-colors hover:bg-blue-500/15 hover:text-white max-md:justify-center max-md:px-2"
        >
          <span>
            <SearchIcon />
          </span>
          <span className="max-md:hidden">Buscar</span>
        </button>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPlaylistsExpanded((value) => !value)}
            aria-expanded={playlistsExpanded}
            className="group flex min-w-0 flex-1 items-center gap-4 rounded-md px-3 py-3 text-left text-sm font-semibold text-zinc-400 transition-colors hover:bg-blue-500/15 hover:text-white max-md:justify-center max-md:px-2"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="h-6 w-6 shrink-0 fill-current"
            >
              <path d="M12 3v12.2a3.5 3.5 0 1 1-2-3.16V6l10-2v11.2a3.5 3.5 0 1 1-2-3.16V3.6z" />
            </svg>
            <span className="max-md:hidden">Playlists</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsCreatingPlaylist((value) => !value);
              setPlaylistError("");
            }}
            aria-label="Criar playlist"
            aria-expanded={isCreatingPlaylist}
            title="Criar playlist"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md text-xl text-zinc-400 transition hover:bg-blue-500/15 hover:text-white"
          >
            +
          </button>
        </div>
        {playlistsExpanded && (
          <ul
            aria-label="Playlists criadas"
            className="max-h-40 overflow-y-auto scrollbar-hidden px-2 pb-2 max-md:hidden"
          >
            {playlists.map((playlist) => (
              <li key={playlist.id}>
                <button
                  type="button"
                  onClick={() =>
                    window.dispatchEvent(
                      new CustomEvent("playlist:selected", {
                        detail: playlist,
                      }),
                    )
                  }
                  title={playlist.name}
                  className="w-full truncate rounded-md px-3 py-2 text-left text-sm text-zinc-400 hover:bg-blue-500/15 hover:text-white"
                >
                  {playlist.name}
                </button>
              </li>
            ))}
            {playlists.length === 0 && (
              <li className="px-3 py-2 text-xs text-zinc-500">
                Nenhuma playlist ainda
              </li>
            )}
          </ul>
        )}
        {isCreatingPlaylist && (
          <form
            onSubmit={createPlaylist}
            className="mx-2 mb-1 rounded-lg border border-white/10 bg-[#102744] p-3 max-md:fixed max-md:bottom-24 max-md:left-3 max-md:right-3 max-md:z-50 max-md:mx-auto max-md:mb-0 max-md:max-w-sm max-md:shadow-2xl"
          >
            <label
              htmlFor="sidebar-playlist-name"
              className="mb-2 block text-xs font-semibold text-zinc-200"
            >
              Nova playlist
            </label>
            <input
              id="sidebar-playlist-name"
              autoFocus
              value={playlistName}
              onChange={(event) => setPlaylistName(event.target.value)}
              maxLength={100}
              placeholder="Ex.: Favoritas"
              className="min-h-10 w-full rounded-md border border-white/10 bg-[#071426] px-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-blue-400"
            />
            {playlistError && (
              <p role="alert" className="mt-2 text-xs text-rose-300">
                {playlistError}
              </p>
            )}
            <div className="mt-3 flex gap-2">
              <button
                type="submit"
                disabled={!playlistName.trim() || isSavingPlaylist}
                className="min-h-9 flex-1 rounded-md bg-blue-500 px-3 text-xs font-bold text-white transition hover:bg-blue-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSavingPlaylist ? "Criando..." : "Criar"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsCreatingPlaylist(false);
                  setPlaylistError("");
                }}
                className="min-h-9 rounded-md px-3 text-xs font-semibold text-zinc-300 transition hover:bg-white/10"
              >
                Cancelar
              </button>
            </div>
          </form>
        )}
      </nav>

      <section
        aria-label="Sua biblioteca"
        className="flex min-h-0 flex-1 flex-col rounded-lg bg-[#0B1B30]"
      >
        <div className="flex items-center justify-between px-4 py-4 max-md:justify-center max-md:px-2">
          <button
            type="button"
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-3 text-sm font-semibold text-zinc-400 transition-colors hover:text-white max-md:justify-center"
            aria-label="Mostrar ou ocultar biblioteca"
          >
            <span>
              <LibraryIcon />
            </span>
            <span className="max-md:hidden">Sua biblioteca</span>
          </button>
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={
              isExpanded ? "Recolher biblioteca" : "Expandir biblioteca"
            }
            className="rounded-full px-2 py-1 text-xl leading-none text-zinc-400 transition hover:bg-white/10 hover:text-white max-md:hidden"
          >
            {isExpanded ? "−" : "+"}
          </button>
        </div>

        {isExpanded && (
          <>
            <div className="mx-3 mb-3 rounded-lg bg-[#102744] p-4 max-md:hidden">
              <p className="text-sm font-semibold">Crie sua coleção</p>
              <p className="mt-1 text-xs text-zinc-400">
                Seus álbuns favoritos, sempre por perto.
              </p>
              <button
                type="button"
                onClick={onExploreClick}
                className="mt-4 rounded-full bg-white px-4 py-2 text-xs font-bold text-black transition hover:scale-105"
              >
                Explorar músicas
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto scrollbar-hidden px-2 pb-3">
              <p className="px-2 pb-2 pt-1 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500 max-md:hidden">
                Recentes
              </p>
              <ul className="space-y-1">
                <li>
                  <button
                    type="button"
                    onClick={onLikedTracksClick}
                    title="Músicas curtidas"
                    className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-blue-500/15"
                  >
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded bg-linear-to-br from-rose-500 to-purple-700 text-xl text-white shadow-md max-md:h-9 max-md:w-9">
                      ♥
                    </span>
                    <span className="min-w-0 max-md:hidden">
                      <span className="block truncate text-sm font-medium text-zinc-100">
                        Músicas curtidas
                      </span>
                      <span className="mt-1 block truncate text-xs text-zinc-400">
                        {likedTracks.length} músicas
                      </span>
                    </span>
                  </button>
                </li>
                {recentTracks.map((track) => (
                  <li key={track.id}>
                    <button
                      type="button"
                      onClick={() => onRecentTrackClick?.(track)}
                      title={`${track.title} — ${track.artist?.name || "Artista"}`}
                      className="flex w-full items-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-blue-500/15"
                    >
                      <img
                        src={
                          track.album?.cover_small ||
                          track.album?.cover_medium ||
                          ""
                        }
                        alt=""
                        className="h-11 w-11 shrink-0 rounded object-cover shadow-md max-md:h-9 max-md:w-9"
                      />
                      <span className="min-w-0 max-md:hidden">
                        <span className="block truncate text-sm font-medium text-zinc-100">
                          {track.title_short || track.title}
                        </span>
                        <span className="mt-1 block truncate text-xs text-zinc-400">
                          {track.artist?.name || "Artista indisponível"}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </section>
      <button
        type="button"
        onClick={onLogout}
        title="Sair"
        className="flex items-center gap-4 rounded-lg bg-[#0B1B30] px-4 py-3 text-left text-sm font-semibold text-zinc-300 transition-colors hover:bg-red-500/15 hover:text-red-300 max-md:justify-center max-md:px-2"
      >
        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className="h-6 w-6 fill-none stroke-current stroke-2"
        >
          <path
            d="M10 17l5-5-5-5M15 12H3m9-8h6a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="max-md:hidden">Sair</span>
      </button>
    </aside>
  );
}

export default Sidebar;
