/*
 * Copyright © 2026 biopatternsg (biopatternsg@gmail.com)
 *
 * Licensed to the Apache Software Foundation (ASF) under one or more
 * contributor license agreements.  See the NOTICE file distributed with
 * this work for additional information regarding copyright ownership.
 * The ASF licenses this file to You under the Apache License, Version 2.0
 * (the "License"); you may not use this file except in compliance with
 * the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import React, { useState, useMemo, useRef, useEffect, useId, useCallback } from "react";
import { Search, ChevronDown, Check, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SearchableSelectOption {
  value: string;
  label: string;
}

export type SearchableSelectAccent = "primary" | "emerald";

export interface SearchableSelectProps {
  /** Selectable options list. */
  options: SearchableSelectOption[];
  /** Currently selected option value (or `allValue` for unfiltered). */
  value: string;
  /** Callback fired when an option is selected or cleared. */
  onChange: (value: string) => void;
  /** Sentinel value representing the unfiltered "All" state. Default: "ALL". */
  allValue?: string;
  /** Label for the unfiltered "All" option (e.g., "All (370)"). Default: "All". */
  allLabel?: string;
  /** Optional prefix label displayed before the selected value (e.g., "Start:"). */
  prefixLabel?: string;
  /** Optional leading icon rendered inside the trigger pill. */
  icon?: LucideIcon;
  /** Placeholder text for the embedded dropdown search input. */
  searchPlaceholder?: string;
  /** Message displayed when no options match the typed query. */
  emptyMessage?: string;
  /** Accessible title/tooltip for the trigger control. */
  title?: string;
  /** Accessible title/aria-label for the trigger clear button. */
  clearTitle?: string;
  /** Semantic accent theme applied when a specific option is active. */
  accent?: SearchableSelectAccent;
  /** Additional Tailwind CSS classes for the outer wrapper. */
  className?: string;
}

const ACCENT_STYLES: Record<
  SearchableSelectAccent,
  {
    activeTrigger: string;
    activeIcon: string;
    clearButton: string;
    selectedOption: string;
    selectedCheck: string;
  }
> = {
  primary: {
    activeTrigger: "bg-primary/10 border-primary/40 text-primary font-bold shadow-xs",
    activeIcon: "text-primary",
    clearButton: "text-primary hover:text-primary/70",
    selectedOption: "bg-primary/10 text-primary font-bold",
    selectedCheck: "text-primary",
  },
  emerald: {
    activeTrigger:
      "bg-emerald-500/10 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-bold shadow-xs",
    activeIcon: "text-emerald-500",
    clearButton: "text-emerald-600 hover:text-emerald-700 dark:text-emerald-400",
    selectedOption: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold",
    selectedCheck: "text-emerald-600 dark:text-emerald-400",
  },
};

/**
 * SearchableSelect — Molecule
 *
 * Reusable, accessible dropdown selector with an embedded auto-focused search input
 * that filters options character-by-character in real time.
 */
export const SearchableSelect: React.FC<SearchableSelectProps> = ({
  options,
  value,
  onChange,
  allValue = "ALL",
  allLabel = "All",
  prefixLabel,
  icon: Icon,
  searchPlaceholder = "Search...",
  emptyMessage = "No matching options",
  title,
  clearTitle = "Clear filter",
  accent = "primary",
  className,
}) => {
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const isFiltered = value !== allValue;
  const accentStyle = ACCENT_STYLES[accent];

  const selectedLabel = useMemo(() => {
    if (!isFiltered) return allLabel;
    const match = options.find((opt) => opt.value === value);
    return match ? match.label : value;
  }, [isFiltered, allLabel, options, value]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleItems = useMemo<SearchableSelectOption[]>(() => {
    const filtered = normalizedQuery
      ? options.filter((opt) => opt.label.toLowerCase().includes(normalizedQuery))
      : options;

    if (!normalizedQuery) {
      return [{ value: allValue, label: allLabel }, ...filtered];
    }
    return filtered;
  }, [options, normalizedQuery, allValue, allLabel]);

  const closeDropdown = useCallback((returnFocus = false) => {
    setIsOpen(false);
    setSearchQuery("");
    setHighlightedIndex(-1);
    if (returnFocus) {
      triggerRef.current?.focus();
    }
  }, []);

  const handleSelect = useCallback(
    (nextValue: string) => {
      onChange(nextValue);
      closeDropdown(true);
    },
    [onChange, closeDropdown]
  );

  // Auto-focus embedded search input on open
  useEffect(() => {
    if (!isOpen) return;
    const frame = requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  // Outside-click dismissal while open
  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        closeDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [isOpen, closeDropdown]);

  // Keep highlighted option scrolled into view
  useEffect(() => {
    if (!isOpen || highlightedIndex < 0 || !listRef.current) return;
    const activeEl = listRef.current.children[highlightedIndex] as HTMLElement | undefined;
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [isOpen, highlightedIndex]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeDropdown(true);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (visibleItems.length === 0) return;
      setHighlightedIndex((prev) => (prev + 1) % visibleItems.length);
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      if (visibleItems.length === 0) return;
      setHighlightedIndex((prev) => (prev <= 0 ? visibleItems.length - 1 : prev - 1));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < visibleItems.length) {
        handleSelect(visibleItems[highlightedIndex].value);
      } else if (visibleItems.length === 1) {
        handleSelect(visibleItems[0].value);
      }
    }
  };

  return (
    <div ref={containerRef} className={cn("relative shrink-0", className)}>
      <div
        className={cn(
          "flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs transition-all",
          isFiltered
            ? accentStyle.activeTrigger
            : "bg-surface-container-high border-outline-variant/15 text-on-surface-variant hover:bg-surface-container-highest"
        )}
      >
        <button
          ref={triggerRef}
          type="button"
          onClick={() => (isOpen ? closeDropdown(false) : setIsOpen(true))}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-controls={listboxId}
          title={title ? `${title}: ${selectedLabel}` : selectedLabel}
          className="flex items-center gap-1.5 focus:outline-hidden cursor-pointer min-w-0"
        >
          {Icon && (
            <Icon
              className={cn(
                "w-3.5 h-3.5 shrink-0",
                isFiltered ? accentStyle.activeIcon : "text-on-surface-variant"
              )}
            />
          )}
          {prefixLabel && <span className="text-[11px] font-bold shrink-0">{prefixLabel}</span>}
          <span className="text-xs font-semibold text-on-surface max-w-[130px] sm:max-w-[160px] truncate">
            {selectedLabel}
          </span>
          <ChevronDown
            className={cn(
              "w-3.5 h-3.5 shrink-0 text-on-surface-variant transition-transform duration-200",
              isOpen && "rotate-180"
            )}
          />
        </button>

        {isFiltered && (
          <button
            type="button"
            onClick={() => {
              onChange(allValue);
              closeDropdown(false);
            }}
            className={cn("p-0.5 rounded-full transition-colors ml-0.5", accentStyle.clearButton)}
            title={clearTitle}
            aria-label={clearTitle}
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {isOpen && (
        <div className="absolute left-0 mt-1.5 w-72 max-w-[calc(100vw-2rem)] z-40 rounded-xl bg-surface-card border border-outline-variant/25 shadow-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
          {/* Embedded Search Input */}
          <div className="p-2 border-b border-outline-variant/15 bg-surface-container-low">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setHighlightedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="w-full pl-8 pr-7 py-1.5 text-xs bg-surface-card rounded-lg border border-outline-variant/25 focus:outline-hidden focus:ring-2 focus:ring-primary text-on-surface placeholder:text-on-surface-variant/60 font-medium"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setHighlightedIndex(-1);
                    searchInputRef.current?.focus();
                  }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-on-surface-variant hover:text-on-surface rounded-full transition-colors"
                  aria-label="Clear search query"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            {normalizedQuery && (
              <p className="mt-1 px-1 text-[10px] font-medium text-on-surface-variant">
                {visibleItems.length} {visibleItems.length === 1 ? "match" : "matches"}
              </p>
            )}
          </div>

          {/* Options List */}
          <ul
            ref={listRef}
            id={listboxId}
            role="listbox"
            className="max-h-60 overflow-y-auto custom-scrollbar p-1"
          >
            {visibleItems.length === 0 ? (
              <li className="px-3 py-4 text-center text-xs text-on-surface-variant font-medium">
                {emptyMessage}
              </li>
            ) : (
              visibleItems.map((item, idx) => {
                const isSelected = item.value === value;
                const isHighlighted = idx === highlightedIndex;
                return (
                  <li
                    key={item.value}
                    role="option"
                    aria-selected={isSelected}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={() => handleSelect(item.value)}
                    className={cn(
                      "flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors",
                      isSelected
                        ? accentStyle.selectedOption
                        : isHighlighted
                          ? "bg-surface-container-high text-on-surface"
                          : "text-on-surface hover:bg-surface-container-low"
                    )}
                  >
                    <span className="truncate" title={item.label}>
                      {item.label}
                    </span>
                    {isSelected && (
                      <Check className={cn("w-3.5 h-3.5 shrink-0", accentStyle.selectedCheck)} />
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      )}
    </div>
  );
};

export default SearchableSelect;
