import { useOnlineStatus } from "../hooks/useOnlineStatus";

export default function CacheNotice({ fromCache }) {
  const isOnline = useOnlineStatus();

  if (!fromCache && isOnline) {
    return null;
  }

  return (
    <p className="notice" role="status">
      {isOnline
        ? "Showing saved data because the server did not respond in time."
        : "You are offline. Showing saved data that may be out of date."}
    </p>
  );
}
