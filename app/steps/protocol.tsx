import { Check, ListChecks, Plus, Trash2 } from "lucide-react";
import { DecisionItem, uid, StepProps } from "../project";
import { Field, SectionHead, Tip, revealEditor } from "../ui";

export function ProtocolStep({ project, update }: StepProps) {
  const items = [
    "Вопросы и гипотезы",
    "Первичный исход",
    "Размер и правило остановки",
    "Критерии исключения",
    "Процедура и порядок",
    "Основной анализ",
    "Пропуски и выбросы",
    "Разведочные анализы отдельно",
  ];
  const toggle = (item: string) =>
    update(
      "preregistrationChecks",
      project.preregistrationChecks.includes(item)
        ? project.preregistrationChecks.filter((v) => v !== item)
        : [...project.preregistrationChecks, item],
    );
  const setDecision = (id: string, patch: Partial<DecisionItem>) =>
    update(
      "decisionLog",
      project.decisionLog.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  const addDecision = () =>
    update("decisionLog", [
      ...project.decisionLog,
      {
        id: uid(),
        date: new Date().toLocaleDateString("sv-SE"),
        decision: "",
        rationale: "",
        timing: "before-data",
        status: "planned",
      },
    ]);
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Процедура и пререгистрация"
        text="Опишите последовательность действий от приглашения участника до подготовки данных. Отдельно зафиксируйте пилот, правило остановки и решения до анализа."
      />
      <div className="protocol-flow">
        {["Приглашение", "Согласие", "Инструкция", "Задания", "Дебрифинг", "Подготовка данных"].map(
          (item, i) => (
            <span key={item}>
              <b>{i + 1}</b>
              {item}
            </span>
          ),
        )}
      </div>
      <div className="form-card form-grid">
        <Field
          label="Пошаговая процедура"
          hint="Порядок, длительность, рандомизация, перерывы, инструкции, дебрифинг"
          wide
        >
          <textarea
            rows={7}
            value={project.procedure}
            onChange={(e) => update("procedure", e.target.value)}
          />
        </Field>
        <Field label="Пилотирование" hint="Что проверяете и что будет основанием для изменения">
          <textarea
            rows={4}
            value={project.pilotPlan}
            onChange={(e) => update("pilotPlan", e.target.value)}
          />
        </Field>
        <Field
          label="Правило завершения сбора"
          hint="Фиксированный N, дата или обоснованный критерий достаточности"
        >
          <textarea
            rows={4}
            value={project.stoppingRule}
            onChange={(e) => update("stoppingRule", e.target.value)}
          />
        </Field>
      </div>
      <div className="prereg-card">
        <div>
          <span className="eyebrow">До просмотра исходов</span>
          <h3>Пакет пререгистрации</h3>
          <p>
            {project.preregistrationChecks.length} из {items.length} решений зафиксировано
          </p>
        </div>
        <div>
          {items.map((item) => (
            <label className="light-check" key={item}>
              <input
                type="checkbox"
                checked={project.preregistrationChecks.includes(item)}
                onChange={() => toggle(item)}
              />
              <span>
                <Check size={14} />
              </span>
              {item}
            </label>
          ))}
        </div>
      </div>
      <div id="decisions" tabIndex={-1} className="decision-log-head">
        <div>
          <span className="eyebrow">Журнал решений</span>
          <h3>Что изменилось в плане и почему?</h3>
          <p>
            План можно менять. Журнал сохраняет, что изменилось, почему и было ли это до или после просмотра
            данных.
          </p>
        </div>
        <button
          className="button button--soft"
          onClick={() => {
            addDecision();
            revealEditor(".decision-log article:last-child");
          }}
        >
          <Plus size={16} /> Записать решение
        </button>
      </div>
      <div className="decision-log">
        {project.decisionLog.map((item, index) => (
          <article key={item.id}>
            <div className="decision-log__head">
              <span>D{String(index + 1).padStart(2, "0")}</span>
              <input
                type="date"
                aria-label={`Дата решения ${index + 1}`}
                value={item.date}
                onChange={(event) => setDecision(item.id, { date: event.target.value })}
              />
              <select
                aria-label={`Момент решения ${index + 1}`}
                value={item.timing}
                onChange={(event) =>
                  setDecision(item.id, { timing: event.target.value as DecisionItem["timing"] })
                }
              >
                <option value="before-data">До просмотра данных</option>
                <option value="after-data">После просмотра данных</option>
              </select>
              <select
                aria-label={`Статус решения ${index + 1}`}
                value={item.status}
                onChange={(event) =>
                  setDecision(item.id, { status: event.target.value as DecisionItem["status"] })
                }
              >
                <option value="planned">Запланировано</option>
                <option value="adopted">Принято</option>
                <option value="revised">Пересмотрено</option>
              </select>
              <button
                className="icon-button"
                aria-label={`Удалить решение ${index + 1}`}
                onClick={() =>
                  update(
                    "decisionLog",
                    project.decisionLog.filter((decision) => decision.id !== item.id),
                  )
                }
              >
                <Trash2 size={16} />
              </button>
            </div>
            <Field label="Что решено" wide>
              <textarea
                rows={2}
                value={item.decision}
                onChange={(event) => setDecision(item.id, { decision: event.target.value })}
                placeholder="Например: заменить основной тест на модель Уэлча"
              />
            </Field>
            <Field label="Основание и влияние на вывод" wide>
              <textarea
                rows={2}
                value={item.rationale}
                onChange={(event) => setDecision(item.id, { rationale: event.target.value })}
                placeholder="Что стало основанием и меняет ли решение подтверждающий статус анализа?"
              />
            </Field>
          </article>
        ))}
      </div>
      {!project.decisionLog.length && (
        <div className="decision-empty">
          <ListChecks />
          <div>
            <strong>Пока решений нет</strong>
            <p>Записывайте сюда изменения после пилота, замечаний руководителя и технических ограничений.</p>
          </div>
        </div>
      )}
      <Tip>
        Изменить план можно. Нельзя скрыть изменение: отметьте, что и почему было изменено, и отделите
        подтверждающий анализ от разведочного.
      </Tip>
    </section>
  );
}
