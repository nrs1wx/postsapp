import { useOnlineStatus } from "../hooks/useOnlineStatus";

export default function ConnectionStatus() {
  const isOnline = useOnlineStatus();

  return (
    <span
      className={isOnline ? "status" : "status offline"}
      role="status"
      aria-live="polite"
    >
      <span className="dot" aria-hidden="true" />
      {isOnline ? "Online" : "Offline"}
    </span>
  );
}
