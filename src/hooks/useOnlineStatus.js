import { useEffect, useState, useSyncExternalStore } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { postKeys } from "./usePosts";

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
  const queryClient = useQueryClient();
  const [justReconnected, setJustReconnected] = useState(false);

  useEffect(() => {
    let timer;
    function handleOnline() {
      setJustReconnected(true);
      queryClient.invalidateQueries({ queryKey: postKeys.all });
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
  }, [queryClient]);

  return justReconnected;
}
