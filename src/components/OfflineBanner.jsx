import { useOnlineStatus, useReconnect } from "../hooks/useOnlineStatus";

export default function OfflineBanner() {
  const isOnline = useOnlineStatus();
  const justReconnected = useReconnect();

  if (!isOnline) {
    return (
      <div className="banner banner-offline" role="alert">
        You are offline. Saved pages and data stay available, but changes cannot be saved.
      </div>
    );
  }

  if (justReconnected) {
    return (
      <div className="banner banner-online" role="status">
        Back online. Refreshing data.
      </div>
    );
  }

  return null;
}
