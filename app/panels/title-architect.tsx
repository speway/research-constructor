"use client";

import { useState } from "react";
import { uid, type Project, type StepProps } from "../project";

type Mode = "correlational" | "comparative" | "experimental" | "longitudinal";

export function TitleArchitect({ project, update }: { project: Project; update: StepProps["update"] }) {
  const [iv, setIv] = useState("стратегий регуляции эмоций");
  const [dv, setDv] = useState("академического стресса");
  const [pop, setPop] = useState("студентов младших курсов");
  const [mode, setMode] = useState<Mode>(
    project.design === "experimental"
      ? "experimental"
      : project.design === "longitudinal"
        ? "longitudinal"
        : "correlational",
  );
  const [notice, setNotice] = useState("");

  const cleanIv = iv.trim() || "фактора X";
  const cleanDv = dv.trim() || "показателя Y";
  const cleanPop = pop.trim() || "взрослых участников";

  const generated = (() => {
    if (mode === "experimental") {
      return {
        topic: `Влияние ${cleanIv} на уровень ${cleanDv} у ${cleanPop}: экспериментальная проверка`,
        object: `Психическая регуляция и динамика ${cleanDv} у ${cleanPop}`,
        subject: `Причинный эффект манипуляции «${cleanIv}» на показатели ${cleanDv}`,
        question: `Изменяет ли целенаправленное воздействие по параметру «${cleanIv}» уровень ${cleanDv} у ${cleanPop} по сравнению с контрольной группой?`,
        aim: `Экспериментально проверить влияние ${cleanIv} на выраженность ${cleanDv} у ${cleanPop}.`,
        h1: `В экспериментальной группе с воздействием по параметру «${cleanIv}» итоговые показатели ${cleanDv} будут статистически значимо отличаться от контрольной группы.`,
        h0: `Между экспериментальной и контрольной группами отсутствуют статистически значимые различия по уровню ${cleanDv}.`,
        languageNote: "Причинный глагол «влияние» корректен только при рандомизации и контрольной группе.",
      };
    }
    if (mode === "comparative") {
      return {
        topic: `Различия в выраженности ${cleanDv} в зависимости от ${cleanIv} у ${cleanPop}`,
        object: `Особенности ${cleanDv} у ${cleanPop}`,
        subject: `Межгрупповые различия показателей ${cleanDv} при разных уровнях ${cleanIv}`,
        question: `Различается ли выраженность ${cleanDv} между подгруппами ${cleanPop}, выделенными по признаку ${cleanIv}?`,
        aim: `Выявить и сопоставить различия в уровне ${cleanDv} у подгрупп ${cleanPop} с разным профилем ${cleanIv}.`,
        h1: `Подгруппы ${cleanPop}, различающиеся по параметру «${cleanIv}», демонстрируют статистически значимые различия по уровню ${cleanDv}.`,
        h0: `Выраженность ${cleanDv} статистически не различается между сравниваемыми подгруппами ${cleanPop}.`,
        languageNote: "Корректный не-причинный язык: «различия между группами» без недоказанного утверждения о причине.",
      };
    }
    if (mode === "longitudinal") {
      return {
        topic: `Динамика ${cleanDv} и прогностическая роль ${cleanIv} у ${cleanPop}: лонгитюдное исследование`,
        object: `Временная динамика ${cleanDv} у ${cleanPop}`,
        subject: `Прогностическая связь исходных показателей ${cleanIv} с последующими изменениями ${cleanDv}`,
        question: `Предсказывает ли исходный уровень ${cleanIv} изменение выраженности ${cleanDv} у ${cleanPop} на последующем этапе измерения?`,
        aim: `Оценить динамику ${cleanDv} и прогностический вклад ${cleanIv} у ${cleanPop} во времени.`,
        h1: `Более высокие исходные значения ${cleanIv} статистически значимо предсказывают изменение уровня ${cleanDv} при повторном замере.`,
        h0: `Исходные показатели ${cleanIv} не связаны с последующим изменением уровня ${cleanDv} у ${cleanPop}.`,
        languageNote: "Временной порядок замеров усиливает обоснование прогноза, но без манипуляции остаётся риск третьих переменных.",
      };
    }
    return {
      topic: `Связь ${cleanIv} с выраженностью ${cleanDv} у ${cleanPop}`,
      object: `Психологические особенности ${cleanDv} у ${cleanPop}`,
      subject: `Взаимосвязь показателей ${cleanIv} и выраженности ${cleanDv}`,
      question: `Как связаны показатели ${cleanIv} с уровнем ${cleanDv} у ${cleanPop}?`,
      aim: `Выявить и описать характер связи между ${cleanIv} и выраженностью ${cleanDv} у ${cleanPop}.`,
      h1: `Между показателями ${cleanIv} и выраженностью ${cleanDv} у ${cleanPop} существует статистически значимая связь.`,
      h0: `Между показателями ${cleanIv} и выраженностью ${cleanDv} у ${cleanPop} отсутствует статистически значимая линейная или монотонная связь.`,
      languageNote: "Безопасный корреляционный язык: «связь / взаимосвязь» вместо запрещённого без эксперимента «влияет».",
    };
  })();

  function applyAll() {
    update("topic", generated.topic);
    update("object", generated.object);
    update("subject", generated.subject);
    update("question", generated.question);
    update("aim", generated.aim);
    update("hypotheses", [
      { id: uid(), text: generated.h1, type: "directional" },
      { id: uid(), text: generated.h0, type: "null" },
    ]);
    setNotice("Тема, объект, предмет, цель, вопрос и пара H₁ / H₀ перенесены в поля ниже.");
  }

  return (
    <section className="form-card title-architect" aria-labelledby="architect-title">
      <div className="sector-eyebrow">Архитектор формулировок · без ошибок причинного языка</div>
      <h3 id="architect-title">Соберите согласованный каркас темы, цели и пары H₁ / H₀</h3>
      <p>
        Введите ключевые понятия — конструктор подберёт методологически строгие глаголы под выбранный тип
        исследования.
      </p>

      <div className="architect-grid">
        <label className="field">
          <span className="field__label">Предиктор / фактор (в род. падеже)</span>
          <input value={iv} onChange={(e) => setIv(e.target.value)} maxLength={90} />
        </label>
        <label className="field">
          <span className="field__label">Целевой феномен / DV (в род. падеже)</span>
          <input value={dv} onChange={(e) => setDv(e.target.value)} maxLength={90} />
        </label>
        <label className="field">
          <span className="field__label">Выборка (у кого?)</span>
          <input value={pop} onChange={(e) => setPop(e.target.value)} maxLength={80} />
        </label>
        <label className="field">
          <span className="field__label">Логика дизайна</span>
          <select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
            <option value="correlational">Корреляционный (связь)</option>
            <option value="comparative">Сравнительный (различия групп)</option>
            <option value="longitudinal">Лонгитюдный (прогноз во времени)</option>
            <option value="experimental">Экспериментальный (влияние)</option>
          </select>
        </label>
      </div>

      <div className="architect-preview">
        <p>
          <strong>Тема:</strong> {generated.topic}
        </p>
        <p>
          <strong>H₁:</strong> {generated.h1}
        </p>
        <p>
          <strong>H₀:</strong> {generated.h0}
        </p>
        <small>{generated.languageNote}</small>
      </div>

      <div className="power-actions">
        <button type="button" className="button button--ink" onClick={applyAll}>
          Применить каркас в проект
        </button>
      </div>
      <p role="status" aria-live="polite" className="field__hint">
        {notice}
      </p>
    </section>
  );
}
