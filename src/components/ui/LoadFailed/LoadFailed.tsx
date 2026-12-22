"use client";

import { Button, Empty } from "antd";
import { useT } from "../../../hook/useT";

/** Shown when a list or a page could not be loaded, so it does not look like "you have nothing". */
const LoadFailed = ({ text, onRetry, compact }: { text?: string; onRetry: () => void; compact?: boolean }) => {
  const t = useT();
  return (
    <Empty
      image={compact ? Empty.PRESENTED_IMAGE_SIMPLE : undefined}
      style={{ padding: compact ? 0 : "64px 0" }}
      description={text || t("Yuklab boʻlmadi", "Не удалось загрузить", "Could not load")}
    >
      <Button onClick={onRetry}>{t("Qayta urinish", "Повторить", "Try again")}</Button>
    </Empty>
  );
};

export default LoadFailed;
