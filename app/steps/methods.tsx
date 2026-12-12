import { BookOpen, Check, Plus } from "lucide-react";
import { useState } from "react";
import { methodBank } from "../research-data";
import { MethodItem, uid, StepProps } from "../project";
import { SectionHead, SearchBox } from "../ui";

export function MethodsStep({
  project,
  update,
  search,
  setSearch,
  totalMinutes,
  category,
  setCategory,
  categories,
}: StepProps & {
  search: string;
  setSearch: (v: string) => void;
  totalMinutes: number;
  category: string;
  setCategory: (v: string) => void;
  categories: string[];
}) {
  const [name, setName] = useState("");
  const filtered = [
    ...methodBank,
    ...project.methods.filter((entry) => !methodBank.some((m) => m.id === entry.id)),
  ].filter(
    (m) =>
      (category === "Все" || m.category === category) &&
      `${m.name} ${m.role} ${m.fit}`.toLowerCase().includes(search.toLowerCase()),
  );
  const selected = new Set(project.methods.map((m) => m.id));
  const toggle = (method: MethodItem) =>
    update(
      "methods",
      selected.has(method.id)
        ? project.methods.filter((m) => m.id !== method.id)
        : [...project.methods, method],
    );
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Методы и методики"
        text="Для каждой переменной укажите показатель, процедуру подсчёта, данные о качестве версии и условия использования методики."
      />
      <div className="method-summary">
        <div>
          <strong>{project.methods.length}</strong>
          <span>инструментов</span>
        </div>
        <div>
          <strong>≈ {totalMinutes}</strong>
          <span>минут без инструкции</span>
        </div>
        <div>
          <strong>{totalMinutes <= 20 ? "комфортно" : totalMinutes <= 35 ? "на границе" : "перегруз"}</strong>
          <span>нагрузка участника</span>
        </div>
      </div>
      <div className="method-filters">
        <SearchBox
          label="Поиск методик"
          placeholder="Название или конструкт"
          value={search}
          onChange={setSearch}
        />
        <div className="chip-row">
          {categories.map((item) => (
            <button
              key={item}
              aria-pressed={category === item}
              className={category === item ? "chip chip--active" : "chip"}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <div className="method-grid">
        {!filtered.length && <p role="status">Нет совпадений. Измените запрос или категорию.</p>}
        {filtered.map((method) => (
          <article
            className={selected.has(method.id) ? "method-card method-card--selected" : "method-card"}
            key={method.id}
          >
            <div className="method-card__top">
              <span>
                {method.category} · {method.role}
              </span>
              <b>{method.minutes} мин</b>
            </div>
            <h3>{method.name}</h3>
            <p>
              {method.source} · {method.items}
            </p>
            <dl>
              <div>
                <dt>Подходит для</dt>
                <dd>{method.fit}</dd>
              </div>
              <div>
                <dt>Осторожно</dt>
                <dd>{method.caution}</dd>
              </div>
            </dl>
            <div className="method-card__actions">
              <a href={method.url} target="_blank" rel="noreferrer" aria-label={`Источник ${method.name}`}>
                <BookOpen size={16} />
              </a>
              <button
                aria-pressed={selected.has(method.id)}
                className={selected.has(method.id) ? "button button--soft" : "button button--ink"}
                onClick={() => toggle(method)}
              >
                {selected.has(method.id) ? (
                  <>
                    <Check size={16} /> В батарее
                  </>
                ) : (
                  <>
                    <Plus size={16} /> Добавить
                  </>
                )}
              </button>
            </div>
          </article>
        ))}
      </div>
      <div className="empty-method">
        <div>
          <Plus />
          <div>
            <strong>Не нашли инструмент?</strong>
            <p>
              Добавьте запись вручную и затем проверьте источник, адаптацию, надёжность, валидность и право
              использования.
            </p>
          </div>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            update("methods", [
              ...project.methods,
              {
                id: uid(),
                name,
                minutes: 5,
                role: "Пользовательская",
                source: "Источник требуется уточнить",
                category: "Пользовательская",
                items: "Уточнить",
                fit: "Уточнить соответствие конструкту",
                caution: "Не использовать до проверки адаптации, психометрики и лицензии.",
                url: "https://istina.msu.ru/",
              },
            ]);
            setName("");
            setCategory("Все");
            setSearch("");
          }}
        >
          <input
            aria-label="Название методики"
            placeholder="Название методики"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <button disabled={!name.trim()} className="button button--ghost">
            Добавить свою
          </button>
        </form>
      </div>
    </section>
  );
}
