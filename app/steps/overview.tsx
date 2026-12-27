import { useStrokeDraw } from "../use-stroke-draw";
import { ArrowRight, ChevronRight, Radar, FolderOpen, SlidersHorizontal, Compass } from "lucide-react";
import { researchPathways } from "../research-data";
import { TopicProfile } from "../research-logic";
import { StepId, ProjectTemplate, projectTemplates, StepProps } from "../project";
import { steps, phaseIcons } from "../workflow";
import { Review } from "../use-review";
import { Field } from "../ui";
import { PrivacyNote } from "../navigation";

export function OverviewStep({
  project,
  update,
  review,
  go,
  openLab,
  applyTemplate,
  privateSession,
}: StepProps & {
  review: Review;
  go: (step: StepId) => void;
  openLab: () => void;
  applyTemplate: (t: ProjectTemplate) => void;
  privateSession: boolean;
}) {
  const chart = useStrokeDraw();
  const { done, audit, readiness, phaseHealth, nextActions } = review;
  const [next, ...later] = nextActions;
  return (
    <>
      <section className="overview-head">
        <div>
          <span className="sector-eyebrow">
            <FolderOpen size={17} />
            01 / Текущий проект
          </span>
          <h1 title={project.title}>{project.title || "Исследование без названия"}</h1>
          <p>
            {project.level} <span>·</span> {project.field}
          </p>
        </div>
        <div className="overview-readiness">
          <div
            className="meter"
            role="meter"
            aria-label="Готовность плана"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={readiness}
          >
            <svg ref={chart} viewBox="0 0 80 80" fill="none" aria-hidden="true">
              <circle cx="40" cy="40" r="36" stroke="var(--line)" />
              <circle
                cx="40"
                cy="40"
                r="36"
                stroke="var(--accent)"
                data-draw={readiness}
                pathLength="100"
                strokeDasharray={`${readiness} 100`}
                transform="rotate(-90 40 40)"
              />
            </svg>
            <strong>{readiness}%</strong>
          </div>
          <div>
            <button className="trace-link" onClick={()=>go("audit")}>Трасса аудита готовности →</button>
            <small>
              {done} из {audit.length} контрольных точек
            </small>
          </div>
        </div>
      </section>
      <section className="phase-tiles" aria-label="Этапы исследования">
        {phaseHealth.map((phase, i) => {
          const Icon = phaseIcons[i];
          return (
            <button key={phase.title} title={phase.text} onClick={() => go(phase.ids[0])}>
              <Icon size={19} />
              <span>{phase.title}</span>
              <b>{phase.score}%</b>
              <span className="progress">
                <i style={{ width: phase.score + "%" }} />
              </span>
            </button>
          );
        })}
      </section>
      <details className="template-picker">
        <summary>Быстрые шаблоны исследования</summary>
        <div>
          {projectTemplates.map((template) => (
            <button key={template.id} onClick={() => applyTemplate(template)}>
              <strong>{template.label}</strong>
              <span>{template.description}</span>
              <ArrowRight size={15} />
            </button>
          ))}
        </div>
      </details>
      <div className="overview-workspace">
        <section className="overview-form form-card">
          <div className="passport-head">
            <SlidersHorizontal size={21} />
            <h2>Параметры проекта</h2>
          </div>
          <div className="form-grid">
            <Field label="Рабочее название" wide>
              <input value={project.title} onChange={(e) => update("title", e.target.value)} />
            </Field>
            <Field label="Подход">
              <select value={project.pathway} onChange={(e) => update("pathway", e.target.value)}>
                {researchPathways.map((pathway) => (
                  <option key={pathway.id} value={pathway.id}>
                    {pathway.title}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Формат проекта">
              <select value={project.level} onChange={(e) => update("level", e.target.value)}>
                <option>Исследовательский проект</option>
                <option>Курсовая работа</option>
                <option>ВКР бакалавра</option>
                <option>Курсовая работа магистра</option>
                <option>Магистерская диссертация</option>
                <option>Статья</option>
                <option>Пилотное исследование</option>
                <option>Самостоятельный проект</option>
              </select>
            </Field>
            <Field label="Профиль проверки" hint="Определяет подсказки и критерии проверки">
              <select
                value={project.requirementProfile}
                onChange={(e) => update("requirementProfile", e.target.value as TopicProfile)}
              >
                <option value="universal">Универсальный</option>
                <option value="msu-branch">Учебная работа · ТФ МГУ</option>
                <option value="article">Научная статья</option>
              </select>
            </Field>
            <Field label="Область психологии">
              <select value={project.field} onChange={(e) => update("field", e.target.value)}>
                <option>Общая психология</option>
                <option>Социальная психология</option>
                <option>Психология личности</option>
                <option>Психология развития</option>
                <option>Организационная психология</option>
                <option>Клиническая психология</option>
                <option>Психофизиология</option>
                <option>Психометрика</option>
                <option>Междисциплинарное исследование</option>
              </select>
            </Field>
            <Field label="Срок">
              <input
                type="date"
                value={project.deadline}
                onChange={(e) => update("deadline", e.target.value)}
              />
            </Field>
            <Field label="Научный руководитель">
              <input
                placeholder="Имя и степень, если есть"
                value={project.supervisor}
                onChange={(e) => update("supervisor", e.target.value)}
              />
            </Field>
          </div>
        </section>
        <aside className="overview-next">
          <div className="next-box">
            <button className="primary-next" onClick={() => go(next?.step ?? "audit")}>
              <span>
                <Compass size={18} />
                Следующее действие
              </span>
              <strong>
                {next?.step === "logic" && !project.topic.trim()
                  ? "Сформулируйте тему исследования"
                  : next
                    ? "Проверьте пункт «" + next.label + "»"
                    : "Проверьте связность и ограничения"}
              </strong>
              <b>
                {steps.find((s) => s.id === next?.step)?.label ?? "Аудит готовности"}
                <ArrowRight size={17} />
              </b>
            </button>
            {later.length > 0 && (
              <details>
                <summary>Далее по плану</summary>
                {later.map((item) => (
                  <button key={item.step} onClick={() => go(item.step)}>
                    {item.label}
                    <ChevronRight size={16} />
                  </button>
                ))}
              </details>
            )}
          </div>
          <button className="quiet-tool" onClick={openLab}>
            <Radar size={20} />
            Радар проекта
            <ArrowRight size={17} />
          </button>

          <PrivacyNote privateSession={privateSession} />
        </aside>
      </div>
    </>
  );
}
