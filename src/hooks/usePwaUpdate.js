import { useCallback, useEffect, useRef, useState } from "react";
import { registerSW } from "virtual:pwa-register";

const UPDATE_CHECK_INTERVAL = 60 * 60 * 1000;

export function usePwaUpdate() {
  const [needRefresh, setNeedRefresh] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const updateRef = useRef(null);

  useEffect(() => {
    let intervalId;
    updateRef.current = registerSW({
      onNeedRefresh() {
        setNeedRefresh(true);
      },
      onOfflineReady() {
        setOfflineReady(true);
      },
      onRegisteredSW(_url, registration) {
        if (!registration) {
          return;
        }
        intervalId = setInterval(() => {
          if (navigator.onLine) {
            registration.update().catch(() => undefined);
          }
        }, UPDATE_CHECK_INTERVAL);
      },
    });
    return () => clearInterval(intervalId);
  }, []);

  const applyUpdate = useCallback(() => {
    if (updateRef.current) {
      updateRef.current(true);
    }
  }, []);

  const dismiss = useCallback(() => {
    setNeedRefresh(false);
    setOfflineReady(false);
  }, []);

  return { needRefresh, offlineReady, applyUpdate, dismiss };
}
