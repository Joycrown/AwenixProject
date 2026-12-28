import { FormEvent, useState } from "react";
import { RiSearch2Line } from "react-icons/ri";
import { useLocation, useNavigate } from "react-router-dom";

function SearchForm({ className }: { className: string }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [search, setSearch] = useState("");

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    if (!search.trim()) return;

    navigate(`/account/products?q=${encodeURIComponent(search.trim())}`, {
      replace: pathname === "/account/products",
    });
    setSearch("");
  };

  return (
    <form className={`relative flex items-center w-full ${className}`} onSubmit={handleSearch}>
      <input
        className="p-2.5 pr-9 w-full text-xs rounded outline-none bg-default-800"
        type="text"
        name="searchbar"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="What are you looking for?"
      />
      <button className="absolute right-2.5" type="submit" aria-label="Search">
        <RiSearch2Line size="1rem" />
      </button>
    </form>
  );
}

export default SearchForm;
