import type { FilterConfig } from "../../types/index";

type Props<T extends string | number> = {
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: FilterConfig<T>[];
};

export const FilterBar = <T extends string | number>({
  searchValue,
  onSearchChange,
  filters = [],
}: Props<T>) => {
  return (
    <div className="flex gap-3 mb-4">
      {/* Search */}
      <input
        type="text"
        value={searchValue}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Tìm kiếm..."
        className="px-3 py-2 border rounded w-64"
      />

      {/* Filters */}
      {filters.map((f) =>
        f.multiple ? (
          <div key={f.name} className="flex gap-3 items-center">
            <span className="font-medium">{f.name}:</span>

            {f.options.map((opt) => (
              <label key={opt.value} className="flex items-center gap-1">
                <input
                  type="checkbox"
                  checked={f.value.includes(opt.value)}
                  onChange={(e) => {
                    if (e.target.checked) {
                      f.onChange([...f.value, opt.value]);
                    } else {
                      f.onChange(f.value.filter((v) => v !== opt.value));
                    }
                  }}
                />
                {opt.label}
              </label>
            ))}
          </div>
        ) : (
          <select
            key={f.name}
            value={f.value}
            onChange={(e) => f.onChange(e.target.value as T)}
            className="px-3 py-2 border rounded"
          >
            <option value="">Tất cả {f.name}</option>
            {f.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )
      )}
    </div>
  );
};
