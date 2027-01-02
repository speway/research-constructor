import { ArrowRight, Check, CircleHelp, LibraryBig, Plus, Trash2 } from "lucide-react";
import { useCurrentYear } from "../current-year";
import { theoryFrameworks } from "../research-data";
import { evidenceHealth } from "../research-metrics";
import { EvidenceItem, uid, StepProps } from "../project";
import { Field, SectionHead, revealEditor } from "../ui";

export function EvidenceStep({ project, update }: StepProps) {
  const currentYear = useCurrentYear();
  const databases = ["ИСТИНА МГУ", "eLIBRARY", "Google Scholar", "PsycINFO", "PubMed", "CyberLeninka"];
  const toggle = (item: string) =>
    update(
      "databases",
      project.databases.includes(item)
        ? project.databases.filter((v) => v !== item)
        : [...project.databases, item],
    );
  const setEvidence = (id: string, patch: Partial<EvidenceItem>) =>
    update(
      "evidenceItems",
      project.evidenceItems.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  const addEvidence = () =>
    update("evidenceItems", [
      ...project.evidenceItems,
      {
        id: uid(),
        citation: "",
        year: currentYear,
        design: "",
        sample: "",
        finding: "",
        limitation: "",
        relevance: "",
        stance: "context",
      },
    ]);
  const matrix = evidenceHealth(project.evidenceItems);
  const stanceNames: Record<EvidenceItem["stance"], string> = {
    supports: "Поддерживает ожидание",
    mixed: "Смешанный результат",
    contradicts: "Противоречит",
    context: "Даёт контекст",
  };
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Теоретические основания и пробел"
        text="Определите подходы и понятия, сопоставьте обзоры и первичные исследования, затем сформулируйте конкретный пробел в знаниях."
      />
      <div className="evidence-layers">
        {[
          [
            "01",
            "Школа и понятия",
            "Как определяется предмет в культурно-историческом, деятельностном или другом обоснованном подходе?",
          ],
          ["02", "Обзоры и метаанализы", "Что уже устойчиво известно и где результаты расходятся?"],
          [
            "03",
            "Первичные исследования",
            "Какие дизайны, выборки и операционализации дают конкретные эффекты?",
          ],
          [
            "04",
            "Методические источники",
            "Насколько валидны измерения и применимы ли версии к вашей выборке?",
          ],
        ].map(([n, title, text]) => (
          <article key={n}>
            <b>{n}</b>
            <strong>{title}</strong>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <details className="frameworks">
        <summary>Теоретические подходы и примеры</summary>{" "}
        <div className="subsection-head">
          <div>
            <span className="eyebrow">Теоретическая мастерская</span>
            <h3>Выберите объяснительную оптику</h3>
          </div>
        </div>
        <div className="theory-grid">
          {theoryFrameworks.map((framework) => (
            <button
              key={framework.id}
              onClick={() =>
                update(
                  "theory",
                  `${framework.title}. Центральный вопрос: ${framework.core} Предполагаемый механизм: ${framework.mechanism}`,
                )
              }
            >
              <span>{framework.title}</span>
              <strong>{framework.core}</strong>
              <p>{framework.mechanism}</p>
              <small>
                <b>Не делать:</b> {framework.misuse}
              </small>
            </button>
          ))}
        </div>
      </details>
      <div className="form-card form-grid">
        <Field
          label="Теоретическая рамка"
          hint="Назовите подход, авторов, ключевые понятия и предполагаемый механизм"
          wide
        >
          <textarea
            rows={5}
            placeholder="Например: культурно-исторический и деятельностный подходы; единица анализа; механизм регуляции…"
            value={project.theory}
            onChange={(e) => update("theory", e.target.value)}
          />
        </Field>
        <Field
          label="Ключевые слова"
          hint="Русские и английские термины, синонимы, названия конструктов"
          wide
        >
          <textarea rows={3} value={project.keywords} onChange={(e) => update("keywords", e.target.value)} />
        </Field>
        <Field label="Поисковый запрос" hint="Сохраните точную строку, дату поиска и фильтры" wide>
          <textarea
            rows={3}
            placeholder='("emotion regulation" OR reappraisal) AND (student* OR undergraduate*) AND stress'
            value={project.searchQuery}
            onChange={(e) => update("searchQuery", e.target.value)}
          />
        </Field>
        <Field label="Критерии отбора" hint="Период, язык, популяция, дизайн, тип публикации" wide>
          <textarea
            rows={3}
            value={project.literatureCriteria}
            onChange={(e) => update("literatureCriteria", e.target.value)}
          />
        </Field>
        <Field label="Пробел в знаниях" hint="Чего именно не позволяют решить уже опубликованные работы" wide>
          <textarea
            rows={4}
            placeholder="Не «мало исследований», а противоречие, неизвестный механизм, непроверенная граница или проблема измерения"
            value={project.evidenceGap}
            onChange={(e) => update("evidenceGap", e.target.value)}
          />
        </Field>
      </div>
      <div className="database-picks">
        <span>Где искать</span>
        {databases.map((item) => (
          <button
            key={item}
            aria-pressed={project.databases.includes(item)}
            className={project.databases.includes(item) ? "chip chip--active" : "chip"}
            onClick={() => toggle(item)}
          >
            {project.databases.includes(item) && <Check size={14} />}
            {item}
          </button>
        ))}
      </div>
      <div id="matrix" tabIndex={-1} className="evidence-matrix-head">
        <div>
          <span className="eyebrow">Рабочая матрица</span>
          <h3>Матрица доказательств</h3>
          <p>
            Для каждой работы зафиксируйте вывод, ограничение и то, зачем она нужна именно вашему вопросу.
          </p>
        </div>
        <div className="evidence-matrix-score">
          <strong>{matrix.score}%</strong>
          <span>
            {matrix.complete} полных из {matrix.total}
          </span>
        </div>
      </div>
      <div className="evidence-matrix">
        {project.evidenceItems.map((item, index) => (
          <article className="evidence-record" key={item.id}>
            <div className="evidence-record__head">
              <span>S{String(index + 1).padStart(2, "0")}</span>
              <select
                aria-label={`Роль источника ${index + 1}`}
                value={item.stance}
                onChange={(event) =>
                  setEvidence(item.id, { stance: event.target.value as EvidenceItem["stance"] })
                }
              >
                {Object.entries(stanceNames).map(([id, label]) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
              <button
                className="icon-button"
                onClick={() =>
                  update(
                    "evidenceItems",
                    project.evidenceItems.filter((source) => source.id !== item.id),
                  )
                }
                aria-label={`Удалить источник ${index + 1}`}
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="form-grid">
              <Field label="Ссылка / авторы" wide>
                <input
                  value={item.citation}
                  onChange={(event) => setEvidence(item.id, { citation: event.target.value })}
                  placeholder="Автор, год, название или DOI"
                />
              </Field>
              <Field label="Год">
                <input
                  type="number"
                  min={1900}
                  max={currentYear}
                  value={item.year}
                  onChange={(event) => setEvidence(item.id, { year: Number(event.target.value) })}
                />
              </Field>
              <Field label="Дизайн">
                <input
                  value={item.design}
                  onChange={(event) => setEvidence(item.id, { design: event.target.value })}
                  placeholder="Лонгитюд, эксперимент, обзор…"
                />
              </Field>
              <Field label="Выборка / материал" wide>
                <input
                  value={item.sample}
                  onChange={(event) => setEvidence(item.id, { sample: event.target.value })}
                  placeholder="N, возраст, контекст или корпус"
                />
              </Field>
              <Field label="Главный вывод" wide>
                <textarea
                  rows={2}
                  value={item.finding}
                  onChange={(event) => setEvidence(item.id, { finding: event.target.value })}
                />
              </Field>
              <Field label="Ограничение" wide>
                <textarea
                  rows={2}
                  value={item.limitation}
                  onChange={(event) => setEvidence(item.id, { limitation: event.target.value })}
                />
              </Field>
              <Field label="Роль в вашей работе" wide>
                <textarea
                  rows={2}
                  value={item.relevance}
                  onChange={(event) => setEvidence(item.id, { relevance: event.target.value })}
                  placeholder="Как меняет гипотезу, дизайн или границы вывода?"
                />
              </Field>
            </div>
          </article>
        ))}
      </div>
      {!project.evidenceItems.length && (
        <div className="evidence-empty">
          <LibraryBig />
          <div>
            <strong>Матрица пока пустая</strong>
            <p>Добавьте хотя бы три ключевые работы: подтверждающую, ограничивающую и конкурирующую.</p>
          </div>
        </div>
      )}
      <button
        className="button button--soft add-wide"
        onClick={() => {
          addEvidence();
          revealEditor(".evidence-record:last-child");
        }}
      >
        <Plus size={16} /> Добавить источник в матрицу
      </button>
      {project.evidenceItems.length >= 3 && !matrix.hasCounterEvidence && (
        <div className="conflict-note">
          <CircleHelp />
          <p>
            <b>Слишком гладкая картина.</b> В матрице пока нет смешанного или противоречащего результата.
            Ищите не только подтверждение — иначе обзор быстро превращается в адвоката собственной гипотезы.
          </p>
        </div>
      )}
      <div className="msu-note">
        <LibraryBig />
        <div>
          <b>Опора МГУ</b>
          <p>
            Проверяйте понятия по первоисточникам и работам научной школы, а современное состояние проблемы —
            по обзорам и актуальным эмпирическим данным. Не подменяйте теоретическое объяснение набором
            корреляций.
          </p>
          <a href="https://istina.msu.ru/publications/book/509770/" target="_blank" rel="noreferrer">
            «Методологические основы психологии» — Т. В. Корнилова, С. Д. Смирнов <ArrowRight size={15} />
          </a>
        </div>
      </div>
    </section>
  );
}
