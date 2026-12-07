import { useState } from "react";

function SearchBar({
  value,
  onChange,
  placeholder = "O que você quer ouvir?",
  inputRef,
}) {
  const [internalValue, setInternalValue] = useState("");
  const isControlled = value !== undefined;
  const searchValue = isControlled ? value : internalValue;

  function handleChange(event) {
    const nextValue = event.target.value;
    if (!isControlled) setInternalValue(nextValue);
    onChange?.(nextValue);
  }

  return (
    <label className="flex w-full max-w-md items-center gap-3 rounded-full bg-zinc-800 px-4 py-2 text-zinc-400 transition-colors focus-within:bg-zinc-700 focus-within:text-white">
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        className="h-5 w-5 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m16 16 4 4" />
      </svg>
      <input
        ref={inputRef}
        id="buscar"
        type="search"
        value={searchValue}
        onChange={handleChange}
        placeholder={placeholder}
        aria-label="Pesquisar músicas e álbuns"
        className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-zinc-400"
      />
    </label>
  );
}

export default SearchBar;
