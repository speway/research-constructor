import { Microscope } from "lucide-react";
import { analysisGuide, statDecisionStages } from "../research-data";
import { StepProps } from "../project";
import { Field, SectionHead, Tip } from "../ui";

export function AnalysisStep({
  project,
  update,
  chooseAnalysis,
}: StepProps & { chooseAnalysis: (analysis: string, effect: string) => void }) {
  const outcomeScale =
    project.variables.find((variable) => variable.role === "outcome")?.scale || "quantitative";
  const suggestedId =
    project.pathway === "qualitative"
      ? "qualitative"
      : outcomeScale === "nominal"
        ? "categorical"
        : project.comparisonStructure === "association"
          ? "correlation"
          : project.comparisonStructure === "paired"
            ? "paired"
            : project.comparisonStructure === "repeated"
              ? "repeated"
              : project.groupCount === "2"
                ? "groups"
                : project.groupCount === "3+"
                  ? "anova"
                  : "regression";
  const suggestedAnalysis = analysisGuide.find((item) => item.id === suggestedId) || analysisGuide[0];
  return (
    <section className="content-section step-page">
      <SectionHead
        title="План анализа"
        text="Зафиксируйте первичный исход, статистическую модель, предпосылки, размер эффекта, обработку пропусков и границы интерпретации."
      />
      <div className="statlab-note">
        <Microscope />
        <div>
          <span className="eyebrow eyebrow--light">Выбор метода</span>
          <h3>Что вы хотите проверить?</h3>
          <p>
            Учитывайте шкалу, зависимость наблюдений, остатки, дисперсии и объём выборки. Одного теста
            нормальности для выбора критерия недостаточно. Не загружайте данные участников.
          </p>
        </div>
      </div>
      <div className="decision-builder">
        <div className="form-card form-grid">
          <Field label="Структура вопроса">
            <select
              value={project.comparisonStructure}
              onChange={(e) => update("comparisonStructure", e.target.value)}
            >
              <option value="association">Связь / прогноз</option>
              <option value="independent">Независимые группы</option>
              <option value="paired">Два связанных измерения</option>
              <option value="repeated">Повторы / вложенность</option>
            </select>
          </Field>
          <Field label="Групп или условий">
            <select value={project.groupCount} onChange={(e) => update("groupCount", e.target.value)}>
              <option value="1">Одна / непрерывный предиктор</option>
              <option value="2">Две</option>
              <option value="3+">Три и более</option>
            </select>
          </Field>
          <div className="decision-fact">
            <span>Шкала исхода</span>
            <strong>
              {outcomeScale === "nominal"
                ? "Номинальная"
                : outcomeScale === "ordinal"
                  ? "Порядковая"
                  : "Количественная"}
            </strong>
            <small>Берётся из переменной с ролью «исход»</small>
          </div>
        </div>
        <div className="decision-result">
          <span>Стартовая модель</span>
          <h3>{suggestedAnalysis.title}</h3>
          <p>
            <b>Основной ориентир:</b> {suggestedAnalysis.parametric}
          </p>
          <p>
            <b>Альтернатива:</b> {suggestedAnalysis.robust}
          </p>
          <small>Это подсказка к обоснованию, не автоматическое решение.</small>
          <button
            className="button button--amber"
            onClick={() => {
              chooseAnalysis(suggestedAnalysis.id, suggestedAnalysis.effect);
            }}
          >
            Выбрать и доработать
          </button>
        </div>
      </div>
      <div className="decision-stages">
        {statDecisionStages.map((stage) => (
          <article key={stage.number}>
            <b>{stage.number}</b>
            <div>
              <strong>{stage.title}</strong>
              <p>{stage.text}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="form-card form-grid">
        <Field label="Первичный исход" hint="Конкретный показатель главного вывода" wide>
          <textarea
            rows={2}
            placeholder="Например: суммарный балл академического стресса"
            value={project.primaryOutcome}
            onChange={(e) => update("primaryOutcome", e.target.value)}
          />
        </Field>
        <Field label="Вторичные исходы" hint="Отделите от главного и разведочного">
          <textarea
            rows={3}
            value={project.secondaryOutcomes}
            onChange={(e) => update("secondaryOutcomes", e.target.value)}
          />
        </Field>
        <Field label="Уровень значимости">
          <select value={project.alpha} onChange={(e) => update("alpha", e.target.value)}>
            <option>0,05</option>
            <option>0,01</option>
            <option>0,10</option>
          </select>
        </Field>
        <Field label="Размер эффекта и интервал">
          <textarea
            rows={3}
            placeholder="r и 95% ДИ; d Хеджеса и 95% ДИ…"
            value={project.effectMeasure}
            onChange={(e) => update("effectMeasure", e.target.value)}
          />
        </Field>
        <Field label="Общая диагностика и робастный вариант" wide>
          <textarea
            rows={4}
            value={project.assumptionPlan}
            onChange={(e) => update("assumptionPlan", e.target.value)}
          />
        </Field>
        <Field
          label="Форма распределения и остатки"
          hint="Графики, остатки и влияние, а не только Shapiro—Wilk"
          wide
        >
          <textarea
            rows={3}
            value={project.normalityAssessment}
            onChange={(e) => update("normalityAssessment", e.target.value)}
          />
        </Field>
        <Field
          label="Дисперсии и зависимость"
          hint="Уэлч, повторные измерения, вложенность, сферичность"
          wide
        >
          <textarea
            rows={3}
            value={project.varianceAssessment}
            onChange={(e) => update("varianceAssessment", e.target.value)}
          />
        </Field>
        <Field label="Множественные проверки" wide>
          <textarea
            rows={3}
            value={project.correctionPlan}
            onChange={(e) => update("correctionPlan", e.target.value)}
          />
        </Field>
        <Field label="Пропущенные значения" wide>
          <textarea
            rows={3}
            value={project.missingData}
            onChange={(e) => update("missingData", e.target.value)}
          />
        </Field>
      </div>
      <div className="subsection-head">
        <div>
          <span className="eyebrow">Шпаргалка выбора</span>
          <h3>Основной анализ</h3>
        </div>
      </div>
      <div className="analysis-grid">
        {analysisGuide.map((option) => (
          <button
            key={option.id}
            aria-pressed={project.analysis === option.id}
            className={
              project.analysis === option.id ? "analysis-card analysis-card--active" : "analysis-card"
            }
            onClick={() => {
              chooseAnalysis(option.id, project.effectMeasure || option.effect);
            }}
          >
            <span className="choice-card__radio">{project.analysis === option.id && <i />}</span>
            <strong>{option.title}</strong>
            <p>{option.question}</p>
            <small>
              <b>Основной:</b> {option.parametric}
              <br />
              <b>Робастный:</b> {option.robust}
              <br />
              <b>Отчёт:</b> {option.effect}
            </small>
          </button>
        ))}
      </div>
      <div className="analysis-plan">
        <span className="eyebrow eyebrow--light">Минимальный отчёт</span>
        <h3>Не ограничивайтесь p-значением</h3>
        <div>
          <span>
            <b>1</b>Описательная статистика и качество данных
          </span>
          <span>
            <b>2</b>Эффект с доверительным интервалом
          </span>
          <span>
            <b>3</b>Проверка предпосылок и чувствительности
          </span>
          <span>
            <b>4</b>Ограничения и альтернативные объяснения
          </span>
        </div>
      </div>
      <Tip>
        Если проверяется много гипотез или исходов, заранее определите основной анализ и семейство тестов. Не
        выбирайте критерий после сравнения p-значений разных вариантов.
      </Tip>
    </section>
  );
}
