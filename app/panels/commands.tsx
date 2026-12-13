import {
  ArrowRight,
  CircleHelp,
  Command,
  FileText,
  Gauge,
  EyeOff,
  LibraryBig,
  Network,
  ShieldCheck,
  Target,
  X,
} from "lucide-react";
import { useState } from "react";
import { StepId } from "../project";
import { steps, routeDescription } from "../workflow";
import { SearchBox, Modal } from "../ui";

export function CommandCenter({
  close,
  go,
  nextStep,
  openKnowledge,
  openLab,
  exportDocx,
  exportSafeJson,
  hideScreen,
}: {
  close: () => void;
  go: (id: StepId) => void;
  nextStep: StepId;
  openKnowledge: () => void;
  openLab: () => void;
  exportDocx: () => void;
  exportSafeJson: () => void;
  hideScreen: () => void;
}) {
  const [query, setQuery] = useState("");
  function navigate(e: React.KeyboardEvent) {
    if (e.nativeEvent.isComposing) return;
    const list = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>(".command-body button"));
    if (!list.length) return;
    const current = list.indexOf(e.target as HTMLButtonElement);
    if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
      e.preventDefault();
      list[0].click();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = current + (e.key === "ArrowDown" ? 1 : -1);
      if (current === -1 && e.key === "ArrowUp") list.at(-1)?.focus();
      else if (next < 0) e.currentTarget.querySelector("input")?.focus();
      else list[next % list.length]?.focus();
    }
  }
  const normalized = query.trim().toLowerCase();
  const routes = steps.filter((step) =>
    `${step.label} ${step.short} ${routeDescription(step.id)}`.toLowerCase().includes(normalized),
  );
  const actions = [
    {
      id: "next",
      title: "Открыть следующий раздел",
      text: "Перейти к первой незакрытой контрольной точке",
      icon: Target,
      run: () => go(nextStep),
    },
    {
      id: "audit",
      title: "Проверить проект",
      text: "Проверить альтернативы, устойчивость и границы вывода",
      icon: Gauge,
      run: () => go("audit"),
    },
    {
      id: "radar",
      title: "Открыть радар проекта",
      text: "Связность, полевой стресс-тест и журнал решений",
      icon: Network,
      run: openLab,
    },
    {
      id: "knowledge",
      title: "Открыть научный справочник",
      text: "Термины, методы, стандарты и экспериментальные угрозы",
      icon: LibraryBig,
      run: openKnowledge,
    },
    {
      id: "safe",
      title: "Скачать безопасную копию",
      text: "JSON без руководителя, набора, согласия и служебных деталей",
      icon: ShieldCheck,
      run: exportSafeJson,
    },
    {
      id: "docx",
      title: "Собрать DOCX",
      text: "Выгрузить полный проект для обсуждения",
      icon: FileText,
      run: exportDocx,
    },
    {
      id: "shield",
      title: "Мгновенно скрыть экран",
      text: "Закрыть содержание проекта защитным экраном",
      icon: EyeOff,
      run: hideScreen,
    },
  ].filter((action) => `${action.title} ${action.text}`.toLowerCase().includes(normalized));
  const run = (action: () => void) => {
    close();
    action();
  };
  return (
    <Modal label="Быстрый переход" className="command-panel" close={close}>
      <div className="command-layout" onKeyDown={navigate}>
        <div className="command-search">
          <SearchBox
            label="Поиск команд и разделов"
            placeholder="Найти раздел или действие"
            value={query}
            onChange={setQuery}
          />
          <button className="icon-button" aria-label="Закрыть" onClick={close}>
            <X size={20} />
          </button>
        </div>
        <div className="command-body" key={query}>
          {actions.length > 0 && (
            <section>
              <span>Действия</span>
              {actions.map((action) => {
                const Icon = action.icon;
                return (
                  <button key={action.id} onClick={() => run(action.run)}>
                    <Icon size={18} />
                    <div>
                      <strong>{action.title}</strong>
                      <small>{action.text}</small>
                    </div>
                    <ArrowRight size={16} />
                  </button>
                );
              })}
            </section>
          )}
          {routes.length > 0 && (
            <section>
              <span>Разделы</span>
              {routes.map((step) => {
                const Icon = step.icon;
                return (
                  <button key={step.id} onClick={() => run(() => go(step.id))}>
                    <Icon size={18} />
                    <div>
                      <strong>{step.label}</strong>
                      <small>{routeDescription(step.id) || "Обзор проекта и быстрый старт"}</small>
                    </div>
                    <ArrowRight size={16} />
                  </button>
                );
              })}
            </section>
          )}
          {!actions.length && !routes.length && (
            <div className="command-empty">
              <CircleHelp size={28} />
              <strong>Ничего не найдено</strong>
              <p>Попробуйте «выборка», «этика», «аудит» или «скачать».</p>
            </div>
          )}
        </div>
        <p className="command-hint">
          <Command size={14} /> ↑ ↓ Выбор · Enter Открыть · Esc Закрыть
        </p>
      </div>
    </Modal>
  );
}
