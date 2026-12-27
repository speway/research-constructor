import { motion } from "motion/react";
import {
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Download,
  FileJson,
  EyeOff,
  LibraryBig,
  LockKeyhole,
  Menu,
  Contrast, Check, Moon,
  Sun,
  Redo2,
  Search,
  ShieldCheck,
  Trash2,
  Undo2,
  Upload,
  X,
  FolderLock,
  Radar,
  HardDrive,
} from "lucide-react";
import { useState, useSyncExternalStore, useRef, useLayoutEffect, useEffect } from "react";
import { filled, reviewerQuestions, StepId, ProjectTemplate } from "./project";
import { workflowPhases, steps, phaseIcons } from "./workflow";
import { Review } from "./use-review";
import { ProjectSession } from "./use-project";
import { Modal } from "./ui";

export type Panel =
  | "passport"
  | "menu"
  | "commands"
  | "lab"
  | "knowledge"
  | "shield"
  | "delete"
  | "private"
  | ProjectTemplate
  | null;
export type ShellProps = {
  active: StepId;
  go: (step: StepId) => void;
  panel: Panel;
  open: (panel: Panel) => void;
  session: ProjectSession;
};
export function PrivacyNote({ privateSession }: { privateSession: boolean }) {
  return (
    <div className="privacy-note">
      <ShieldCheck size={20} />
      <p>
        <b>{privateSession ? "Приватная сессия" : "Локальное хранение"}</b>
        {privateSession ? "При закрытии вкладки изменения исчезнут." : "Проект хранится в этом браузере."} Не
        вводите данные участников.
      </p>
    </div>
  );
}
function subscribeTheme(listener: () => void) {
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const themes = [
  ["monograph","Светлая",Sun], ["atelier-dark","Ночная",Moon], ["high-contrast","Высокий контраст",Contrast]
] as const;

function ThemeSwitch({inline=false}:{inline?:boolean}) {
  const theme = useSyncExternalStore(subscribeTheme,()=>document.documentElement.dataset.theme,()=>"monograph");
  const [,name,Icon] = themes.find(([id])=>id===theme) ?? themes[0];
  const [expanded,setExpanded]=useState(false);
  const trigger=useRef<HTMLButtonElement>(null);
  function close(){
    setExpanded(false);
    trigger.current?.focus();
  }
  return <div className="sector-theme-wrap" role="group" aria-label="Оформление"
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setExpanded(false)}}
    onKeyDown={e=>{if(expanded && e.key==="Escape"){e.stopPropagation();close()}}}>
    {!inline && <button className="sector-dropdown-trigger" ref={trigger} aria-expanded={expanded}
      aria-label={"Тема оформления, "+name} onClick={()=>setExpanded(!expanded)}>
      <Icon size={18}/><span>{name}</span>
    </button>}
    {(inline||expanded) && <div className={inline?"drawer-themes":"sector-dropdown-panel"}>
      {themes.map(([id,label,Symbol])=><button key={id} className="sector-dropdown-item" aria-pressed={id===theme}
        onClick={()=>{
          document.documentElement.dataset.theme=id;
          try {localStorage.setItem("research-constructor-theme",id)} catch { /* Restricted storage */ }
          close();
        }}><Symbol size={18}/>{label}{id===theme&&<Check size={17}/>}</button>)}
    </div>}
  </div>
}

export function Topbar({
  go,
  panel,
  open,
  session,
  downloadDocx,
}: ShellProps & { downloadDocx: () => void }) {
  const { privateSession, lastSavedAt, saveWarning, hydrated, historyState, undo, redo } = session;
  return (
    <header className="topbar">
      <button
        className="brand"
        aria-label={
          privateSession
            ? "Конструктор, приватная сессия, на главную"
            : saveWarning
              ? "Конструктор, не сохранено, на главную"
              : "Конструктор исследования, на главную"
        }
        onClick={() => go("overview")}
      >
        <span className="brand__mark" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M5.5 17.5 L12 6.5 L18.5 17.5 M8 17.5 H16" stroke="#f2b361" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"/>
            <circle cx="12" cy="6" r="2.7" fill="#f2b361"/>
            <circle cx="5.2" cy="17.8" r="2.4" fill="currentColor"/>
            <circle cx="18.8" cy="17.8" r="2.4" fill="currentColor"/>
          </svg>
        </span>
        <span>
          Конструктор исследования
          <small>Проектирование и методология</small>
        </span>
      </button>
      <button className="quick-search" onClick={() => open("commands")}>
        <Search size={17} />
        Быстрый переход<kbd>Ctrl K</kbd>
      </button>
      <div className="topbar__project" role="status">
        {privateSession ? (
          <LockKeyhole size={15} />
        ) : saveWarning ? (
          <CircleHelp size={15} />
        ) : (
          <HardDrive aria-label="Локальное хранение" size={16} />
        )}
        {privateSession
          ? "Приватная сессия"
          : saveWarning ||
            (!hydrated
              ? "Загрузка проекта"
              : lastSavedAt
                ? "Сохранено · " + lastSavedAt
                : "Локально в браузере")}
      </div>
      <div className="topbar__actions">
        <ThemeSwitch />
        <div className="history-controls" aria-label="История изменений">
          <button
            className="icon-button"
            disabled={!historyState.undo}
            onClick={undo}
            title="Отменить изменение"
            aria-label="Отменить изменение"
          >
            <Undo2 size={17} />
          </button>
          <button
            className="icon-button"
            disabled={!historyState.redo}
            onClick={redo}
            title="Вернуть изменение"
            aria-label="Вернуть изменение"
          >
            <Redo2 size={17} />
          </button>
        </div>
        <button
          className="icon-button"
          title="Скрыть содержимое"
          aria-label="Скрыть содержимое"
          onClick={() => open("shield")}
        >
          <EyeOff size={19} />
        </button>
        <button
          className="button button--ghost"
          aria-label="Справочник"
          title="Справочник"
          onClick={() => open("knowledge")}
        >
          <LibraryBig size={18} />
          <span>Справочник</span>
        </button>
        <button
          className="button button--ink"
          aria-label="Скачать DOCX"
          title="Скачать DOCX"
          onClick={downloadDocx}
        >
          <Download size={18} />
          <span>Скачать DOCX</span>
        </button>
      </div>
      <button
        className="mobile-menu icon-button"
        aria-label="Открыть навигацию"
        aria-expanded={panel === "menu"}
        aria-controls="project-menu"
        onClick={() => open("menu")}
      >
        <Menu size={22} />
      </button>
    </header>
  );
}
export function Sidebar({
  active,
  go,
  open,
  panel,
  session,
  review,
  downloadDocx,
  importFile,
  saveJson,
}: ShellProps & { review: Review; downloadDocx:()=>void; importFile: () => void; saveJson: (safe: boolean) => void }) {
  const menu = panel === "menu";
  const { privateSession, undo, redo, historyState } = session;
  const tools = useRef<HTMLDetailsElement>(null);
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!menu) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) open(null);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [menu, open]);
  useLayoutEffect(() => {
    const node = nav.current?.querySelector<HTMLElement>('[aria-current="step"]');
    if (node && nav.current && !menu) {
      const box = node.getBoundingClientRect(),
        bounds = nav.current.getBoundingClientRect();
      if (box.top < bounds.top || box.bottom > bounds.bottom)
        nav.current.scrollTop += box.top - bounds.top - 48;
    }
  }, [active, menu]);
  function run(fn: () => void) {
    if (tools.current?.open) {
      tools.current.open = false;
      tools.current.querySelector("summary")?.focus({ preventScroll: true });
    }
    open(null);
    fn();
  }
  const content = (
    <div className="sidebar-content">
      <div className="sidebar__head">
        <strong>Разделы проекта</strong>
        {menu ? (
          <button className="icon-button" onClick={() => open(null)} aria-label="Закрыть меню">
            <X />
          </button>
        ) : (
          <span>
            {steps.findIndex((s) => s.id === active) + 1} / {steps.length}
          </span>
        )}
      </div>
      {menu && <ThemeSwitch inline />}
      <nav ref={nav} aria-label="Разделы конструктора">
        {workflowPhases.map((phase) => (
          <div className="nav-phase" key={phase.title}>
            <h2>{phase.title}</h2>
            {phase.ids.map((id) => {
              const step = steps.find((item) => item.id === id)!;
              const checks = review.audit.filter((a) => a.step === id);
              const complete =
                id === "overview"
                  ? Boolean(session.project.title.trim() && session.project.title !== "Новое исследование")
                  : id === "audit"
                    ? review.readiness === 100 &&
                      reviewerQuestions.every(({ id }) => filled(session.project.reviewResponses[id] || ""))
                    : checks.length > 0 && checks.every((a) => a.ok);
              return (
                <button
                  key={id}
                  className="nav-item"
                  aria-current={id === active ? "step" : undefined}
                  onClick={() => run(() => go(id))}
                >
                  {active === id && (
                    <motion.i
                      aria-hidden="true"
                      className="step-pill"
                      layoutId={menu ? "drawer-step" : "sidebar-step"}
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <step.icon size={18} />
                  <span>{step.label}</span>
                  {complete ? (
                    <CheckCircle2 aria-label="Выполнено" size={16} />
                  ) : active === id ? (
                    <ChevronRight size={16} />
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="sidebar__tools">
        {menu && (
          <div className="mobile-history">
            <button disabled={!historyState.undo} onClick={undo}>
              <Undo2 size={16} />
              Отменить
            </button>
            <button disabled={!historyState.redo} onClick={redo}>
              <Redo2 size={16} />
              Вернуть
            </button>
          </div>
        )}
        {menu && <>
          <button onClick={()=>run(()=>open("knowledge"))}><LibraryBig size={18}/>Справочник</button>
          <button onClick={()=>run(downloadDocx)}><Download size={18}/>Скачать DOCX</button>
        </>}
        <button className="menu-command" onClick={() => run(() => open("commands"))}>
          <Search size={18} />
          Быстрый переход
        </button>
        <button onClick={() => run(() => open("lab"))}>
          <Radar size={19} />
          Радар проекта
        </button>
        <details
          ref={tools}
          className="sidebar-more"
          onToggle={(e) => {
            if (e.currentTarget.open) e.currentTarget.scrollIntoView({ block: "nearest" });
          }}
        >
          <summary>
            <FolderLock size={18} />
            Файлы и приватность
          </summary>
          <div>
            <button onClick={() => run(importFile)}>
              <Upload size={17} />
              Импорт JSON
            </button>
            <button onClick={() => run(() => saveJson(false))}>
              <FileJson size={17} />
              Резервная копия
            </button>
            <button onClick={() => run(() => saveJson(true))}>
              <ShieldCheck size={17} />
              Копия без личных полей
            </button>
            <button
              onClick={() => run(() => (privateSession ? session.togglePrivateSession() : open("private")))}
            >
              <LockKeyhole size={17} />
              {privateSession ? "Включить сохранение" : "Приватная сессия"}
            </button>
            <button onClick={() => run(() => open("shield"))}>
              <EyeOff size={17} />
              Скрыть содержимое
            </button>
            <button className="danger-action" onClick={() => run(() => open("delete"))}>
              <Trash2 size={17} />
              Удалить проект
            </button>
          </div>
        </details>
      </div>
    </div>
  );
  return (
    <aside id="project-menu" className="sidebar">
      {menu ? (
        <Modal className="sector-drawer-overlay" label="Разделы проекта" close={() => open(null)}>
          <div className="sector-drawer">{content}</div>
        </Modal>
      ) : (
        content
      )}
    </aside>
  );
}
export function Footer({ active, go }: Pick<ShellProps, "active" | "go">) {
  return (
    <>
      <nav className="mobile-phase-nav" aria-label="Этапы проекта">
        {workflowPhases.map((phase, i) => {
          const Icon = phaseIcons[i];
          return (
            <button
              key={phase.title}
              aria-current={phase.ids.includes(active) ? "step" : undefined}
              onClick={() => go(phase.ids[0])}
            >
              <Icon size={19} />
              <span>{phase.title}</span>
            </button>
          );
        })}
      </nav>

    </>
  );
}
