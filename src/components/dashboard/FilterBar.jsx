
"use client";

import { useState } from "react";
import { LayoutGrid, List } from "lucide-react";

const filters = [
  "All",
  "Popular",
  "Recently Added",
  "Trending",
];

export default function FilterBar() {
  const [activeFilter, setActiveFilter] = useState("All");
  const [viewMode, setViewMode] = useState("grid");

  return (
    <div className="filter-bar">

      <div className="filter-options">
        {filters.map((filter) => (
          <button
            key={filter}
            className={`filter-button ${
              activeFilter === filter ? "active" : ""
            }`}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="view-toggle">
        <button
          className={viewMode === "grid" ? "active" : ""}
          onClick={() => setViewMode("grid")}
          aria-label="Grid view"
          aria-pressed={viewMode === "grid"}
        >
          <LayoutGrid size={17} />
        </button>

        <button
          className={viewMode === "list" ? "active" : ""}
          onClick={() => setViewMode("list")}
          aria-label="List view"
          aria-pressed={viewMode === "list"}
        >
          <List size={18} />
        </button>
      </div>

    </div>
  );
}
