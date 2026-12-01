"use client";

// "Yangi guruh" and "O'yinchi qo'shish" modals, ported from Pro Football
// (GroupForm in Team.tsx + the full PlayerForm.tsx: photo, personal, football,
// contacts and health sections). One form serves both create and edit.

import { useRef, useState } from "react";
import { Modal, message } from "antd";
import { useAppDispatch, useAppSelector } from "@/store/config-store";
import {
  addPlayer,
  createTeam,
  updatePlayer,
  type Player,
} from "@/store/teams/teamsSlice";
import { POSITIONS } from "@/content/devtests";
import s from "./PlayerDev.module.scss";

/** PF STD_GROUPS: standard age groups offered when creating a group. */
export const STD_GROUPS = ["U6", "U7", "U8", "U9", "U10", "U11", "U12", "U13", "U14", "U15", "U16", "U17", "Pro 18+"];

type T = (uz: string, ru: string) => string;

// ─── Yangi guruh ───────────────────────────────────────────────────────────
export function GroupFormModal({
  open,
  existing,
  lang,
  onClose,
}: {
  open: boolean;
  existing: string[];
  lang: string;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const t: T = (uz, ru) => (lang === "ru" ? ru : uz);
  const [std, setStd] = useState("");
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const options = STD_GROUPS.filter((g) => !existing.includes(g));

  const submit = async () => {
    const g = (name.trim() || std).slice(0, 30);
    if (!g) return;
    setSaving(true);
    try {
      await dispatch(createTeam({ name: g })).unwrap();
      setStd("");
      setName("");
      onClose();
    } catch (e: any) {
      messageApi.error(
        /401|unauth/i.test(String(e))
          ? t("Tizimga kiring", "Войдите в систему")
          : t("Yaratib bo'lmadi", "Не удалось создать")
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} footer={null} onCancel={onClose} width={440} title={t("Yangi guruh", "Новая группа")} destroyOnHidden>
      {contextHolder}
      <label className={s.profItem} style={{ display: "block", marginBottom: 12 }}>
        {t("Yosh guruhi", "Возрастная группа")}
        <select className={s.goalInput} style={{ width: "100%" }} value={std} onChange={(e) => setStd(e.target.value)}>
          <option value="">—</option>
          {options.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      <label className={s.profItem} style={{ display: "block" }}>
        {t("Yoki o'z nomingiz", "Или своё название")}
        <input
          className={s.goalInput}
          style={{ width: "100%" }}
          value={name}
          maxLength={30}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          placeholder={t("Masalan: U10 «Yulduzlar», Ertalabki guruh", "Например: U10 «Звёзды», Утренняя группа")}
        />
      </label>
      <div className={s.cardActions}>
        <button type="button" className={s.ghost} onClick={onClose}>
          {t("Bekor qilish", "Отмена")}
        </button>
        <button type="button" className={s.testDayBtn} disabled={saving || (!name.trim() && !std)} onClick={submit}>
          {saving ? t("Saqlanmoqda…", "Сохранение…") : t("Saqlash", "Сохранить")}
        </button>
      </div>
    </Modal>
  );
}

// ─── O'yinchi qo'shish / tahrirlash (PF PlayerForm) ────────────────────────
const emptyPlayer = {
  name: "",
  number: "",
  birthDate: "",
  born: "",
  school: "",
  phone: "",
  position: "",
  position2: "",
  foot: "",
  joined: "",
  parentName: "",
  parentPhone: "",
  emergency: "",
  medical: "",
  note: "",
  photo: "",
};
type FormState = typeof emptyPlayer;

const fromPlayer = (p: Player): FormState => ({
  name: p.name ?? "",
  number: p.number != null ? String(p.number) : "",
  birthDate: p.birthDate ? String(p.birthDate).slice(0, 10) : "",
  born: p.born != null ? String(p.born) : "",
  school: p.school ?? "",
  phone: p.phone ?? "",
  position: p.position ?? "",
  position2: p.position2 ?? "",
  foot: p.foot ?? "",
  joined: p.joined ? String(p.joined).slice(0, 10) : "",
  parentName: p.parentName ?? "",
  parentPhone: p.parentPhone ?? "",
  emergency: p.emergency ?? "",
  medical: p.medical ?? "",
  note: p.note ?? "",
  photo: p.photo ?? "",
});

/** Resize a picked image to a small square JPEG data-URL (PF keeps ~20KB so it
 *  syncs and works offline). */
function compressPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d")!;
      const m = Math.min(img.width, img.height);
      ctx.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, size, size);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image load failed"));
    };
    img.src = url;
  });
}

export function PlayerFormModal({
  open,
  teamId,
  player,
  lang,
  onClose,
}: {
  open: boolean;
  teamId: number;
  /** present = edit mode (PF reuses the same sheet) */
  player?: Player | null;
  lang: string;
  onClose: () => void;
}) {
  const dispatch = useAppDispatch();
  const [messageApi, contextHolder] = message.useMessage();
  const t: T = (uz, ru) => (lang === "ru" ? ru : uz);
  const teams = useAppSelector((st) => st.teams.list);

  const [f, setF] = useState<FormState>(player ? fromPlayer(player) : emptyPlayer);
  const [selTeam, setSelTeam] = useState(teamId);
  const [saving, setSaving] = useState(false);
  const [busyPhoto, setBusyPhoto] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set =
    (k: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
      setF((v) => ({ ...v, [k]: e.target.value }));

  const year = new Date().getFullYear();

  const pickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setBusyPhoto(true);
    try {
      const dataUrl = await compressPhoto(file);
      setF((v) => ({ ...v, photo: dataUrl }));
    } catch {
      messageApi.error(t("Rasmni o'qib bo'lmadi", "Не удалось прочитать фото"));
    } finally {
      setBusyPhoto(false);
    }
  };

  const submit = async () => {
    if (!f.name.trim()) {
      messageApi.info(t("Ismni kiriting", "Введите имя"));
      return;
    }
    const body = {
      name: f.name.trim(),
      number: f.number ? parseInt(f.number, 10) : null,
      birthDate: f.birthDate || null,
      born: !f.birthDate && f.born ? parseInt(f.born, 10) : null,
      school: f.school.trim() || null,
      phone: f.phone.trim() || null,
      position: f.position || null,
      position2: f.position2 || null,
      foot: f.foot || null,
      joined: f.joined || null,
      parentName: f.parentName.trim() || null,
      parentPhone: f.parentPhone.trim() || null,
      emergency: f.emergency.trim() || null,
      medical: f.medical.trim() || null,
      note: f.note.trim() || null,
      photo: f.photo || null,
    };
    setSaving(true);
    try {
      if (player) {
        await dispatch(
          updatePlayer({ id: player.id, ...body, ...(selTeam !== player.teamId ? { teamId: selTeam } : {}) })
        ).unwrap();
        messageApi.success(t("Saqlandi", "Сохранено"));
      } else {
        await dispatch(addPlayer({ teamId: selTeam, ...body })).unwrap();
        if (selTeam !== teamId)
          messageApi.success(t("Boshqa guruhga qo'shildi", "Добавлен в другую группу"));
      }
      setF(emptyPlayer);
      onClose();
    } catch {
      messageApi.error(t("Saqlab bo'lmadi", "Не удалось сохранить"));
    } finally {
      setSaving(false);
    }
  };

  const posOptions = (
    <>
      <option value="">—</option>
      {POSITIONS.map((p) => (
        <option key={p.key} value={p.key}>
          {t(p.uz, p.ru)}
        </option>
      ))}
    </>
  );

  return (
    <Modal
      open={open}
      footer={null}
      onCancel={onClose}
      width={620}
      title={player ? t("Profilni tahrirlash", "Редактировать профиль") : t("O'yinchi qo'shish", "Добавить игрока")}
      destroyOnHidden
    >
      {contextHolder}

      {/* Rasm */}
      <div className={s.photoRow}>
        <span className={s.photoAvatar}>
          {f.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={f.photo} alt="" />
          ) : (
            f.number || f.name.trim()[0] || "?"
          )}
        </span>
        <div className={s.photoBtns}>
          <div>
            <button type="button" className={s.ghost} disabled={busyPhoto} onClick={() => fileRef.current?.click()}>
              {busyPhoto ? "⏳" : f.photo ? t("Rasmni almashtirish", "Сменить фото") : t("Rasm qo'yish", "Добавить фото")}
            </button>
            {f.photo && (
              <button type="button" className={s.ghost} style={{ marginLeft: 8 }} onClick={() => setF((v) => ({ ...v, photo: "" }))}>
                {t("O'chirish", "Удалить")}
              </button>
            )}
          </div>
          <p className={s.subtle}>
            {t(
              "Telefon kamerasi yoki galereyadan. Rasm kichraytirib saqlanadi.",
              "С камеры телефона или из галереи. Фото сохраняется в уменьшенном виде."
            )}
          </p>
        </div>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={pickPhoto} />
      </div>

      {/* Shaxsiy ma'lumotlar */}
      <h4 className={s.formSec}>{t("Shaxsiy ma'lumotlar", "Личные данные")}</h4>
      <div className={s.formGrid}>
        <label className={`${s.formField} ${s.formFull}`}>
          {t("Ism-familiya", "Имя и фамилия")}
          <input className={s.goalInput} value={f.name} onChange={set("name")} autoFocus={!player} />
        </label>
        <label className={s.formField}>
          {t("Tug'ilgan sana", "Дата рождения")}
          <input type="date" className={s.goalInput} max={`${year - 3}-12-31`} value={f.birthDate} onChange={set("birthDate")} />
        </label>
        {!f.birthDate && (
          <label className={s.formField}>
            {t("Tug'ilgan yili", "Год рождения")}
            <input
              type="number"
              inputMode="numeric"
              className={s.goalInput}
              min={year - 60}
              max={year - 3}
              placeholder={String(year - 10)}
              value={f.born}
              onChange={set("born")}
            />
          </label>
        )}
        <label className={`${s.formField} ${f.birthDate ? "" : s.formFull}`}>
          {t("Maktab, sinf", "Школа, класс")}
          <input className={s.goalInput} value={f.school} onChange={set("school")} placeholder={t("Masalan: 21-maktab, 5-sinf", "Например: 21-школа, 5-класс")} />
        </label>
        <label className={s.formField}>
          {t("O'yinchining telefoni", "Телефон игрока")}
          <input type="tel" className={s.goalInput} value={f.phone} onChange={set("phone")} />
        </label>
      </div>

      {/* Futbol ma'lumotlari */}
      <h4 className={s.formSec}>{t("Futbol ma'lumotlari", "Футбольные данные")}</h4>
      <div className={s.formGrid}>
        <label className={s.formField}>
          {t("Guruh", "Группа")}
          <select className={s.goalInput} value={selTeam} onChange={(e) => setSelTeam(Number(e.target.value))}>
            {teams.map((tm) => (
              <option key={tm.id} value={tm.id}>
                {tm.name}
              </option>
            ))}
          </select>
        </label>
        <label className={s.formField}>
          №
          <input className={s.goalInput} type="number" min={1} max={99} value={f.number} onChange={set("number")} />
        </label>
        <label className={s.formField}>
          {t("O'rni", "Позиция")}
          <select className={s.goalInput} value={f.position} onChange={set("position")}>
            {posOptions}
          </select>
        </label>
        <label className={s.formField}>
          {t("Qo'shimcha o'rni", "Доп. позиция")}
          <select className={s.goalInput} value={f.position2} onChange={set("position2")}>
            {posOptions}
          </select>
        </label>
        <label className={s.formField}>
          {t("Asosiy oyog'i", "Основная нога")}
          <select className={s.goalInput} value={f.foot} onChange={set("foot")}>
            <option value="">—</option>
            <option value="R">{t("O'ng oyoq", "Правая")}</option>
            <option value="L">{t("Chap oyoq", "Левая")}</option>
            <option value="B">{t("Ikkala oyoq", "Обе")}</option>
          </select>
        </label>
        <label className={s.formField}>
          {t("Jamoaga kelgan sana", "В команде с")}
          <input type="date" className={s.goalInput} value={f.joined} onChange={set("joined")} />
        </label>
      </div>

      {/* Aloqa */}
      <h4 className={s.formSec}>{t("Aloqa", "Контакты")}</h4>
      <div className={s.formGrid}>
        <label className={s.formField}>
          {t("Ota-onasining ismi", "Имя родителя")}
          <input className={s.goalInput} value={f.parentName} onChange={set("parentName")} placeholder={t("Masalan: Dilshod Karimov (otasi)", "Например: Дилшод Каримов (отец)")} />
        </label>
        <label className={s.formField}>
          {t("Ota-onasining telefoni", "Телефон родителя")}
          <input type="tel" className={s.goalInput} value={f.parentPhone} onChange={set("parentPhone")} placeholder="+998 90 123 45 67" />
        </label>
        <label className={`${s.formField} ${s.formFull}`}>
          {t("Favqulodda holatda aloqa", "Экстренная связь")}
          <input className={s.goalInput} value={f.emergency} onChange={set("emergency")} placeholder={t("Ism, kimi, telefoni. Masalan: Nodira (onasi) +998 …", "Имя, кем приходится, телефон. Например: Нодира (мама) +998 …")} />
        </label>
      </div>

      {/* Salomatlik va izoh */}
      <h4 className={s.formSec}>{t("Salomatlik va izoh", "Здоровье и заметка")}</h4>
      <label className={`${s.formField} ${s.formFull}`}>
        {t("Tibbiy ma'lumot", "Медицинская информация")}
        <textarea
          className={s.noteInput}
          rows={2}
          value={f.medical}
          onChange={set("medical")}
          placeholder={t("Allergiya, astma, oldingi jarohatlar, shifokor cheklovlari", "Аллергия, астма, прошлые травмы, ограничения врача")}
        />
      </label>
      <label className={`${s.formField} ${s.formFull}`} style={{ marginTop: 8 }}>
        {t("Murabbiy uchun izoh", "Заметка тренера")}
        <textarea
          className={s.noteInput}
          rows={2}
          value={f.note}
          onChange={set("note")}
          placeholder={t("Xarakteri, qiziqishlari, nimaga e'tibor berish kerak", "Характер, интересы, на что обратить внимание")}
        />
      </label>

      <div className={s.cardActions}>
        <button type="button" className={s.ghost} onClick={onClose}>
          {t("Bekor qilish", "Отмена")}
        </button>
        <button type="button" className={s.testDayBtn} disabled={saving} onClick={submit}>
          {saving ? t("Saqlanmoqda…", "Сохранение…") : t("Saqlash", "Сохранить")}
        </button>
      </div>
    </Modal>
  );
}
