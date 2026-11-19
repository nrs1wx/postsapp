import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useInstallPrompt } from "../hooks/useInstallPrompt";
import ConnectionStatus from "./ConnectionStatus";

export default function NavBar() {
  const { user, loading, logout } = useAuth();
  const { canInstall, install } = useInstallPrompt();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <header className="navbar">
      <div className="nav-inner">
        <NavLink to="/posts" className="brand">
          <img src="/logo.svg" alt="" width="28" height="28" />
          <span>Posts App</span>
        </NavLink>
        <ConnectionStatus />
        <button
          className="menu-toggle"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="nav-menu"
          onClick={() => setMenuOpen((value) => !value)}
        >
          {menuOpen ? "\u2715" : "\u2630"}
        </button>
        <nav id="nav-menu" className={menuOpen ? "nav-menu open" : "nav-menu"}>
          <NavLink to="/posts">Posts</NavLink>
          {loading ? null : user ? (
            <>
              <NavLink to="/profile">Profile</NavLink>
              <button type="button" className="nav-button" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/signup">Signup</NavLink>
            </>
          )}
          {canInstall && (
            <button type="button" className="nav-button install" onClick={install}>
              Install app
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
