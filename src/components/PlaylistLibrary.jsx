import { useEffect, useState } from "react";
import { apiRequest } from "../services/bluefyApi";
import Swal from "sweetalert2";

const alertOptions = {
  background: "#071426",
  color: "#ffffff",
  confirmButtonColor: "#3b82f6",
  cancelButtonColor: "#334155",
};

export default function PlaylistLibrary({ tracks = [], onPlay }) {
  const [selected, setSelected] = useState(null);
  const [songs, setSongs] = useState([]);
  const [name, setName] = useState("");
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");

  function showError(message) {
    setError(message);
    Swal.fire({
      ...alertOptions,
      title: "Ops!",
      text: message,
      icon: "error",
      confirmButtonText: "Entendi",
    });
  }

  async function openPlaylist(playlist) {
    setSelected(playlist);
    try {
      const result = await apiRequest(`/playlists/${playlist.id}/songs`);
      setSongs(result.data || []);
    } catch (e) {
      showError(e.message);
    }
  }

  useEffect(() => {
    const handlePlaylistSelected = (event) => openPlaylist(event.detail);
    window.addEventListener("playlist:selected", handlePlaylistSelected);
    return () =>
      window.removeEventListener("playlist:selected", handlePlaylistSelected);
  }, []);

  async function updatePlaylist(event) {
    event.preventDefault();
    if (!selected || !name.trim()) return;
    try {
      await apiRequest(`/playlists/${selected.id}`, {
        method: "PATCH",
        body: { name: name.trim() },
      });
      setSelected({ ...selected, name: name.trim() });
      setEditing(false);
      window.dispatchEvent(new CustomEvent("playlists:updated"));
    } catch (e) {
      showError(e.message);
    }
  }

  async function deletePlaylist() {
    if (!selected) return;
    const { isConfirmed } = await Swal.fire({
      ...alertOptions,
      title: "Excluir playlist?",
      text: `Deseja excluir a playlist "${selected.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Sim, excluir",
      cancelButtonText: "Cancelar",
      reverseButtons: true,
    });
    if (!isConfirmed) return;
    try {
      await apiRequest(`/playlists/${selected.id}`, { method: "DELETE" });
      setSelected(null);
      setSongs([]);
      window.dispatchEvent(new CustomEvent("playlists:updated"));
    } catch (e) {
      showError(e.message);
    }
  }

  async function addTrack(track) {
    if (!selected) {
      showError("Escolha uma playlist antes de adicionar músicas.");
      return;
    }
    try {
      await apiRequest(`/playlists/${selected.id}/songs`, {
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
            cover:
              track.album?.cover_xl ||
              track.album?.cover_big ||
              track.album?.cover_medium ||
              track.album?.cover,
          },
        },
      });
      await openPlaylist(selected);
      setError("");
    } catch (e) {
      showError(e.message);
    }
  }

  async function removeTrack(song) {
    try {
      await apiRequest(`/playlists/${selected.id}/songs/${song.id}`, {
        method: "DELETE",
      });
      await openPlaylist(selected);
    } catch (e) {
      showError(e.message);
    }
  }

  function closePlaylist() {
    setSelected(null);
    setSongs([]);
    setError("");
    setEditing(false);
  }

  if (!selected) return null;

  return (
    <section
      id="bluefy-playlists"
      aria-labelledby="bluefy-playlists-title"
      className="mb-8 rounded-2xl border border-white/10 bg-[#071426]/85 p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-blue-300">
            Sua biblioteca
          </p>
          <h2 id="bluefy-playlists-title" className="mt-2 text-2xl font-bold">
            {selected.name}
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            Gerencie músicas desta playlist.
          </p>
        </div>
      </div>
      <button
        type="button"
        onClick={closePlaylist}
        aria-label="Fechar playlist"
        title="Fechar"
        className="float-right -mt-16 grid h-10 w-10 place-items-center rounded-full text-xl text-slate-300 transition hover:bg-white/10 hover:text-white"
      >
        ×
      </button>
      {error && (
        <p
          role="alert"
          className="mt-4 rounded-lg border border-rose-400/20 bg-rose-400/10 p-3 text-sm text-rose-200"
        >
          {error}
        </p>
      )}
      {selected && (
        <div className="mt-6 border-t border-white/10 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {editing ? (
              <form onSubmit={updatePlaylist} className="flex gap-2">
                <label className="sr-only" htmlFor="edit-playlist-name">
                  Novo nome
                </label>
                <input
                  id="edit-playlist-name"
                  autoFocus
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  className="min-h-11 rounded-lg border border-white/15 bg-black/30 px-3 text-sm outline-none focus:border-blue-400"
                />
                <button className="min-h-11 rounded-lg bg-blue-500 px-3 text-sm font-semibold">
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                  }}
                  className="min-h-11 rounded-lg px-3 text-sm text-slate-300 hover:bg-white/10"
                >
                  Cancelar
                </button>
              </form>
            ) : (
              <div>
                <h3 className="text-lg font-semibold">{selected.name}</h3>
                <p className="text-xs text-slate-400">{songs.length} músicas</p>
              </div>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  setName(selected.name);
                  setEditing(true);
                }}
                className="min-h-10 rounded-lg px-3 text-sm text-slate-300 hover:bg-white/10"
              >
                Editar
              </button>
              <button
                onClick={deletePlaylist}
                className="min-h-10 rounded-lg px-3 text-sm text-rose-300 hover:bg-rose-400/10"
              >
                Excluir
              </button>
            </div>
          </div>
          {songs.length > 0 && (
            <ul className="mt-4 divide-y divide-white/10">
              {songs.map((song) => (
                <li key={song.id} className="flex items-center gap-3 py-3">
                  <img
                    src={song.album?.cover_small || song.album?.cover || ""}
                    alt=""
                    className="h-11 w-11 rounded object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{song.title}</p>
                    <p className="truncate text-xs text-slate-400">
                      {song.artist?.name || "Artista desconhecido"} ·{" "}
                      {song.album?.title || "Álbum desconhecido"}
                    </p>
                  </div>
                  <button
                    onClick={() => onPlay?.(song, songs)}
                    disabled={!song.preview && !song.audio_url}
                    aria-label={`Reproduzir ${song.title}`}
                    className="min-h-10 rounded-lg px-3 text-sm text-blue-300 hover:bg-blue-500/10 disabled:opacity-40"
                  >
                    Reproduzir
                  </button>
                  <button
                    onClick={() => removeTrack(song)}
                    aria-label={`Remover ${song.title} da playlist`}
                    className="min-h-10 rounded-lg px-3 text-sm text-rose-300 hover:bg-rose-400/10"
                  >
                    Remover
                  </button>
                </li>
              ))}
            </ul>
          )}
          <h4 className="mt-5 text-sm font-semibold text-slate-200">
            Adicionar resultados da busca
          </h4>
          {tracks.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">
              Pesquise uma música no Deezer para adicioná-la à playlist.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-white/10">
              {tracks.slice(0, 8).map((track) => (
                <li key={track.id} className="flex items-center gap-3 py-3">
                  <img
                    src={
                      track.album?.cover_small ||
                      track.album?.cover_medium ||
                      ""
                    }
                    alt=""
                    className="h-10 w-10 rounded object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{track.title}</p>
                    <p className="truncate text-xs text-slate-400">
                      {track.artist?.name}
                    </p>
                  </div>
                  <button
                    onClick={() => addTrack(track)}
                    className="min-h-10 rounded-lg bg-white/10 px-3 text-sm font-medium hover:bg-blue-500/20"
                  >
                    Adicionar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
