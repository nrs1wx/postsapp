import { usePwaUpdate } from "../hooks/usePwaUpdate";

export default function PwaUpdatePrompt() {
  const { needRefresh, offlineReady, applyUpdate, dismiss } = usePwaUpdate();

  if (needRefresh) {
    return (
      <div className="toast" role="alert">
        <p>A new version of the app is available.</p>
        <div className="toast-actions">
          <button onClick={applyUpdate}>Update now</button>
          <button className="secondary" onClick={dismiss}>
            Later
          </button>
        </div>
      </div>
    );
  }

  if (offlineReady) {
    return (
      <div className="toast" role="status">
        <p>The app is ready to work offline.</p>
        <div className="toast-actions">
          <button className="secondary" onClick={dismiss}>
            OK
          </button>
        </div>
      </div>
    );
  }

  return null;
}
