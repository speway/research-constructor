import { useStrokeDraw } from "../use-stroke-draw";
import { ArrowRight, Check, Gauge, ListChecks, X } from "lucide-react";
import { useState } from "react";
import { buildRecruitmentStressScenario, evidenceHealth } from "../research-metrics";
import { StepId, StepProps, TraceNode } from "../project";
import { Field, Modal } from "../ui";

type Checks = { step: StepId; label: string; ok: boolean }[];
const axes: [string, StepId[]][] = [
  ["Вопрос", ["logic"]],
  ["Механизм", ["evidence"]],
  ["Измерение", ["variables", "methods"]],
  ["Дизайн", ["design", "protocol"]],
  ["Анализ", ["analysis"]],
  ["Этика & Данные", ["ethics"]],
];

export function CoherenceRadar({ audit, go }: { audit: Checks; go: (step: StepId) => void }) {
  const chart = useStrokeDraw();
  const scores = axes.map(([label, steps]) => {
    const checks = audit.filter((item) => steps.includes(item.step));
    const missing = checks.filter((item) => !item.ok);
    return { label, score: 1 - missing.length / checks.length, next: missing[0] };
  });
  const weakest = scores.reduce((a, b) => (a.score <= b.score ? a : b));
  const point = (i: number, radius: number) => {
    const angle = (i * Math.PI) / 3;
    return [180 + Math.sin(angle) * radius, 124 - Math.cos(angle) * radius];
  };
  const polygon = (scale?: number) =>
    scores.map(({ score }, i) => point(i, 84 * (scale ?? score)).join(",")).join(" ");
  return (
    <section className="coherence">
      <svg ref={chart}
        viewBox="0 0 360 258"
        role="img"
        aria-label={scores.map((a) => a.label + " " + Math.round(a.score * 100) + "%").join(", ")}
      >
        {[0.25, 0.5, 0.75, 1].map((scale) => (
          <polygon key={scale} points={polygon(scale)} fill="none" stroke="var(--control)" strokeWidth=".8" />
        ))}
        <polygon data-draw="100" pathLength="100" points={polygon()} fill="var(--accent)" fillOpacity=".2" stroke="var(--accent)" />
        {scores.map(({ label, score }, i) => {
          const [x, y] = point(i, 84);
          const [cx, cy] = point(i, 84 * score);
          const [tx, ty] = point(i, 111);
          return (
            <g key={label}>
              <line x1="180" y1="124" x2={x} y2={y} stroke="var(--control)" strokeDasharray="2 4" />
              <circle cx={cx} cy={cy} r="4" fill="var(--accent)" />
              <text x={tx} y={ty} textAnchor="middle" fontSize="13" fill="var(--ink)">
                {label}
                <tspan x={tx} dy="16" fontWeight="650">
                  {Math.round(score * 100)}%
                </tspan>
              </text>
            </g>
          );
        })}
      </svg>
      <div>
        <h3>{weakest.next ? "Уточните блок «" + weakest.label + "»" : "Все шесть направлений заполнены"}</h3>
        <p>Проценты показывают долю выполненных пунктов аудита, а не научное качество.</p>
        {weakest.next && (
          <>
            <p>Проверьте критерий «{weakest.next.label}».</p>
            <button className="button button--soft" onClick={() => go(weakest.next.step)}>
              Перейти к блоку →
            </button>
          </>
        )}
      </div>
    </section>
  );
}

export function ResearchLab({
  project,
  update,
  close,
  go,
  audit,
  traceNodes,
  readiness,
  feasibility,
}: StepProps & {
  close: () => void;
  go: (id: StepId, section?: "matrix" | "decisions") => void;
  audit: Checks;
  traceNodes: TraceNode[];
  readiness: number;
  feasibility: number;
}) {
  const [tab, setTab] = useState<"trace" | "field" | "decisions">("trace");
  const scenario = buildRecruitmentStressScenario({
    targetN: project.sampleSize,
    attritionRate: project.attrition,
    invalidRate: project.expectedInvalidRate,
    weeklyRate: project.recruitmentPerWeek,
    participantMinutes: project.methods.reduce((sum, method) => sum + method.minutes, 0),
  });
  const matrix = evidenceHealth(project.evidenceItems);
  const traceReady = traceNodes.filter((node) => node.ok).length;
  const claimContract =
    project.design === "experimental"
      ? {
          allowed:
            "Осторожная оценка причинного эффекта — только при выполненной манипуляции, корректном распределении и контроле реализации.",
          forbidden:
            "Нельзя скрывать нарушения рандомизации, fidelity и остаточные альтернативные объяснения.",
        }
      : project.design === "qualitative"
        ? {
            allowed:
              "Описание опыта, смыслов, процессов и контекстных механизмов с явной аналитической позицией.",
            forbidden: "Нельзя превращать насыщенное описание в статистическое обобщение на популяцию.",
          }
        : {
            allowed:
              "Связь, различия, прогноз или временная динамика в границах наблюдаемой выборки и дизайна.",
            forbidden:
              "Нельзя автоматически писать «влияет», «вызывает» или «определяет» без причинной идентификации.",
          };
  const jump = (step: StepId) => {
    close();
    go(step);
  };
  return (
    <Modal label="Радар проекта" className="research-lab-panel" close={close}>
      <div className="research-lab-head">
        <div>
          <h2>Радар проекта</h2>
        </div>
        <button className="icon-button" onClick={close} aria-label="Закрыть">
          <X />
        </button>
      </div>
      <div className="research-lab-scores">
        <div>
          <span>Каркас</span>
          <strong>{readiness}%</strong>
        </div>
        <div>
          <span>Выполнимость</span>
          <strong>{feasibility}%</strong>
        </div>
        <div>
          <span>Связность</span>
          <strong>
            {traceReady}/{traceNodes.length}
          </strong>
        </div>
      </div>
      <div className="research-lab-tabs">
        <button
          aria-pressed={tab === "trace"}
          className={tab === "trace" ? "active" : ""}
          onClick={() => setTab("trace")}
        >
          Цепочка вывода
        </button>
        <button
          aria-pressed={tab === "field"}
          className={tab === "field" ? "active" : ""}
          onClick={() => setTab("field")}
        >
          Полевой стресс-тест
        </button>
        <button
          aria-pressed={tab === "decisions"}
          className={tab === "decisions" ? "active" : ""}
          onClick={() => setTab("decisions")}
        >
          История решений
        </button>
      </div>
      <div className="research-lab-body" key={tab}>
        {tab === "trace" && (
          <>
            <CoherenceRadar audit={audit} go={jump} />
            <div className="trace-intro">
              <div>
                <strong>
                  {traceReady === traceNodes.length
                    ? "Связи определены"
                    : `${traceNodes.length - traceReady} из ${traceNodes.length} связей требуют уточнения`}
                </strong>
                <p>
                  Для каждого перехода укажите, почему из теории следует показатель, а из показателя —
                  допустимый вывод.
                </p>
              </div>
              <span>{Math.round((traceReady / traceNodes.length) * 100)}%</span>
            </div>
            <div className="trace-chain">
              {traceNodes.map((node, index) => (
                <button
                  key={node.id}
                  className={node.ok ? "trace-node trace-node--ok" : "trace-node"}
                  onClick={() => jump(node.step)}
                >
                  <span>{node.ok ? <Check size={16} /> : String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <strong>{node.label}</strong>
                    <small>{node.detail}</small>
                  </div>
                  <ArrowRight size={16} />
                </button>
              ))}
            </div>
            <div className="trace-evidence">
              <div>
                <span>Матрица литературы</span>
                <strong>{matrix.score}%</strong>
                <small>
                  {matrix.complete} из {matrix.total} источников разобрано
                </small>
              </div>
              <div>
                <span>Контраргумент</span>
                <strong>{matrix.hasCounterEvidence ? "есть" : "не найден"}</strong>
                <small>
                  {matrix.hasCounterEvidence
                    ? "Есть смешанный или противоречащий результат"
                    : "Добавьте источник с альтернативным или противоречащим результатом"}
                </small>
              </div>
              <button onClick={() => go("evidence", "matrix")}>
                Открыть матрицу <ArrowRight size={15} />
              </button>
            </div>
            <div className="claim-contract">
              <div>
                <span>Допустимый вывод</span>
                <p>{claimContract.allowed}</p>
              </div>
              <div>
                <span>Недопустимый вывод</span>
                <p>{claimContract.forbidden}</p>
              </div>
            </div>
          </>
        )}
        {tab === "field" && (
          <>
            <div className={`stress-verdict stress-verdict--${scenario.level}`}>
              <Gauge />
              <div>
                <span>Вердикт стресс-теста</span>
                <h3>
                  {scenario.level === "critical"
                    ? "План может сорваться"
                    : scenario.level === "warning"
                      ? "План чувствителен к потерям"
                      : "План имеет рабочий резерв"}
                </h3>
                <p>Стресс-сценарий: +15 п.п. отсева, +10 п.п. непригодных наблюдений и −30% темпа набора.</p>
              </div>
            </div>
            <div className="lab-inputs">
              <Field label="Целевой анализируемый N">
                <input
                  type="number"
                  min={1}
                  value={project.sampleSize}
                  onChange={(event) => update("sampleSize", Number(event.target.value))}
                />
              </Field>
              <Field label="Отсев, %">
                <input
                  type="number"
                  min={0}
                  max={95}
                  value={project.attrition}
                  onChange={(event) => update("attrition", Number(event.target.value))}
                />
              </Field>
              <Field label="Непригодные данные, %">
                <input
                  type="number"
                  min={0}
                  max={95}
                  value={project.expectedInvalidRate}
                  onChange={(event) => update("expectedInvalidRate", Number(event.target.value))}
                />
              </Field>
              <Field label="Приглашений в неделю">
                <input
                  type="number"
                  min={1}
                  value={project.recruitmentPerWeek}
                  onChange={(event) => update("recruitmentPerWeek", Number(event.target.value))}
                />
              </Field>
            </div>
            <div className="scenario-compare">
              <article>
                <span>Базовый сценарий</span>
                <strong>{scenario.base.weeks} нед.</strong>
                <b>{scenario.base.invited} приглашений</b>
                <small>{scenario.base.participantHours} ч суммарной нагрузки участников</small>
              </article>
              <article>
                <span>Стресс-сценарий</span>
                <strong>{scenario.stress.weeks} нед.</strong>
                <b>{scenario.stress.invited} приглашений</b>
                <small>
                  Темп {scenario.stress.weeklyRate}/нед., потери {scenario.stress.attritionRate}% +{" "}
                  {scenario.stress.invalidRate}%
                </small>
              </article>
            </div>
            <button className="button button--ink" onClick={() => jump("sample")}>
              Доработать выборку <ArrowRight size={16} />
            </button>
          </>
        )}
        {tab === "decisions" && (
          <>
            <div className="decision-radar-head">
              <div>
                <strong>
                  {project.decisionLog.length
                    ? `${project.decisionLog.length} решений записано`
                    : "Журнал пока пуст"}
                </strong>
                <p>
                  После просмотра данных изменение не запрещено — запрещено маскировать его под первоначальный
                  план.
                </p>
              </div>
              <button className="button button--soft" onClick={() => go("protocol", "decisions")}>
                Открыть журнал <ArrowRight size={16} />
              </button>
            </div>
            <div className="decision-radar-list">
              {project.decisionLog
                .slice(-5)
                .reverse()
                .map((item) => (
                  <article key={item.id}>
                    <span>{item.date || "без даты"}</span>
                    <strong>{item.decision || "Решение ещё не сформулировано"}</strong>
                    <p>{item.rationale || "Основание не записано"}</p>
                    <small>
                      {item.timing === "after-data" ? "после просмотра данных" : "до просмотра данных"} ·{" "}
                      {item.status === "revised"
                        ? "пересмотрено"
                        : item.status === "adopted"
                          ? "принято"
                          : "запланировано"}
                    </small>
                  </article>
                ))}
            </div>
            {!project.decisionLog.length && (
              <div className="decision-empty">
                <ListChecks />
                <div>
                  <strong>Начните с первого изменения</strong>
                  <p>Например: решение после пилота, замечание руководителя или вынужденная замена метода.</p>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
