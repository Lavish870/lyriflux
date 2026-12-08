
export default function AppShell({
  sidebar,
  children,
  studio,
  player,
}) {
  return (
    <div className="app-shell">

      <aside className="sidebar-slot">
        {sidebar}
      </aside>

      <main className="main-slot">
        {children}
      </main>

      <aside className="studio-slot">
        {studio}
      </aside>

      <footer className="player-slot">
        {player}
      </footer>

    </div>
  );
}
