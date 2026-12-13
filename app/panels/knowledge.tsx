import { ArrowRight, X } from "lucide-react";
import {
  branchRequirements,
  experimentNorms,
  experimentThreats,
  glossary,
  methodBank,
  reportingStandards,
} from "../research-data";
import { KnowledgeTab } from "../project";
import { SearchBox, Modal } from "../ui";

export function KnowledgeCenter({
  search,
  setSearch,
  tab,
  setTab,
  close,
}: {
  search: string;
  setSearch: (v: string) => void;
  tab: KnowledgeTab;
  setTab: (v: KnowledgeTab) => void;
  close: () => void;
}) {
  const q = search.trim().toLowerCase();
  return (
    <Modal className="knowledge-panel" label="Справочник исследования" close={close}>
      <div className="knowledge-head">
        <div>
          <h2>Справочник</h2>
        </div>
        <button className="icon-button" onClick={close} aria-label="Закрыть">
          <X />
        </button>
      </div>
      <div className="knowledge-tabs">
        <button
          aria-pressed={tab === "terms"}
          className={tab === "terms" ? "active" : ""}
          onClick={() => setTab("terms")}
        >
          Термины
        </button>
        <button
          aria-pressed={tab === "branch"}
          className={tab === "branch" ? "active" : ""}
          onClick={() => setTab("branch")}
        >
          Филиал МГУ
        </button>
        <button
          aria-pressed={tab === "experiment"}
          className={tab === "experiment" ? "active" : ""}
          onClick={() => setTab("experiment")}
        >
          Эксперимент
        </button>
        <button
          aria-pressed={tab === "methods"}
          className={tab === "methods" ? "active" : ""}
          onClick={() => setTab("methods")}
        >
          Методы
        </button>
        <button
          aria-pressed={tab === "standards"}
          className={tab === "standards" ? "active" : ""}
          onClick={() => setTab("standards")}
        >
          Стандарты
        </button>
      </div>
      <SearchBox
        label="Поиск в справочнике"
        placeholder="Поиск в этом разделе"
        value={search}
        onChange={setSearch}
      />
      <div
        tabIndex={0}
        role="region"
        aria-label="Результаты поиска"
        className="knowledge-results"
        key={tab + q}
      >
        {tab === "terms" &&
          glossary
            .filter((item) => `${item.term} ${item.category} ${item.definition}`.toLowerCase().includes(q))
            .map((item) => (
              <details key={item.term}>
                <summary>
                  <span>{item.category}</span>
                  <strong>{item.term}</strong>
                </summary>
                <p>{item.definition}</p>
                <small>Пример: {item.example}</small>
              </details>
            ))}
        {tab === "methods" &&
          methodBank
            .filter((item) => `${item.name} ${item.role} ${item.category}`.toLowerCase().includes(q))
            .map((item) => (
              <details key={item.id}>
                <summary>
                  <span>{item.category}</span>
                  <strong>{item.name}</strong>
                </summary>
                <p>{item.fit}</p>
                <small>{item.caution}</small>
              </details>
            ))}
        {tab === "standards" &&
          reportingStandards
            .filter((item) => `${item.title} ${item.fit}`.toLowerCase().includes(q))
            .map((item) => (
              <details key={item.id}>
                <summary>
                  <span>Отчётность</span>
                  <strong>{item.title}</strong>
                </summary>
                <p>{item.fit}</p>
                <a href={item.url} target="_blank" rel="noreferrer">
                  Официальный источник <ArrowRight size={14} />
                </a>
              </details>
            ))}
        {tab === "branch" &&
          branchRequirements
            .filter((item) => `${item.group} ${item.title} ${item.details}`.toLowerCase().includes(q))
            .map((item) => (
              <details
                key={`${item.group}-${item.title}`}
                className={item.status === "Сверить" ? "knowledge-warning" : ""}
              >
                <summary>
                  <span>
                    {item.group}
                    {item.status === "Сверить" ? " · уточнить" : " · учебный ориентир"}
                  </span>
                  <strong>{item.title}</strong>
                </summary>
                <p>{item.details}</p>
              </details>
            ))}
        {tab === "experiment" && (
          <>
            {experimentNorms
              .filter((item) => `${item.title} ${item.text}`.toLowerCase().includes(q))
              .map((item) => (
                <details key={item.title}>
                  <summary>
                    <span>Норма экспериментирования</span>
                    <strong>{item.title}</strong>
                  </summary>
                  <p>{item.text}</p>
                </details>
              ))}
            {experimentThreats
              .filter((item) =>
                `${item.title} ${item.diagnostic} ${item.control} ${item.validity}`.toLowerCase().includes(q),
              )
              .map((item) => (
                <details key={item.id}>
                  <summary>
                    <span>{item.validity} валидность</span>
                    <strong>{item.title}</strong>
                  </summary>
                  <p>{item.diagnostic}</p>
                  <small>Контроль: {item.control}</small>
                </details>
              ))}
          </>
        )}
        <p role="status" className="no-results">
          Нет совпадений. Измените запрос или выберите другой раздел.
        </p>
        <p className="knowledge-note">
          Учебный профиль собран по предоставленным материалам кафедры и вынесен отдельно от общенаучных
          рекомендаций. Справочник не заменяет актуальные указания, проверку адаптации/лицензии метода и
          решение научного руководителя.
        </p>
      </div>
    </Modal>
  );
}
