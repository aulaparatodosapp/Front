"use client";

import { useEffect, useRef } from "react";
import { showError, showInfo, showSuccess, showWarning } from "@/lib/alerts";

const showAlert = {
  error: showError,
  info: showInfo,
  success: showSuccess,
  warning: showWarning,
};

interface Props {
  title?: string;
  text?: string;
  icon?: keyof typeof showAlert;
}

export default function AlertMessage({ title, text, icon = "error" }: Props) {
  const lastAlert = useRef<Props | null>(null);

  useEffect(() => {
    if (!title) {
      lastAlert.current = null;
      return;
    }

    const last = lastAlert.current;
    if (last?.title === title && last.text === text && last.icon === icon) return;

    lastAlert.current = { title, text, icon };
    void showAlert[icon](title, text);
  }, [title, text, icon]);

  return null;
}
