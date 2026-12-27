"use client";

import { useMemo, useState } from "react";
import { Check, Copy, ShieldAlert } from "lucide-react";
import type { Project } from "../project";
import { designOptions } from "../workflow";

interface DefenseItem {
  id: string;
  angle: string;
  question: string;
  why: string;
  answerFrame: string;
}

export function DefensePrep({ project }: { project: Project }) {
  const [readyIds, setReadyIds] = useState<string[]>([]);
  const [status, setStatus] = useState("");

  const items = useMemo<DefenseItem[]>(() => {
    const designLabel =
      designOptions.find(([id]) => id === project.design)?.[1] ?? project.design;
    const isExp = /эксперимент|experiment/i.test(project.design + " " + designLabel);
    const n = Number(project.sampleSize) || 0;
    const methodNames = project.methods.map((m) => m.name).filter(Boolean).slice(0, 3);
    const hasConfounders = project.variables.some((v) => v.role === "covariate");

    return [
      {
        id: "causal",
        angle: "Каузальность и дизайн",
        question: isExp
          ? `Как вы гарантируете, что наблюдаемый сдвиг вызван именно вашим воздействием, а не эффектом ожидания или побочными факторами?`
          : `Почему выбран дизайн «${designLabel}» и не подменяете ли вы в выводах статистическую связь причинно-следственным утверждением?`,
        why: "Комиссия проверяет, соответствует ли сила выводов реальной силе дизайна.",
        answerFrame: isExp
          ? `Укажите способ рандомизации/контроля, проверку исходной эквивалентности групп и то, что альтернативные объяснения учтены в ограничениях.`
          : `Подчеркните, что дизайн фиксирует сопряжённость/различия без утверждения причины; в тексте и выводах используются некаузальные формулировки («связь», «предиктор», «различия»).`,
      },
      {
        id: "sample",
        angle: "Объём и состав выборки",
        question:
          n > 0
            ? `Достаточен ли плановый объём выборки (N = ${n}) для обнаружения ожидаемого эффекта и как вы учитываете возможный отсев?`
            : `Чем обоснован планируемый объём выборки и какую статистическую мощность он обеспечивает?`,
        why: "Частая претензия рецензентов — произвольное число респондентов «сколько удалось собрать».",
        answerFrame: `Сошлитесь на априорный расчёт мощности (например, α = 0,05, мощность 0,80–0,90 для ожидаемого эффекта) и заложенный буфер на брак/отсев анкет.`,
      },
      {
        id: "psychometrics",
        angle: "Валидность и адаптация методик",
        question: methodNames.length
          ? `Какие психометрические показатели (α Кронбаха, русскоязычная адаптация) есть у методик: ${methodNames.join(", ")}?`
          : `Почему выбраны именно эти диагностические методики и проверена ли их надёжность на вашей выборке?`,
        why: "Использование неадаптированных переводов или устаревших норм снижает достоверность данных.",
        answerFrame: `Назовите авторов русскоязычной адаптации и добавьте, что внутреннюю согласованность (α Кронбаха / ω Макдональда) вы отдельно посчитаете на собственных данных.`,
      },
      {
        id: "confounders",
        angle: "Контроль побочных переменных",
        question: hasConfounders
          ? `Вы отметили побочные переменные — как именно они контролируются на этапе отбора или в статистической модели?`
          : `Какие неучтённые факторы (возраст, уровень нагрузки, социальная желательность) могут исказить результат?`,
        why: "Показывает методологическую зрелость и понимание угроз внутренней валидности.",
        answerFrame: `Разделите факторы, которые вы фиксируете критериями отбора (возраст, статус), и ковариаты, которые включаете в анализ или честно выносите в раздел ограничений.`,
      },
      {
        id: "analysis",
        angle: "Допущения статистики и эффекты",
        question: `Что вы будете делать, если распределение данных нарушит нормальность или дисперсии групп окажутся неравными?`,
        why: "Комиссия проверяет, что план анализа продуман заранее, а не подгонялся под p < 0,05.",
        answerFrame: `Назовите резервный план (например, критерий Уэлча при неравных дисперсиях, Манна—Уитни / Спирмен или бутстрэп при сильной асимметрии) и подчеркните отчёт размера эффекта и 95% ДИ.`,
      },
      {
        id: "ethics",
        angle: "Этика и защита данных",
        question: `Как обеспечивается добровольность участия (особенно при наборе среди студентов или сотрудников) и хранение данных?`,
        why: "Обязательный блок этической экспертизы по стандартам РПО и вузовских комиссий.",
        answerFrame: `Отметьте информированное согласие, право выйти в любой момент без санкций, отсутствие персональных идентификаторов в рабочей таблице и ограниченный доступ к данным.`,
      },
      {
        id: "practical",
        angle: "Научная и практическая значимость",
        question: `Что конкретно изменит ваш результат для психолога-практика или будущих исследований, если основная гипотеза не подтвердится?`,
        why: "Нулевой результат — тоже научный результат, если исследование спроектировано строго.",
        answerFrame: `Объясните: при достаточной мощности неподтверждение H₁ сужает круг объяснений, проверяет границы теории на данной выборке и даёт ориентир для следующего дизайна.`,
      },
    ];
  }, [project]);

  function toggleReady(id: string) {
    setReadyIds((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
  }

  async function copySheet() {
    const text = [
      `Подготовка к предзащите · ${project.title || "Проект исследования"}`,
      `Готово ответов: ${readyIds.length} из ${items.length}`,
      "",
      ...items.map(
        (it, i) =>
          `${i + 1}. [${it.angle}] ${it.question}\n   Каркас ответа: ${it.answerFrame}`,
      ),
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Шпаргалка вопросов предзащиты скопирована.");
    } catch {
      setStatus("Не удалось скопировать автоматически.");
    }
  }

  return (
    <section className="form-card defense-prep" aria-labelledby="defense-prep-title">
      <div className="consent-studio-head">
        <div>
          <span className="eyebrow">Репетиция предзащиты · по вашему проекту</span>
          <h3 id="defense-prep-title">Вопросы рецензента и комиссии ({readyIds.length} / {items.length})</h3>
          <p className="hint">
            Список собран автоматически под ваш дизайн, объём выборки и методики. Отмечайте вопросы, на которые
            уже готовы ответить спокойно и с аргументами.
          </p>
        </div>
        <button type="button" className="button button--ghost" onClick={copySheet}>
          <Copy size={16} />
          Скопировать шпаргалку
        </button>
      </div>

      <div className="defense-list">
        {items.map((item, idx) => {
          const done = readyIds.includes(item.id);
          return (
            <article key={item.id} className={`defense-card ${done ? "is-ready" : ""}`}>
              <div className="defense-card-top">
                <span className="eyebrow">0{idx + 1} · {item.angle}</span>
                <label className="defense-check">
                  <input type="checkbox" checked={done} onChange={() => toggleReady(item.id)} />
                  <span className="fake-check"><Check size={14} /></span>
                  <span>{done ? "Готов(а)" : "Отрепетировать"}</span>
                </label>
              </div>
              <h4>{item.question}</h4>
              <p className="defense-why">
                <ShieldAlert size={15} aria-hidden="true" /> {item.why}
              </p>
              <details className="defense-frame">
                <summary>Как аргументированно ответить</summary>
                <p>{item.answerFrame}</p>
              </details>
            </article>
          );
        })}
      </div>

      {status && (
        <p role="status" aria-live="polite" className="hint">
          {status}
        </p>
      )}
    </section>
  );
}
