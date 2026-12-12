import { CircleHelp, ShieldCheck } from "lucide-react";
import { experimentDesigns, experimentNorms, experimentThreats } from "../research-data";
import { experimentReadiness } from "../research-logic";
import { StepProps } from "../project";
import { Field, SectionHead, Tip } from "../ui";

export function DesignStep({ project, update }: StepProps) {
  const options = [
    ["correlational", "Корреляционный", "Наблюдаем связи без вмешательства"],
    ["comparative", "Сравнительный", "Сопоставляем существующие группы"],
    ["experimental", "Экспериментальный", "Манипулируем фактором и контролируем условия"],
    ["qualitative", "Качественный", "Исследуем опыт, смыслы и процессы"],
    ["mixed", "Смешанный", "Соединяем количественные и качественные данные"],
    ["quasi", "Квазиэкспериментальный", "Есть воздействие, но рандомизация ограничена"],
    ["longitudinal", "Лонгитюдный", "Изучаем изменение и временную последовательность"],
    ["review", "Систематический обзор", "Синтезируем исследования по прозрачному протоколу"],
    ["psychometric", "Психометрический", "Проверяем структуру и качество измерения"],
  ];
  const intervention = ["experimental", "quasi"].includes(project.design);
  const cockpit = experimentReadiness({
    manipulation: project.manipulation,
    controlCondition: project.controlCondition,
    assignmentPlan: project.assignmentPlan,
    counterbalancing: project.counterbalancing,
    manipulationCheck: project.manipulationCheck,
    fidelityPlan: project.fidelityPlan,
    qualityRules: project.qualityRules,
    experimentControls: project.experimentControls,
  });
  const toggleThreat = (id: string) =>
    update(
      "experimentControls",
      project.experimentControls.includes(id)
        ? project.experimentControls.filter((item) => item !== id)
        : [...project.experimentControls, id],
    );
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Дизайн исследования"
        text="Укажите тип дизайна, временную схему и условия проведения. Дизайн определяет границы причинных и обобщающих выводов."
      />
      <div className="choice-grid">
        {options.map(([id, title, text]) => (
          <button
            key={id}
            aria-pressed={project.design === id}
            className={project.design === id ? "choice-card choice-card--active" : "choice-card"}
            onClick={() => update("design", id)}
          >
            <span className="choice-card__radio">{project.design === id && <i />}</span>
            <strong>{title}</strong>
            <p>{text}</p>
          </button>
        ))}
      </div>
      <div className="form-card form-grid">
        <Field label="Временной план">
          <select value={project.time} onChange={(e) => update("time", e.target.value)}>
            <option value="cross-sectional">Одномоментный срез</option>
            <option value="longitudinal">Лонгитюдный</option>
            <option value="pre-post">До и после воздействия</option>
            <option value="retrospective">Ретроспективный</option>
          </select>
        </Field>
        <Field label="Среда сбора">
          <select value={project.setting} onChange={(e) => update("setting", e.target.value)}>
            <option value="online">Онлайн</option>
            <option value="offline">Очно</option>
            <option value="lab">Лаборатория</option>
            <option value="field">Полевые условия</option>
            <option value="hybrid">Гибридно</option>
          </select>
        </Field>
        <Field
          label="Почему этот дизайн отвечает вопросу"
          hint="Свяжите тип вывода, контроль, временной порядок и доступные данные"
          wide
        >
          <textarea
            rows={4}
            value={project.designRationale}
            onChange={(e) => update("designRationale", e.target.value)}
          />
        </Field>
      </div>
      <div className="warning-grid">
        <div>
          <CircleHelp />
          <strong>Какой вывод разрешён?</strong>
          <p>
            {project.design === "experimental"
              ? "При направленной манипуляции, корректной рандомизации и достаточном контроле можно осторожно оценивать причинный эффект."
              : project.design === "quasi"
                ? "Воздействие и временной порядок усиливают вывод, но отсутствие полной рандомизации оставляет конкурентные объяснения."
                : project.design === "qualitative"
                  ? "Можно описывать темы, механизмы и субъективный опыт; статистическое обобщение не является целью."
                  : "Можно говорить о связи или различиях, но не приписывать одному фактору причинное влияние."}
          </p>
        </div>
        <div>
          <ShieldCheck />
          <strong>Что зафиксировать заранее?</strong>
          <p>
            Условия, критерии остановки, исключения, основные переменные и анализ. Это снижает свободу
            подгонки решений после просмотра результатов.
          </p>
        </div>
      </div>
      {intervention && (
        <>
          <div className="subsection-head">
            <div>
              <span className="eyebrow">Экспериментальный план</span>
              <h3>Условия причинного вывода</h3>
            </div>
          </div>
          <div className="causal-readiness">
            <div>
              <strong>{cockpit.score}%</strong>
              <span>готовность причинной проверки</span>
            </div>
            <p>
              {cockpit.missing.length
                ? `Не хватает: ${cockpit.missing.slice(0, 4).join(", ")}${cockpit.missing.length > 4 ? "…" : ""}.`
                : "Основные элементы зафиксированы. Теперь проверьте содержательное качество и остаточные угрозы."}
            </p>
          </div>
          <div className="experiment-designs">
            {experimentDesigns.map((item) => (
              <button
                key={item.id}
                aria-pressed={project.experimentStructure === item.id}
                className={
                  project.experimentStructure === item.id
                    ? "experiment-design experiment-design--active"
                    : "experiment-design"
                }
                onClick={() => update("experimentStructure", item.id)}
              >
                <span>{item.title}</span>
                <strong>{item.best}</strong>
                <p>
                  <b>Главный риск:</b> {item.threat}
                </p>
                <small>{item.analysis}</small>
              </button>
            ))}
          </div>
          <div className="form-card form-grid">
            <Field
              label="Независимая переменная и уровни"
              hint="Что именно меняется между условиями; активный компонент и контроль"
              wide
            >
              <textarea
                rows={4}
                placeholder="Фактор: тип обратной связи. Уровни: поддерживающая / нейтральная. Всё остальное одинаково."
                value={project.manipulation}
                onChange={(e) => update("manipulation", e.target.value)}
              />
            </Field>
            <Field label="Контрольное условие" hint="Что переживает контроль и почему это честное сравнение">
              <textarea
                rows={4}
                value={project.controlCondition}
                onChange={(e) => update("controlCondition", e.target.value)}
              />
            </Field>
            <Field
              label="Распределение по условиям"
              hint="Единица, генерация последовательности, сокрытие; если рандомизации нет — почему"
            >
              <textarea
                rows={4}
                value={project.assignmentPlan}
                onChange={(e) => update("assignmentPlan", e.target.value)}
              />
            </Field>
            <Field
              label="Порядок и контрбалансировка"
              hint="Для внутригруппового плана: последовательности, отмывка, рандомизация порядка"
            >
              <textarea
                rows={4}
                value={project.counterbalancing}
                onChange={(e) => update("counterbalancing", e.target.value)}
              />
            </Field>
            <Field
              label="Ослепление и стандартизация"
              hint="Кто знает условие; что автоматизировано; единые инструкции"
            >
              <textarea
                rows={4}
                value={project.blindingPlan}
                onChange={(e) => update("blindingPlan", e.target.value)}
              />
            </Field>
            <Field
              label="Проверка манипуляции"
              hint="Показатель, не дублирующий основной исход, и момент измерения"
            >
              <textarea
                rows={4}
                value={project.manipulationCheck}
                onChange={(e) => update("manipulationCheck", e.target.value)}
              />
            </Field>
            <Field
              label="Верность реализации"
              hint="Как проверить, что процедура действительно проведена по сценарию"
            >
              <textarea
                rows={4}
                value={project.fidelityPlan}
                onChange={(e) => update("fidelityPlan", e.target.value)}
              />
            </Field>
            <Field
              label="ПО, оборудование и версии"
              hint="Браузер/платформа, устройство, тайминг, калибровка"
            >
              <textarea
                rows={4}
                value={project.softwarePlan}
                onChange={(e) => update("softwarePlan", e.target.value)}
              />
            </Field>
            <Field label="Структура проб" hint="Тренировка, блоки, число проб, паузы, порядок">
              <textarea
                rows={4}
                value={project.trialPlan}
                onChange={(e) => update("trialPlan", e.target.value)}
              />
            </Field>
            <Field
              label="Правила качества"
              hint="Минимальная точность, технические ошибки, слишком быстрые ответы, решение до просмотра эффекта"
            >
              <textarea
                rows={4}
                value={project.qualityRules}
                onChange={(e) => update("qualityRules", e.target.value)}
              />
            </Field>
            <Field
              label="Дебрифинг"
              hint="Что объясняется после участия, особенно при неполном раскрытии цели"
            >
              <textarea
                rows={4}
                value={project.debriefPlan}
                onChange={(e) => update("debriefPlan", e.target.value)}
              />
            </Field>
            <Field
              label="План против артефактов"
              hint="Для каждой отмеченной угрозы: источник → конкретный контроль → остаточный риск"
              wide
            >
              <textarea
                rows={5}
                value={project.artifactPlan}
                onChange={(e) => update("artifactPlan", e.target.value)}
              />
            </Field>
          </div>
          <div className="threat-grid">
            {experimentThreats.map((threat) => (
              <label
                key={threat.id}
                className={
                  project.experimentControls.includes(threat.id)
                    ? "threat-card threat-card--active"
                    : "threat-card"
                }
              >
                <input
                  type="checkbox"
                  checked={project.experimentControls.includes(threat.id)}
                  onChange={() => toggleThreat(threat.id)}
                />
                <span>{threat.validity}</span>
                <strong>{threat.title}</strong>
                <p>{threat.diagnostic}</p>
                <small>
                  <b>Контроль:</b> {threat.control}
                </small>
              </label>
            ))}
          </div>
          <div className="norm-grid">
            {experimentNorms.map((item, index) => (
              <article key={item.title}>
                <b>{String(index + 1).padStart(2, "0")}</b>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.text}</p>
                </div>
              </article>
            ))}
          </div>
          <Tip>
            По Корниловой и Готтсданкеру эксперимент ценен не подтверждением любой ценой, а организацией
            проверки, в которой возможны данные против гипотезы и ограничены правдоподобные конкурирующие
            объяснения.
          </Tip>
        </>
      )}
    </section>
  );
}
