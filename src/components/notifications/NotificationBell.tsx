"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Bell, CircleAlert, CircleCheck, CircleX, Info } from "lucide-react";
import {
  getEmptyNotificationHistory,
  getNotificationHistory,
  refreshNotificationHistory,
  subscribeToNotificationHistory,
} from "@/lib/notificationHistory";

const indicators = {
  success: { Icon: CircleCheck, label: "Éxito", color: "text-emerald-700" },
  error: { Icon: CircleX, label: "Error", color: "text-red-700" },
  warning: { Icon: CircleAlert, label: "Advertencia", color: "text-amber-700" },
  info: { Icon: Info, label: "Información", color: "text-blue-700" },
};

const dateFormat = new Intl.DateTimeFormat("es-AR", {
  dateStyle: "short",
  timeStyle: "short",
});

export default function NotificationBell({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const history = useSyncExternalStore(
    subscribeToNotificationHistory,
    () => getNotificationHistory(userId),
    getEmptyNotificationHistory,
  );

  useEffect(() => {
    if (!open) return;

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    function closeWithEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    }

    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeWithEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeWithEscape);
    };
  }, [open]);

  function toggle() {
    if (!open) refreshNotificationHistory(userId);
    setOpen(!open);
  }

  return (
    <div ref={container} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-label="Notificaciones"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={toggle}
        className="inline-flex size-10 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-violet-600 aria-expanded:bg-violet-50 aria-expanded:text-violet-700"
      >
        <Bell size={19} aria-hidden="true" />
      </button>

      {open && (
        <section
          id={id}
          aria-labelledby={`${id}-title`}
          className="absolute right-0 top-full z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-200 bg-white text-slate-800 shadow-lg"
        >
          <h2 id={`${id}-title`} className="border-b border-slate-200 px-4 py-3 text-sm font-semibold">
            Notificaciones
          </h2>
          {history.length === 0 ? (
            <p className="px-4 py-5 text-sm text-slate-600">Todavía no tenés notificaciones.</p>
          ) : (
            <ol tabIndex={0} aria-label="Historial de notificaciones" className="max-h-80 divide-y divide-slate-100 overflow-y-auto">
              {history.map(({ id, kind, title, text, createdAt }) => {
                const { Icon, label, color } = indicators[kind];
                return (
                  <li key={id} className="flex items-start gap-3 px-4 py-3">
                    <Icon size={18} className={`mt-0.5 shrink-0 ${color}`} aria-hidden="true" />
                    <div className="min-w-0">
                      <span className="sr-only">{label}: </span>
                      <p className="text-sm font-medium">{title}</p>
                      {text && <p className="mt-1 text-sm text-slate-600">{text}</p>}
                      <time dateTime={new Date(createdAt).toISOString()} className="mt-1 block text-xs text-slate-500">
                        {dateFormat.format(createdAt)}
                      </time>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      )}
    </div>
  );
}
