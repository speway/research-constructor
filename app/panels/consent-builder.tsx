"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Download, FileCheck2 } from "lucide-react";
import { useCurrentYear } from "../current-year";
import type { Project } from "../project";

export function ConsentBuilder({
  project,
  onApply,
}: {
  project: Project;
  onApply: (text: string) => void;
}) {
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [isMinor, setIsMinor] = useState(false);
  const [hasDebriefing, setHasDebriefing] = useState(true);
  const [hasRecording, setHasRecording] = useState(false);
  const [contact, setContact] = useState("Руководитель / кафедра психологии · research@example.edu");
  const [status, setStatus] = useState("");
  const currentYear = useCurrentYear();

  const minutes = Math.max(
    5,
    project.methods.reduce((sum, m) => sum + (m.minutes || 0), 0),
  );

  const consentText = useMemo(() => {
    const title = project.title.trim() || "[Название исследования]";
    const aim = project.aim.trim() || "[укажите цель исследования понятным языком без спецтерминов]";
    const risk =
      project.risk.trim() ||
      "Участие не предполагает медицинского или физического риска; при появлении эмоционального дискомфорта вы можете сделать паузу или завершить участие без объяснения причин.";
    const withdrawal =
      project.withdrawal.trim() ||
      "Вы вправе отказаться от участия в любой момент без каких-либо негативных последствий для учёбы, работы или отношений с организацией.";
    const storage =
      project.storage.trim() ||
      "Данные используются исключительно в обобщённом виде для научных и учебных целей и хранятся в защищённом виде с ограниченным доступом.";

    const blocks = [
      `ИНФОРМИРОВАННОЕ СОГЛАСИЕ УЧАСТНИКА ИССЛЕДОВАНИЯ`,
      `Исследование: «${title}»`,
      ``,
      `1. Цель и процедура`,
      `Вас приглашают принять участие в психологическом исследовании. Цель: ${aim}. Прохождение займёт ориентировочно ${minutes} мин.`,
      ``,
      `2. Добровольность и право на отказ`,
      withdrawal,
      ``,
      `3. Конфиденциальность и хранение данных`,
      isAnonymous
        ? `Сбор данных полностью анонимен: ФИО, контакты и иные прямые идентификаторы не собираются. ${storage}`
        : `Используется псевдонимизация: вашим ответам присваивается индивидуальный код, а ключ соответствия хранится отдельно и уничтожается по завершении сбора данных. ${storage}`,
      hasRecording
        ? `Аудио- или видеозапись ведётся только с вашего отдельного согласия, расшифровывается без указания личных данных и удаляется после обработки.`
        : "",
      ``,
      `4. Возможные неудобства и поддержка`,
      risk,
      hasDebriefing
        ? `После завершения вы получите краткое пояснение цели и результатов исследования (дебрифинг), а при необходимости — контакты психологической службы поддержки.`
        : "",
      ``,
      `5. Контакты исследователя`,
      `Вопросы по процедуре и правам участника: ${contact.trim() || "[укажите рабочий e-mail исследователя]"}.`,
      `Исследование проводится с опорой на Этический кодекс психолога (РПО).`,
      ``,
      isMinor
        ? `ПОДТВЕРЖДЕНИЕ (для участников до 18 лет):\nЯ, родитель / законный представитель участника, ознакомлен(а) с условиями исследования и даю согласие на добровольное участие ребёнка (при его собственном согласии).\nПодпись: ___________________   Дата: «___» __________ ${currentYear} г.`
        : `ПОДТВЕРЖДЕНИЕ УЧАСТНИКА:\nНажимая «Согласен(на)» или ставя подпись ниже, я подтверждаю, что мне исполнилось 18 лет, я прочитал(а) информацию выше, получил(а) ответы на вопросы и добровольно соглашаюсь участвовать.\nПодпись / отметка: ___________________   Дата: «___» __________ ${currentYear} г.`,
    ];
    return blocks.filter((line, idx, arr) => !(line === "" && arr[idx - 1] === "")).join("\n");
  }, [project, minutes, isAnonymous, isMinor, hasDebriefing, hasRecording, contact, currentYear]);

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(consentText);
      setStatus("Текст информированного согласия скопирован.");
    } catch {
      setStatus("Не удалось скопировать автоматически.");
    }
  }

  function downloadTxt() {
    const blob = new Blob([consentText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "informed-consent.txt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
    setStatus("Файл informed-consent.txt сохранён.");
  }

  return (
    <section className="form-card consent-studio" aria-labelledby="consent-studio-title">
      <div className="consent-studio-head">
        <div>
          <span className="eyebrow">Мастер ИДС · по Этическому кодексу РПО</span>
          <h3 id="consent-studio-title">Генератор бланка информированного согласия</h3>
          <p className="hint">
            Автоматически подтягивает название, цель, длительность ({minutes} мин), риски и хранение из вашего
            текущего проекта.
          </p>
        </div>
      </div>

      <div className="consent-toggles">
        <label className="check-item">
          <input type="checkbox" checked={isAnonymous} onChange={(e) => setIsAnonymous(e.target.checked)} />
          <span className="fake-check"><Check size={14} /></span>
          <span>Полная анонимность (без ФИО и кодов сопоставления)</span>
        </label>
        <label className="check-item">
          <input type="checkbox" checked={isMinor} onChange={(e) => setIsMinor(e.target.checked)} />
          <span className="fake-check"><Check size={14} /></span>
          <span>Участники до 18 лет (добавить блок согласия родителя)</span>
        </label>
        <label className="check-item">
          <input type="checkbox" checked={hasDebriefing} onChange={(e) => setHasDebriefing(e.target.checked)} />
          <span className="fake-check"><Check size={14} /></span>
          <span>Добавить блок дебрифинга и контакты поддержки</span>
        </label>
        <label className="check-item">
          <input type="checkbox" checked={hasRecording} onChange={(e) => setHasRecording(e.target.checked)} />
          <span className="fake-check"><Check size={14} /></span>
          <span>Ведётся аудио- или видеозапись интервью</span>
        </label>
      </div>

      <label className="field">
        <span>Рабочий контакт исследователя / кафедры</span>
        <input value={contact} onChange={(e) => setContact(e.target.value)} />
      </label>

      <pre className="consent-preview">{consentText}</pre>

      <div className="button-row">
        <button
          type="button"
          className="button button--ink"
          onClick={() => {
            onApply(consentText);
            setStatus("Бланк подставлен в поле согласия проекта.");
          }}
        >
          <FileCheck2 size={16} />
          Подставить в проект
        </button>
        <button type="button" className="button button--ghost" onClick={copyDraft}>
          <Copy size={16} />
          Скопировать текст
        </button>
        <button type="button" className="button button--ghost" onClick={downloadTxt}>
          <Download size={16} />
          Скачать .txt для печати
        </button>
      </div>
      {status && (
        <p role="status" aria-live="polite" className="hint">
          {status}
        </p>
      )}
    </section>
  );
}
