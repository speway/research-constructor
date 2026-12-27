import { ModelDiagram } from "./model-diagram";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { VariableItem, uid, StepProps } from "../project";
import { Field, SectionHead, Tip } from "../ui";

export function VariablesStep({ project, update }: StepProps) {
  const roleNames: Record<VariableItem["role"], string> = {
    predictor: "Предиктор / фактор",
    outcome: "Исход",
    mediator: "Медиатор",
    moderator: "Модератор",
    covariate: "Ковариата",
  };
  const setVariable = (id: string, patch: Partial<VariableItem>) =>
    update(
      "variables",
      project.variables.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    );
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Переменные и операционализация"
        text="Для каждого конструкта укажите теоретическое определение, наблюдаемый показатель, шкалу и способ измерения."
      />
      <div className="model-strip">
        <span>X · условие или предиктор</span>
        <ArrowRight />
        <span>M · предполагаемый механизм</span>
        <ArrowRight />
        <span>Y · психологический исход</span>
        <small>W меняет связь · C учитывается как ковариата</small>
      </div>
      <ModelDiagram variables={project.variables} experimental={project.design === "experimental"} />
      <div className="variable-list">
        {project.variables.map((variable, index) => (
          <article className="variable-card" key={variable.id}>
            <div className="variable-card__head">
              <span>V{index + 1}</span>
              <select
                aria-label={`Роль переменной ${index + 1}`}
                value={variable.role}
                onChange={(e) => setVariable(variable.id, { role: e.target.value as VariableItem["role"] })}
              >
                {Object.entries(roleNames).map(([id, label]) => (
                  <option value={id} key={id}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                className="icon-button"
                disabled={project.variables.length <= 1}
                onClick={() =>
                  update(
                    "variables",
                    project.variables.filter((v) => v.id !== variable.id),
                  )
                }
                aria-label="Удалить переменную"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="form-grid">
              <Field label="Название конструкта">
                <input
                  value={variable.name}
                  onChange={(e) => setVariable(variable.id, { name: e.target.value })}
                />
              </Field>
              <Field label="Шкала данных">
                <select
                  value={variable.scale}
                  onChange={(e) =>
                    setVariable(variable.id, { scale: e.target.value as VariableItem["scale"] })
                  }
                >
                  <option value="nominal">Номинальная</option>
                  <option value="ordinal">Порядковая</option>
                  <option value="quantitative">Количественная</option>
                </select>
              </Field>
              <Field label="Теоретическое определение" wide>
                <textarea
                  rows={2}
                  value={variable.definition}
                  onChange={(e) => setVariable(variable.id, { definition: e.target.value })}
                />
              </Field>
              <Field label="Наблюдаемый показатель">
                <input
                  placeholder="Какое число или категория попадёт в анализ"
                  value={variable.indicator}
                  onChange={(e) => setVariable(variable.id, { indicator: e.target.value })}
                />
              </Field>
              <Field label="Инструмент / процедура">
                <input
                  placeholder="Методика, задача, кодирование…"
                  value={variable.instrument}
                  onChange={(e) => setVariable(variable.id, { instrument: e.target.value })}
                />
              </Field>
            </div>
          </article>
        ))}
      </div>
      <button
        className="button button--soft add-wide"
        onClick={() =>
          update("variables", [
            ...project.variables,
            {
              id: uid(),
              name: "",
              role: "covariate",
              definition: "",
              indicator: "",
              scale: "quantitative",
              instrument: "",
            },
          ])
        }
      >
        <Plus size={16} /> Добавить переменную
      </button>
      <div className="form-card">
        <Field
          label="Альтернативные объяснения и смешивающие факторы"
          hint="Какие различия могут одновременно быть связаны с X и Y?"
          wide
        >
          <textarea
            rows={4}
            placeholder="Возраст, исходный уровень, контекст, самоотбор, порядок предъявления…"
            value={project.confounds}
            onChange={(e) => update("confounds", e.target.value)}
          />
        </Field>
      </div>
      <Tip>
        Нельзя включать Y как предиктор самого себя. Блоки регрессии должны отражать теорию и этапы проверки;
        автоматический stepwise допустим только как явно обозначенный разведочный анализ.
      </Tip>
    </section>
  );
}
