
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useSearch } from "../context/SearchContext";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const { search, setSearch } = useSearch();

  const links = [
    { name: "Home", href: "/" },
    { name: "Collections", href: "/#categories" },
    { name: "Discover", href: "/#collection" },
    { name: "Contact", href: "/#enquiry" },
  ];

  function handleSearch(value) {
    setSearch(value);

    if (value.trim()) {
      window.location.hash = "collection";
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-[#F8F5EF]/95 backdrop-blur-xl border-b border-[#064E3B]/10">

      <div className="max-w-[1440px] mx-auto px-5 md:px-10">

        <div className="h-[82px] flex items-center justify-between">

          {/* BRAND */}
          <Link to="/" className="flex flex-col leading-none">
            <span className="text-[23px] md:text-[29px] tracking-[4px] font-serif text-[#064E3B]">
              VELVET TOUCH
            </span>

            <span className="text-[8px] tracking-[3px] text-[#A58A57] text-center mt-2">
              BEAUTY, THOUGHTFULLY SELECTED.
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden md:flex items-center gap-10">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                className="text-[10px] uppercase tracking-[2px] text-[#343C36] hover:text-[#A58A57] transition-colors duration-300"
              >
                {link.name}
              </a>
            ))}
          </nav>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-5">

            {/* SEARCH BUTTON */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              aria-label="Open search"
              className="text-[#064E3B] hover:text-[#A58A57] transition"
            >
              <svg
                width="21"
                height="21"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" />
              </svg>
            </button>

            <a
              href="/#collection"
              className="hidden sm:block text-[10px] tracking-[2px] uppercase text-[#064E3B] border-b border-[#A58A57] pb-1 hover:text-[#A58A57] transition"
            >
              Explore
            </a>

            {/* MOBILE MENU */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="md:hidden text-[#064E3B] text-xl"
              aria-label="Toggle navigation"
            >
              {menuOpen ? "×" : "☰"}
            </button>

          </div>
        </div>

        {/* SEARCH INPUT */}
        {searchOpen && (
          <div className="border-t border-[#064E3B]/10 py-4">
            <div className="flex items-center gap-3 border-b border-[#A58A57]/50 pb-2">

              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 5 5" />
              </svg>

              <input
                autoFocus
                type="search"
                value={search}
                onChange={(e) => handleSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    setSearchOpen(false);
                    window.location.hash = "collection";
                  }
                }}
                placeholder="Search your favourite products..."
                className="flex-1 bg-transparent text-sm outline-none placeholder:text-[#A39A8C] text-[#064E3B]"
              />

              <button
                onClick={() => {
                  setSearch("");
                  setSearchOpen(false);
                }}
                className="text-xs tracking-widest uppercase text-[#A58A57]"
              >
                Clear
              </button>

            </div>
          </div>
        )}

        {/* MOBILE MENU */}
        {menuOpen && (
          <nav className="md:hidden border-t border-[#064E3B]/10 py-5 flex flex-col gap-5">
            {links.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-[11px] tracking-[2px] uppercase text-[#064E3B] hover:text-[#A58A57] transition"
              >
                {link.name}
              </a>
            ))}
          </nav>
        )}

      </div>
    </header>
  );
}
