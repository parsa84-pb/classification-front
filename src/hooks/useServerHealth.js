import { useCallback, useEffect, useRef, useState } from "react";
import { fetchHealth } from "../api/classifier";

const RETRY_INTERVAL_MS = 4500;
const MAX_AUTO_RETRIES = 12;

export function useServerHealth() {
  const [status, setStatus] = useState("checking");
  const [healthData, setHealthData] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const timerRef = useRef(null);

  const checkHealth = useCallback(async (attempt = 0) => {
    clearTimeout(timerRef.current);
    try {
      const data = await fetchHealth();
      setHealthData(data);
      setStatus("ready");
      setRetryCount(0);

      if (!data.models_loaded) {
        fetchHealth(true)
          .then((warmed) => setHealthData(warmed))
          .catch(() => {});
      }
    } catch {
      if (attempt < MAX_AUTO_RETRIES) {
        setStatus("waking");
        setRetryCount(attempt + 1);
        timerRef.current = setTimeout(() => {
          checkHealth(attempt + 1);
        }, RETRY_INTERVAL_MS);
      } else {
        setStatus("offline");
      }
    }
  }, []);

  useEffect(() => {
    checkHealth(0);
    return () => clearTimeout(timerRef.current);
  }, [checkHealth]);

  const retryNow = useCallback(() => {
    setStatus("checking");
    setRetryCount(0);
    checkHealth(0);
  }, [checkHealth]);

  return { status, healthData, retryCount, retryNow };
}
