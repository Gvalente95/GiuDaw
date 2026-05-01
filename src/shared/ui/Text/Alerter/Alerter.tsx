import { useEffect, useRef, useState } from "react";

import "./Alerter.css";

export enum AlertType {
  Info = "info",
  Success = "success",
  Warning = "warning",
  Error = "error",
}
export function setAlerter(message: string, setAlertList: any, alertType: AlertType | string = AlertType.Info, duration: number = 100000) {
  const newAlertData = { message, type: alertType };
  setAlertList((prev: AlerterProps[]) => {
    if (Array.isArray(prev) && prev.some((a) => a.message === message && a.type === alertType)) return prev;
    return [...(Array.isArray(prev) ? prev : []), newAlertData];
  });
  setTimeout(() => {
    setAlertList((prev: AlerterProps[]) => {
      if (!Array.isArray(prev)) return [];
      return prev.slice(1);
    });
  }, duration);
}

export interface AlerterProps {
  message: string;
  type?: AlertType | string;
}
export function Alerter({ alert, index, onFadeOut }: { alert: AlerterProps | string; index: number; onFadeOut?: () => void }) {
  const [fade, setFade] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const msg = typeof alert === "string" ? alert : alert.message;
  const type = typeof alert === "string" ? "" : alert.type || "";

  useEffect(() => {
    timeoutRef.current = setTimeout(() => {
      setFade(true);
      setTimeout(() => {
        if (onFadeOut) onFadeOut();
      }, 500);
    }, 4000);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [onFadeOut]);

  return (
    <div style={{ pointerEvents: "none", bottom: 80 - index * 23 }} className={`ui-alerter${type ? " ui-alerter--" + String(type).toLowerCase() : ""}${fade ? " ui-alerter--fade" : ""}`}>
      {msg}
    </div>
  );
}
export default Alerter;
