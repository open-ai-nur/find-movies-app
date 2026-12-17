import { useLanguage } from "../contexts/LanguageContext";
import type { SortOption } from "../types"
import { SORT_OPTIONS } from "../services/tmdb-api"

interface SortControlsProps {
  sortBy: SortOption;
  onSortChange: (value: SortOption) => void;
  disabled: boolean;
}

const SORT_BUTTONS: { key: SortOption; label: "popular" | "rated" | "newest" }[] = [
  { key: SORT_OPTIONS.POPULAR, label: "popular" },
  { key: SORT_OPTIONS.TOP_RATED, label: "rated" },
  { key: SORT_OPTIONS.NEWEST, label: "newest" },
];

const SortControls = ({ sortBy, onSortChange, disabled }: SortControlsProps) => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-wrap gap-2">
      {SORT_BUTTONS.map(({ key, label }) => (
        <button type="button"
          key={key}
          onClick={() => onSortChange(key)}
          disabled={disabled}
          className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all duration-200 cursor-pointer
            ${sortBy === key
              ? "bg-light-100/15 text-light-100 border-light-100/30 shadow-sm"
              : "bg-transparent text-gray-100/60 border-white/10 hover:border-white/20 hover:text-gray-100"
            }
            ${disabled ? "opacity-40 pointer-events-none" : ""}
          `}
        >
          {t[label]}
        </button>
      ))}
    </div>
  );
};

export default SortControls;