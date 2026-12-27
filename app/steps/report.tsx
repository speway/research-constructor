import { designOptions, timePlans } from "../workflow";
import { ArrowRight, Check, CircleHelp, Download } from "lucide-react";
import { analysisGuide, reportingStandards } from "../research-data";
import { StepProps } from "../project";
import { Modal, Field, SectionHead } from "../ui";
import { DefensePrep } from "../panels/defense-prep";

export function ReportStep({
  project,
  update,
  readiness,
  preview,
  showPreview,
  close,
  exportJson,
  exportDocx,
}: StepProps & {
  preview: boolean;
  showPreview: () => void;
  close: () => void;
  exportJson: () => void;
  readiness: number;
  exportDocx: () => void;
}) {
  const standard = reportingStandards.find((item) => item.id === project.reportingStandard);
  const localVolume =
    project.level === "Курсовая работа"
      ? "45–50 страниц"
      : project.level === "ВКР бакалавра"
        ? "50–60 страниц"
        : project.level === "Курсовая работа магистра"
          ? "40–45 страниц"
          : project.level === "Магистерская диссертация"
            ? "70–80 страниц"
            : "определяется форматом издания";
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Отчёт и защита"
        text="Сопоставьте структуру работы со стандартом отчётности. Отдельно укажите ограничения, допустимые выводы и способ представления результатов."
      />
      <button className="button button--ink" onClick={showPreview}>
        Предпросмотр паспорта пререгистрации
      </button>
      {preview && (
        <Modal className="passport-preview" label="Паспорт пререгистрации" close={close}>
          <button className="text-button" onClick={close}>
            Закрыть
          </button>
          <h2>{project.title}</h2>
          <p>
            Черновик в стиле OSF / AsPredicted. Регистрация не отправляется. DOCX содержит полный план, JSON —
            полную копию проекта с личными полями.
          </p>
          <dl>
            {[
              ["Вопрос", project.question],
              [
                "Гипотезы",
                project.hypotheses
                  .map((h) => h.text)
                  .filter(Boolean)
                  .join("\n"),
              ],
              [
                "Дизайн и время",
                [
                  designOptions.find(([id]) => id === project.design)?.[1] ?? project.design,
                  timePlans[project.time] ?? project.time,
                ].join(" · "),
              ],
              ["Обоснование дизайна", project.designRationale],
              ["Первичный исход", project.primaryOutcome],
              ["Плановый объём", String(project.sampleSize)],
              ["Критерии исключения", project.exclusion],
              ["Остановка набора", project.stoppingRule],
              ["Процедура", project.procedure],
              [
                "Анализ",
                analysisGuide.find((item) => item.id === project.analysis)?.title ?? project.analysis,
              ],
              ["Предпосылки", project.assumptionPlan],
              ["Пропуски", project.missingData],
              ["Изменения плана", project.decisionLog.map((item) => item.decision).join("\n")],
            ].map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value.trim() || "Не заполнено"}</dd>
              </div>
            ))}
          </dl>
          <div className="button-row">
            <button
              className="button button--ink"
              onClick={() => {
                close();
                exportDocx();
              }}
            >
              Скачать DOCX
            </button>
            <button
              className="button button--ghost"
              onClick={() => {
                close();
                exportJson();
              }}
            >
              Скачать JSON
            </button>
          </div>
        </Modal>
      )}
      <div className="local-report-head">
        <div>
          <span className="eyebrow eyebrow--light">Учебный профиль ТФ МГУ</span>
          <h3>
            {project.level}: {localVolume}
          </h3>
          <p>
            Это рабочий ориентир по структуре и объёму, а не универсальный закон. Для статьи или
            самостоятельного проекта используйте стандарт выбранного издания и задачу исследования.
          </p>
        </div>
        <small>Сверить перед сдачей</small>
      </div>
      <div className="branch-report-grid">
        {[
          [
            "01",
            "Введение · 1,5–2 стр.",
            "Актуальность → проблема → цель → объект/предмет → задачи → гипотезы → методология → методы → значимость",
          ],
          [
            "02",
            "Теоретическая глава",
            "Понятия → подходы → классика + последние 5 лет + иностранные работы → противоречия → авторская позиция → выводы",
          ],
          [
            "03",
            "Программа эмпирики",
            "Методологический раздел: интерпретация и операционализация. Процедурный: дизайн, выборка, методы, порядок",
          ],
          [
            "04",
            "Результаты и анализ",
            "Качество инструментов → выборка/описания → каждая гипотеза → эффект и ДИ → отдельный разведочный анализ",
          ],
          [
            "05",
            "Интерпретация",
            "Статистика → психологические механизмы → теория и литература → альтернативы/артефакты → практический смысл",
          ],
          [
            "06",
            "Выводы и заключение",
            "5–7 содержательных выводов без p; затем цель/задачи, ограничения, значимость и перспективы",
          ],
        ].map(([number, title, text]) => (
          <article key={number}>
            <b>{number}</b>
            <div>
              <strong>{title}</strong>
              <p>{text}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="conflict-note">
        <CircleHelp />
        <p>
          <b>По объёму заключения встречаются разные ориентиры.</b> Не подгоняйте содержательный раздел под
          случайную цифру: подтвердите актуальное требование у руководителя до финальной вёрстки.
        </p>
      </div>
      <div className="report-structure">
        {[
          ["Введение", "Проблема → теория → пробел → цель"],
          ["Метод", "Участники → дизайн → инструменты → процедура"],
          ["Результаты", "Качество данных → основной эффект → чувствительность"],
          ["Обсуждение", "Смысл → альтернативы → границы → следующий шаг"],
        ].map(([title, text], i) => (
          <article key={title}>
            <b>{String(i + 1).padStart(2, "0")}</b>
            <strong>{title}</strong>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <div className="subsection-head">
        <div>
          <span className="eyebrow">Полнота описания</span>
          <h3>Стандарт отчётности</h3>
        </div>
      </div>
      <div className="standards-grid">
        {reportingStandards.map((item) => (
          <button
            key={item.id}
            aria-pressed={project.reportingStandard === item.id}
            className={
              project.reportingStandard === item.id ? "standard-card standard-card--active" : "standard-card"
            }
            onClick={() => update("reportingStandard", item.id)}
          >
            <span>{project.reportingStandard === item.id && <Check size={15} />}</span>
            <strong>{item.title}</strong>
            <p>{item.fit}</p>
            <small>{item.checks}</small>
          </button>
        ))}
      </div>
      {standard && (
        <a className="standard-link" href={standard.url} target="_blank" rel="noreferrer">
          Открыть официальный чек-лист {standard.title} <ArrowRight size={16} />
        </a>
      )}
      <div className="form-card form-grid">
        <Field
          label="Ограничения и угрозы валидности"
          hint="Что данные не позволяют утверждать и почему"
          wide
        >
          <textarea
            rows={5}
            value={project.limitations}
            onChange={(e) => update("limitations", e.target.value)}
          />
        </Field>
        <Field
          label="Распространение и обратная связь"
          hint="Кому, в каком виде и без каких идентификаторов сообщаются результаты"
          wide
        >
          <textarea
            rows={4}
            value={project.dissemination}
            onChange={(e) => update("dissemination", e.target.value)}
          />
        </Field>
      </div>
      <DefensePrep project={project} />
      <div className="defense-card">
        <div>
          <span className="eyebrow eyebrow--light">Черновик к обсуждению</span>
          <h3>{readiness}% структурной готовности</h3>
          <p>
            Экспорт включает логику, литературу, модель переменных, протокол, этику, данные и план анализа.
          </p>
        </div>
        <button className="button button--amber" onClick={exportDocx}>
          <Download size={17} /> Скачать DOCX
        </button>
      </div>
    </section>
  );
}
