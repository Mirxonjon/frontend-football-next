"use client";

import { useEffect, useRef, useState } from "react";
import { BellOutlined } from "@ant-design/icons";
import { Link } from "@/lib/router-compat";
import { useLocalizedField, useT } from "@/hook/useT";
import { useNotifications } from "@/hook/useNotifications";

/** The bell in the main site's header. */
function NotificationBell() {
  const [shown, setShown] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const t = useT();
  const field = useLocalizedField();
  const { signedIn, items, unread, failed, open } = useNotifications();

  useEffect(() => {
    if (!shown) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setShown(false);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShown(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onEsc);
    };
  }, [shown]);

  if (!signedIn) return null;
  const title = t("Bildirishnomalar", "Уведомления", "Notifications");
  return (
    <div className="header_bell" ref={wrapRef}>
      <button
        type="button"
        className="header_bell_btn"
        aria-label={unread ? `${title}: ${unread}` : title}
        title={title}
        aria-expanded={shown}
        onClick={() => {
          if (!shown) void open();
          setShown(!shown);
        }}
      >
        <BellOutlined />
        {unread > 0 && <span className="header_bell_count">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {shown && (
        <div className="header_bell_list" role="region" aria-label={title}>
          <div className="header_bell_title">{title}</div>
          {items?.map((n) => (
            <div key={n.id} className={`header_bell_item ${n.isRead ? "" : "is-new"}`}>
              <b>{field(n, "title") || n.titleUz}</b>
              <p>{field(n, "message") || n.messageUz}</p>
              <div className="header_bell_foot">
                <time dateTime={n.createdAt}>{new Date(n.createdAt).toLocaleDateString("ru-RU")}</time>
                {n.type === "SUBSCRIPTION" && (
                  <Link to="/plans" onClick={() => setShown(false)}>
                    {t("Tariflarni ko'rish", "Посмотреть тарифы", "See the plans")}
                  </Link>
                )}
              </div>
            </div>
          ))}
          {!items?.length && (
            <p className="header_bell_empty">
              {failed
                ? t("Yuklab bo'lmadi. Internetni tekshirib, qayta oching.", "Не удалось загрузить. Проверьте интернет и откройте снова.", "Could not load. Check your internet and open again.")
                : items
                  ? t("Hozircha xabar yo'q", "Пока нет уведомлений", "No notifications yet")
                  : t("Yuklanmoqda…", "Загрузка…", "Loading…")}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationBell;
