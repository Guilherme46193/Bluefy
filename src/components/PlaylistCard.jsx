function PlaylistCard({
  id,
  title,
  description,
  imgurl,
  onPlay,
  isLoading = false,
  error = "",
  playLabel = "Ouvir prévia do álbum",
}) {
  return (
    <article
      id={id}
      className="group min-w-0 rounded-2xl border border-white/10 bg-slate-950/55 p-3 transition duration-200 hover:-translate-y-1 hover:border-sky-400/40 hover:bg-slate-900 hover:shadow-xl hover:shadow-sky-950/30 sm:p-4"
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-slate-800">
        {imgurl ? (
          <img
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
            src={imgurl}
            alt={`Capa de ${title}`}
            loading="lazy"
          />
        ) : (
          <div
            className="grid h-full place-items-center text-4xl text-slate-500"
            aria-hidden="true"
          >
            ♫
          </div>
        )}
      </div>
      <div className="min-w-0 pt-3">
        <h4 className="truncate font-semibold text-white" title={title}>
          {title}
        </h4>
        <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-400 sm:text-sm">
          {description}
        </p>
        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={onPlay}
            disabled={isLoading}
            aria-label={`${isLoading ? "Carregando" : playLabel} ${title}`}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-500 text-white transition hover:bg-blue-400 disabled:cursor-wait disabled:opacity-60"
            title={playLabel}
          >
            <span aria-hidden="true">{isLoading ? "…" : "▶︎"}</span>
          </button>
          <span
            role={error ? "status" : undefined}
            className={`min-w-0 text-xs ${error ? "text-amber-300" : "text-slate-400"}`}
          >
            {error || (isLoading ? "Carregando…" : playLabel)}
          </span>
        </div>
      </div>
    </article>
  );
}

export default PlaylistCard;
