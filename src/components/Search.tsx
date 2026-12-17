import { useLanguage } from "../contexts/LanguageContext";
import { useRef } from "react";

interface SearchProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
}

const Search = ({ searchTerm, setSearchTerm }: SearchProps) => {
  const { t } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="search mt-0 py-0">
      <div>
        <img src={`${import.meta.env.BASE_URL}search.svg`} alt="" />
        <input
          ref={inputRef}
          className="py-3"
          name="Search placeholder"
          type="text"
          maxLength={150}
          placeholder={t.search}
          aria-label={t.search}
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
        />
        {searchTerm && (
          <button
            type="button"
            aria-label={t.clear}
            className="absolute right-0 grid size-9 cursor-pointer place-items-center rounded-full text-[#AB8BFF] hover:bg-white/5"
            onClick={() => {
              setSearchTerm("");
              inputRef.current?.focus();
            }}
          >
            <svg aria-hidden="true" className="size-5" viewBox="0 0 20 20" fill="none">
              <path d="M4 4l12 12M16 4 4 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default Search;
