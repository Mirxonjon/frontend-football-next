"use client";

import { useEffect, useState } from "react";
import { Spin, message } from "antd";
import { useAppDispatch, useAppSelector } from "@/store/config-store";
import {
  fetchTacticBoards,
  createTacticBoard,
  updateTacticBoard,
  deleteTacticBoard,
  type TacticBoard,
} from "@/store/tacticBoards/tacticBoardsSlice";
import type { DrillAnimationData } from "@/store/drills/drillsSlice";
import TacticBoardEditor from "@/components/ui/TacticBoardEditor/TacticBoardEditor";
import s from "./TacticBoardPage.module.scss";

export default function TacticBoardPage() {
  const dispatch = useAppDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const lang = useAppSelector((st) => st.lang.lang);
  const { list, listLoading, listError, saving } = useAppSelector(
    (st) => st.tacticBoards
  );

  const t = (uz: string, ru: string) => (lang === "ru" ? ru : uz);

  const [mode, setMode] = useState<"list" | "edit">("list");
  const [editing, setEditing] = useState<TacticBoard | null>(null);

  useEffect(() => {
    dispatch(fetchTacticBoards());
  }, [dispatch]);

  const openNew = () => {
    setEditing(null);
    setMode("edit");
  };

  const openBoard = (b: TacticBoard) => {
    setEditing(b);
    setMode("edit");
  };

  const handleSave = async (title: string, data: DrillAnimationData) => {
    try {
      if (editing?.id) {
        await dispatch(updateTacticBoard({ id: editing.id, title, data })).unwrap();
      } else {
        await dispatch(createTacticBoard({ title, data })).unwrap();
      }
      messageApi.success(t("Saqlandi", "Сохранено"));
      setMode("list");
      setEditing(null);
    } catch (e: any) {
      messageApi.error(
        /401|unauth/i.test(String(e))
          ? t("Saqlash uchun tizimga kiring", "Войдите, чтобы сохранить")
          : t("Saqlab bo'lmadi", "Не удалось сохранить")
      );
    }
  };

  const handleDelete = async () => {
    if (!editing?.id) return;
    try {
      await dispatch(deleteTacticBoard(editing.id)).unwrap();
      messageApi.success(t("O'chirildi", "Удалено"));
      setMode("list");
      setEditing(null);
    } catch {
      messageApi.error(t("O'chirib bo'lmadi", "Не удалось удалить"));
    }
  };

  return (
    <div className={s.page}>
      {contextHolder}
      <header className={s.header}>
        <div>
          <h1 className={s.title}>{t("Taktik doska", "Тактическая доска")}</h1>
          <p className={s.subtitle}>
            {t(
              "O'yinchi va to'p harakatini chizing, qadamlab animatsiya qiling.",
              "Рисуйте движение игроков и мяча, анимируйте по шагам."
            )}
          </p>
        </div>
        {mode === "list" ? (
          <button type="button" className={s.newBtn} onClick={openNew}>
            + {t("Yangi doska", "Новая доска")}
          </button>
        ) : (
          <button
            type="button"
            className={s.back}
            onClick={() => {
              setMode("list");
              setEditing(null);
            }}
          >
            ← {t("Ortga", "Назад")}
          </button>
        )}
      </header>

      {mode === "edit" ? (
        <TacticBoardEditor
          key={editing?.id ?? "new"}
          initialData={editing?.data ?? null}
          initialTitle={editing?.title}
          isExisting={!!editing?.id}
          saving={saving}
          onSave={handleSave}
          onDelete={handleDelete}
          onBack={() => {
            setMode("list");
            setEditing(null);
          }}
          t={t}
        />
      ) : listLoading ? (
        <div className={s.center}>
          <Spin size="large" />
        </div>
      ) : listError && /401|unauth/i.test(listError) ? (
        <div className={s.notice}>
          {t(
            "Doskalaringizni saqlash va ko'rish uchun tizimga kiring.",
            "Войдите, чтобы сохранять и видеть свои доски."
          )}
          <div className={s.noticeSub}>
            {t(
              "Yangi doska tuzishni hoziroq boshlashingiz mumkin.",
              "Вы можете начать создавать доску прямо сейчас."
            )}
          </div>
        </div>
      ) : list.length ? (
        <div className={s.grid}>
          {list.map((b) => (
            <button key={b.id} type="button" className={s.card} onClick={() => openBoard(b)}>
              <div className={s.cardThumb}>
                <span className={s.cardIcon}>⚽</span>
              </div>
              <div className={s.cardTitle}>{b.title}</div>
              <div className={s.cardMeta}>
                {b.data?.steps ? `${b.data.steps} ${t("qadam", "шаг")}` : ""}
              </div>
            </button>
          ))}
        </div>
      ) : (
        <div className={s.empty}>
          <p>{t("Hali doska yo'q.", "Пока нет досок.")}</p>
          <button type="button" className={s.newBtn} onClick={openNew}>
            + {t("Birinchi doskani tuzish", "Создать первую доску")}
          </button>
        </div>
      )}
    </div>
  );
}
