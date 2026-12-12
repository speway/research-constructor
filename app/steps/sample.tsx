import { buildRecruitmentStressScenario } from "../research-metrics";
import { StepProps } from "../project";
import { Field, SectionHead, Tip } from "../ui";

export function SampleStep({ project, update, estimated }: StepProps & { estimated: number }) {
  const nonPower =
    project.pathway === "qualitative" || project.pathway === "review" || project.pathway === "psychometric";
  const scenario = buildRecruitmentStressScenario({
    targetN: project.sampleSize,
    attritionRate: project.attrition,
    invalidRate: project.expectedInvalidRate,
    weeklyRate: project.recruitmentPerWeek,
    participantMinutes: project.methods.reduce((sum, method) => sum + method.minutes, 0),
  });
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Выборка"
        text="Опишите генеральную совокупность, критерии отбора, способ набора и обоснование объёма выборки."
      />
      <div className="sample-layout">
        <div className="form-card form-grid">
          <Field label="Генеральная совокупность" wide>
            <textarea
              rows={2}
              placeholder="Например: студенты очной формы 18–24 лет российских вузов"
              value={project.population}
              onChange={(e) => update("population", e.target.value)}
            />
          </Field>
          <Field label="Критерии включения">
            <textarea
              rows={4}
              placeholder="Возраст, статус, язык, опыт…"
              value={project.inclusion}
              onChange={(e) => update("inclusion", e.target.value)}
            />
          </Field>
          <Field label="Критерии исключения">
            <textarea
              rows={4}
              placeholder="Дубли, незавершённые анкеты…"
              value={project.exclusion}
              onChange={(e) => update("exclusion", e.target.value)}
            />
          </Field>
          <Field label="Способ выборки">
            <select value={project.samplingMethod} onChange={(e) => update("samplingMethod", e.target.value)}>
              <option value="convenience">Доступная</option>
              <option value="purposeful">Целевая</option>
              <option value="snowball">Снежный ком</option>
              <option value="stratified">Стратифицированная</option>
              <option value="cluster">Кластерная</option>
              <option value="probability">Вероятностная</option>
              <option value="theoretical">Теоретическая / информационная</option>
            </select>
          </Field>
          <Field label="Запас на отсев, %">
            <input
              type="number"
              min={0}
              max={90}
              value={project.attrition}
              onChange={(e) => update("attrition", Number(e.target.value))}
            />
          </Field>
          <Field
            label="Ожидаемо непригодных, %"
            hint="Дубли, технические сбои, заранее заданные правила качества"
          >
            <input
              type="number"
              min={0}
              max={90}
              value={project.expectedInvalidRate}
              onChange={(e) => update("expectedInvalidRate", Number(e.target.value))}
            />
          </Field>
          <Field label="Реальный темп приглашений в неделю">
            <input
              type="number"
              min={1}
              value={project.recruitmentPerWeek}
              onChange={(e) => update("recruitmentPerWeek", Number(e.target.value))}
            />
          </Field>
          <Field label="Стратегия набора" wide>
            <textarea
              rows={3}
              placeholder="Где искать участников, как приглашать, будет ли вознаграждение"
              value={project.recruitment}
              onChange={(e) => update("recruitment", e.target.value)}
            />
          </Field>
        </div>
        <div className="calculator">
          <span className="eyebrow eyebrow--light">Оценка для планирования</span>
          <h3>Размер выборки</h3>
          <p>Ориентир, не замена расчёту мощности под конкретный статистический тест.</p>
          {!nonPower && (
            <>
              <Field label="Ожидаемый эффект">
                <select value={project.sampleEffect} onChange={(e) => update("sampleEffect", e.target.value)}>
                  <option value="small">Малый</option>
                  <option value="medium">Средний</option>
                  <option value="large">Большой</option>
                </select>
              </Field>
              <Field label="Желаемая мощность">
                <select
                  value={project.samplePower}
                  onChange={(e) => update("samplePower", Number(e.target.value))}
                >
                  <option value={0.8}>0,80</option>
                  <option value={0.9}>0,90</option>
                </select>
              </Field>
              <div className="estimate">
                <span>грубый ориентир</span>
                <strong>≈ {estimated}</strong>
                <small>завершённых наблюдений</small>
              </div>
            </>
          )}
          {nonPower && (
            <div className="estimate estimate--text">
              <strong>
                {project.pathway === "qualitative"
                  ? "Информационная достаточность"
                  : project.pathway === "review"
                    ? "Корпус источников"
                    : "Модель измерения"}
              </strong>
              <small>
                {project.pathway === "qualitative"
                  ? "Обоснуйте разнообразие случаев, глубину материала и информационную силу."
                  : project.pathway === "review"
                    ? "Число определяется поиском и критериями, а не мощностью участников."
                    : "Планируйте под сложность факторной модели, точность и независимую проверку."}
              </small>
            </div>
          )}
          <Field label="Плановый объём">
            <input
              type="number"
              min={1}
              value={project.sampleSize}
              onChange={(e) => update("sampleSize", Number(e.target.value))}
            />
          </Field>
          <p className="calculator__note">
            С учётом отсева и непригодных наблюдений потребуется ≈ {scenario.base.invited} приглашений. Не
            меняйте правило остановки после просмотра основных эффектов.
          </p>
        </div>
      </div>
      <div className={`field-stress field-stress--${scenario.level}`}>
        <div>
          <span className="eyebrow eyebrow--light">Полевой стресс-тест</span>
          <h3>
            {scenario.level === "critical"
              ? "План набора хрупкий"
              : scenario.level === "warning"
                ? "Нужен резервный канал"
                : "План выдерживает ухудшение"}
          </h3>
          <p>
            Симуляция не обещает реальный темп. Она показывает, что произойдёт, если отсев вырастет на 15
            п.п., непригодные данные — на 10 п.п., а набор замедлится на 30%.
          </p>
        </div>
        <div className="field-stress__metrics">
          <article>
            <span>Базовый план</span>
            <strong>{scenario.base.weeks} нед.</strong>
            <small>{scenario.base.invited} приглашений</small>
          </article>
          <article>
            <span>Стресс-сценарий</span>
            <strong>{scenario.stress.weeks} нед.</strong>
            <small>{scenario.stress.invited} приглашений</small>
          </article>
          <article>
            <span>Нагрузка участников</span>
            <strong>{scenario.base.participantHours} ч</strong>
            <small>суммарное время прохождения</small>
          </article>
        </div>
      </div>
      <Tip>
        Для итогового обоснования укажите тест, ожидаемый эффект и его источник, α, мощность, число
        групп/предикторов и запас на потерю данных.
      </Tip>
    </section>
  );
}
