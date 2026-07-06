import { Search, MapPin, Loader2, X } from 'lucide-react';
import React, { useState, useEffect, useRef } from 'react';
import { LocationInfo } from '../types';
import { fetchLocations } from '../utils/weatherApi';

interface Props {
  onSearch: (city: string) => void;
  onLocationSelect: (location: LocationInfo) => void;
  isLoading: boolean;
}

export function WeatherSearch({ onSearch, onLocationSelect, isLoading }: Props) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<LocationInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
        if (query.trim() === '') {
          setIsOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [query]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (!query.trim()) {
        setSuggestions([]);
        return;
      }
      setIsSearching(true);
      try {
        const results = await fetchLocations(query);
        setSuggestions(results);
      } catch (e) {
        console.error("Failed to fetch suggestions");
      } finally {
        setIsSearching(false);
      }
    };

    const timerId = setTimeout(() => {
      fetchSuggestions();
    }, 400);

    return () => clearTimeout(timerId);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setShowDropdown(false);
      setIsOpen(false);
      onSearch(query.trim());
    }
  };

  const handleSelect = (location: LocationInfo) => {
    setQuery(location.name);
    setShowDropdown(false);
    setIsOpen(false);
    onLocationSelect(location);
  };

  return (
    <div className="relative z-50 mb-6 w-full flex justify-end min-h-[48px]" ref={dropdownRef}>
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-2xl border border-white/20 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] flex items-center justify-center hover:bg-white/20 hover:scale-105 transition-all duration-300"
          title="Search City"
        >
          <Search className="w-5 h-5 text-white" />
        </button>
      ) : (
        <div className="w-full max-w-2xl relative">
          <form onSubmit={handleSubmit} className="flex flex-col w-full">
            <div className="w-full flex items-center gap-3 px-6 py-4 rounded-full bg-white/10 backdrop-blur-2xl border border-white/20 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] relative focus-within:bg-white/20 transition-all duration-300">
              <Search className="w-5 h-5 text-white/70 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Find a city..."
                className="bg-transparent border-none outline-none flex-1 placeholder:text-white/50 text-white text-lg font-medium w-full"
                disabled={isLoading}
              />
              {isSearching && <Loader2 className="w-5 h-5 text-white/70 animate-spin shrink-0 absolute right-14" />}
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setQuery('');
                }}
                className="p-1.5 hover:bg-white/20 rounded-full transition-colors text-white/70 hover:text-white shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </form>

          {showDropdown && suggestions.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-3 bg-[#1e293b]/90 backdrop-blur-3xl border border-white/20 rounded-3xl shadow-[0_8px_32px_0_rgba(31,38,135,0.37)] overflow-hidden z-50">
              <ul className="max-h-64 overflow-y-auto hide-scrollbar py-2">
                {suggestions.map((loc, index) => (
                  <li key={loc.id}>
                    <button
                      type="button"
                      className={`w-full px-6 py-3 text-left hover:bg-white/20 transition-colors flex items-center gap-4 ${index !== suggestions.length - 1 ? 'border-b border-white/10' : ''}`}
                      onClick={() => handleSelect(loc)}
                    >
                      <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                        <MapPin className="w-4 h-4 text-white/80" />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-white font-semibold text-base truncate">{loc.name}</span>
                        <span className="text-xs text-white/60 truncate font-medium">
                          {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
