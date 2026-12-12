
import {
  House,
  Compass,
  Library,
  Heart,
  Clock3,
  ListMusic,
  Plus,
  Settings,
  CircleHelp,
  Headphones,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

const navigation = [
  { label: "Home", icon: House, active: true },
  { label: "Discover", icon: Compass },
  { label: "Your Library", icon: Library },
];

const libraryLinks = [
  { label: "Recently Played", icon: Clock3 },
  { label: "Liked Songs", icon: Heart },
  { label: "My Playlists", icon: ListMusic },
];

export default function Sidebar() {
  return (
    <div className="sidebar">

      <div className="sidebar-brand">
        <div className="brand-icon">
          <Headphones size={23} />
        </div>

        <div>
          <h2>LYRIFLUX</h2>
          <span>FEEL THE WORDS IN MOTION</span>
        </div>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-heading">MENU</p>

        <nav className="sidebar-nav">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`sidebar-link ${
                  item.active ? "active" : ""
                }`}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="sidebar-section">
        <p className="sidebar-heading">YOUR COLLECTION</p>

        <nav className="sidebar-nav">
          {libraryLinks.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className="sidebar-link"
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <button className="create-playlist">
        <Plus size={18} />
        <span>Create Playlist</span>
      </button>

      <div className="sidebar-promo">
        <div className="promo-icon">
          <Sparkles size={21} />
        </div>

        <h3>Enter Your Own World</h3>

        <p>
          Experience music through cinematic lyrics.
        </p>

        <button>
          Explore Experience
        </button>
      </div>

      <div className="sidebar-bottom">\n        <a className="sidebar-link" href="/admin/upload">\n          <ShieldCheck size={19} />\n          <span>Admin Upload</span>\n        </a>
        <button className="sidebar-link">
          <CircleHelp size={19} />
          <span>Help & Support</span>
        </button>

        <button className="sidebar-link">
          <Settings size={19} />
          <span>Settings</span>
        </button>
      </div>

    </div>
  );
}
