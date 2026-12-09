
import { Search, Bell, ChevronDown } from "lucide-react";

export default function Topbar() {
  return (
    <header className="topbar">

      <div className="topbar-search">
        <Search size={18} />

        <input
          type="search"
          placeholder="Search songs, artists, albums..."
          aria-label="Search music"
        />

        <span className="search-shortcut">⌘ K</span>
      </div>

      <div className="topbar-actions">
        <button
          className="notification-button"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <button className="user-profile">
          <div className="user-avatar">L</div>

          <div className="user-details">
            <strong>Listener</strong>
            <span>Free Account</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>

    </header>
  );
}
