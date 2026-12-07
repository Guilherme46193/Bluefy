import { FaSpotify } from "react-icons/fa";
import SearchBar from "./SearchBar";

function Header({ searchValue, onSearchChange, searchInputRef, isSearchOpen }) {
  return (
    <header className="sticky top-0 z-10 mb-8 flex min-h-20 flex-col items-stretch gap-3 border-b border-white/10 bg-[#071426]/85 px-4 py-3 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:px-6 sm:py-4">
      <div className="flex min-w-0 items-center gap-3">
        <FaSpotify className="h-10 w-10 shrink-0 text-blue-500" />
        <div>
          <p className="text-sm font-bold tracking-wide text-white">Bluefy</p>
          <p className="text-xs text-zinc-400">Seu app de músicas</p>
        </div>
      </div>

      <div className="flex min-w-0 justify-center sm:flex-1">
        {isSearchOpen && (
          <div className="w-full max-w-md">
            <SearchBar
              value={searchValue}
              onChange={onSearchChange}
              inputRef={searchInputRef}
            />
          </div>
        )}
      </div>
    </header>
  );
}

export default Header;
