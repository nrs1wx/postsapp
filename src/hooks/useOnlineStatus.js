import { useEffect, useState, useSyncExternalStore } from "react";
import { useDispatch } from "react-redux";
import { invalidatePostFeeds } from "../features/posts/postFeedsSlice";

function subscribe(callback) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getSnapshot() {
  return navigator.onLine;
}

function getServerSnapshot() {
  return true;
}

export function useOnlineStatus() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function useReconnect() {
  const dispatch = useDispatch();
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    let timer;
    function handleOnline() {
      setJustReconnected(true);
      dispatch(invalidatePostFeeds());
      clearTimeout(timer);
      timer = setTimeout(() => setJustReconnected(false), 3500);
    }
    function handleOffline() {
      clearTimeout(timer);
      setJustReconnected(false);
    }
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      clearTimeout(timer);
    };
  }, [dispatch]);

  return justReconnected;
}
