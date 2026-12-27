import { AuditTrace } from "../panels/audit-trace";
import { CoherenceRadar } from "../panels/radar";
import { ArrowRight, Check, FileText, Gauge, ShieldCheck, WandSparkles } from "lucide-react";
import { useState } from "react";
import { StepId, Project, reviewerQuestions, filled, StepProps } from "../project";
import { SectionHead, revealEditor } from "../ui";

export function AuditStep({
  project,
  update,
  audit,
  readiness,
  go,
  exportDocx,
  signals,
}: {
  project: Project;
  update: StepProps["update"];
  audit: { label: string; ok: boolean; step: StepId; group?: string }[];
  readiness: number;
  go: (id: StepId) => void;
  exportDocx: () => void;
  signals: { level: "critical" | "warning" | "good"; title: string; text: string; step: StepId }[];
}) {
  const critical = audit.filter((item) => !item.ok);
  const [reviewId, setReviewId] = useState<(typeof reviewerQuestions)[number]["id"]>(reviewerQuestions[0].id);
  function selectReview(id: typeof reviewId) {
    setReviewId(id);
    revealEditor(".red-team-work");
  }
  const currentReview = reviewerQuestions.find((item) => item.id === reviewId) || reviewerQuestions[0];
  const answered = reviewerQuestions.filter((item) => filled(project.reviewResponses[item.id] || "")).length;
  const nextUnanswered = reviewerQuestions.find(
    (item) => item.id !== reviewId && !filled(project.reviewResponses[item.id] || ""),
  );
  const setReviewAnswer = (value: string) =>
    update("reviewResponses", { ...project.reviewResponses, [currentReview.id]: value });
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Аудит связности"
        text="Проверьте соответствие вопроса, теории, показателей, дизайна, анализа и границ вывода. Аудит оценивает структуру, а не научную истинность."
      />
      <AuditTrace {...{audit,signals,readiness,go}} />
      <CoherenceRadar audit={audit} go={go} />
      <div className="audit-hero">
        <div className="audit-ring" style={{ "--score": `${readiness * 3.6}deg` } as React.CSSProperties}>
          <span>
            <b>{readiness}%</b>
            <small>готовность</small>
          </span>
        </div>
        <div>
          <span className="eyebrow eyebrow--light">Диагностика</span>
          <h3>
            {readiness >= 85
              ? "Проект можно выносить на предметное обсуждение"
              : readiness >= 55
                ? "Основа есть — закройте критические разрывы"
                : "Сначала соберите обязательный каркас"}
          </h3>
          <p>{project.title}</p>
          <button className="button button--amber" onClick={exportDocx}>
            <FileText size={17} /> Скачать проект
          </button>
        </div>
      </div>
      {signals.length > 0 && (
        <div className="signal-list">
          {signals.map((signal) => (
            <button
              key={signal.title}
              className={`signal-card signal-card--${signal.level}`}
              onClick={() => go(signal.step)}
            >
              <span>
                {signal.level === "critical"
                  ? "Критично"
                  : signal.level === "warning"
                    ? "Проверить"
                    : "Хорошо"}
              </span>
              <strong>{signal.title}</strong>
              <p>{signal.text}</p>
              <ArrowRight size={17} />
            </button>
          ))}
        </div>
      )}
      <div className="red-team-lab">
        <div className="red-team-head">
          <div>
            <span className="eyebrow eyebrow--light">Вопросы рецензента</span>
            <h3>Критические вопросы к проекту</h3>
            <p>
              Ответ должен содержать конкретное решение, проверяемое основание или явно указанную границу
              вывода.
            </p>
          </div>
          <div className="red-team-score">
            <Gauge size={22} />
            <strong>
              {answered}/{reviewerQuestions.length}
            </strong>
            <span>ответов</span>
          </div>
        </div>
        <div className="red-team-grid">
          <div className="red-team-lenses">
            {reviewerQuestions.map((item, index) => (
              <button
                key={item.id}
                aria-pressed={item.id === currentReview.id}
                className={item.id === currentReview.id ? "active" : ""}
                onClick={() => selectReview(item.id)}
              >
                <span>
                  {filled(project.reviewResponses[item.id] || "") ? (
                    <Check size={14} />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </span>
                <strong>{item.lens}</strong>
              </button>
            ))}
          </div>
          <div className="red-team-work">
            <span>{currentReview.lens}</span>
            <h4>{currentReview.question}</h4>
            <textarea
              aria-label={currentReview.question}
              rows={6}
              value={project.reviewResponses[currentReview.id] || ""}
              onChange={(event) => setReviewAnswer(event.target.value)}
              placeholder="Сформулируйте ответ так, чтобы его можно было произнести руководителю или рецензенту…"
            />
            <div>
              <small>{(project.reviewResponses[currentReview.id] || "").trim().length} знаков</small>
              {nextUnanswered && (
                <button className="button button--amber" onClick={() => selectReview(nextUnanswered.id)}>
                  <WandSparkles size={16} /> Следующий незакрытый вопрос
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="audit-list">
        {audit.map((item) => (
          <button
            key={item.label}
            className={item.ok ? "audit-item audit-item--ok" : "audit-item"}
            onClick={() => go(item.step)}
          >
            <span>{item.ok ? <Check size={16} /> : <span>!</span>}</span>
            <strong>
              <small>{item.group}</small>
              {item.label}
            </strong>
            <em>{item.ok ? "готово" : "доработать"}</em>
            <ArrowRight size={17} />
          </button>
        ))}
      </div>
      <div className="killer-questions">
        <span className="eyebrow">Вопросы перед встречей</span>
        <h3>Проверьте себя как строгий рецензент</h3>
        <div>
          {[
            "Какой именно факт заставит отказаться от главной гипотезы?",
            "Почему выбранный метод измеряет нужный конструкт, а не соседний?",
            "На кого нельзя переносить полученный вывод?",
            "Какое альтернативное объяснение результата наиболее вероятно?",
            "Какие решения были приняты до, а какие — после просмотра данных?",
            critical.length
              ? `Что мешает закрыть пункт: «${critical[0].label}»?`
              : "Что научный руководитель, вероятнее всего, попросит уточнить?",
          ].map((q, i) => (
            <p key={q}>
              <b>{String(i + 1).padStart(2, "0")}</b>
              {q}
            </p>
          ))}
        </div>
      </div>
      <div className="audit-disclaimer">
        <ShieldCheck />
        <p>
          <b>Важно</b>Конструктор помогает проектировать и замечать разрывы, но не заменяет консультацию
          научного руководителя, локальные методические требования и решение этического комитета.
        </p>
      </div>
    </section>
  );
}
