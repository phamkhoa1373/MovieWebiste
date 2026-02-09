import type { ChangeEvent } from "react";

type SearchBarProps = {
  onSearch: (value: string) => void;
};

export function SearchBar({ onSearch }: SearchBarProps) {
  return (
    <input
      type="text"
      placeholder="Search movies..."
      className="w-full p-3 border rounded-xl shadow-sm"
      onChange={(e: ChangeEvent<HTMLInputElement>) => onSearch(e.target.value)}
    />
  );
}
