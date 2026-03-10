"use client";

import { useState, useEffect } from "react";
import { WifiOff } from "lucide-react";
import { useT } from "@/i18n";

export function NetworkStatus() {
  const t = useT();
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== "undefined" ? !navigator.onLine : false,
  );
  const [showReconnected, setShowReconnected] = useState(false);

  useEffect(() => {
    const handleOffline = () => setIsOffline(true);
    const handleOnline = () => {
      setIsOffline(false);
      setShowReconnected(true);
      setTimeout(() => setShowReconnected(false), 3000);
    };

    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  if (!isOffline && !showReconnected) return null;

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        display: "flex",
        justifyContent: "center",
        padding: "0 16px",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          marginTop: 8,
          padding: "10px 20px",
          borderRadius: 999,
          fontSize: 13,
          fontWeight: 400,
          display: "flex",
          alignItems: "center",
          gap: 8,
          pointerEvents: "auto",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          boxShadow: "0 4px 16px rgba(0,0,0,0.1)",
          ...(isOffline
            ? {
                background: "rgba(254, 242, 242, 0.95)",
                color: "#b91c1c",
                border: "1px solid rgba(239, 68, 68, 0.2)",
              }
            : {
                background: "rgba(240, 253, 244, 0.95)",
                color: "#15803d",
                border: "1px solid rgba(34, 197, 94, 0.2)",
              }),
        }}
      >
        {isOffline ? (
          <>
            <WifiOff size={14} />
            <span>{t.error.networkOffline}</span>
          </>
        ) : (
          <span>{t.error.networkRestored}</span>
        )}
      </div>
    </div>
  );
}
