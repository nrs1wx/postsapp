import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { checkConnection } from "../services/connection";
import { useOnlineStatus } from "../hooks/useOnlineStatus";

export default function Offline() {
  const isOnline = useOnlineStatus();
  const navigate = useNavigate();
  const location = useLocation();
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");
  const target = location.state?.from || "/posts";

  async function handleRetry() {
    setChecking(true);
    setMessage("");
    const connected = await checkConnection();
    setChecking(false);
    if (connected) {
      navigate(target, { replace: true });
    } else {
      setMessage("Still offline. Check your connection and try again.");
    }
  }

  return (
    <div className="offline-page">
      <div className="offline-card">
        <div className="offline-icon" aria-hidden="true">
          !
        </div>
        <h1>You are offline</h1>
        <p>
          {isOnline
            ? "Your device reports a connection, but the server could not be reached."
            : "This page needs an internet connection. Pages you opened before and their saved data are still available."}
        </p>
        <button onClick={handleRetry} disabled={checking}>
          {checking ? "Checking connection..." : "Retry connection"}
        </button>
        {message && (
          <p className="error" role="status">
            {message}
          </p>
        )}
        <Link to="/posts" className="link-button">
          Open saved posts
        </Link>
      </div>
    </div>
  );
}
