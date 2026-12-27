"use client";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowLeft, ArrowRight, ChevronRight, Download, Radar } from "lucide-react";
import { useEffect, useRef, useState, useEffectEvent } from "react";
import { methodBank } from "./research-data";
import { StepId, KnowledgeTab, ProjectTemplate, freshProject } from "./project";
import { workflowPhases, steps } from "./workflow";
import { useReview } from "./use-review";
import { exportJson, exportDocx } from "./project-export";
import { useProject } from "./use-project";
import { Modal } from "./ui";
import { LogicStep } from "./steps/logic";
import { EvidenceStep } from "./steps/evidence";
import { VariablesStep } from "./steps/variables";
import { DesignStep } from "./steps/design";
import { SampleStep } from "./steps/sample";
import { MethodsStep } from "./steps/methods";
import { ProtocolStep } from "./steps/protocol";
import { AnalysisStep } from "./steps/analysis";
import { EthicsStep } from "./steps/ethics";
import { ReportStep } from "./steps/report";
import { AuditStep } from "./steps/audit";
import { CommandCenter } from "./panels/commands";
import { ResearchLab } from "./panels/radar";
import { KnowledgeCenter } from "./panels/knowledge";
import { OverviewStep } from "./steps/overview";
import { Panel, Topbar, Sidebar, Footer } from "./navigation";
import { Inspector } from "./inspector";

export default function ResearchConstructor() {
  const session = useProject();
  const { project, update, notify, privateSession, copyConsent, toast } = session;
  const review = useReview(project, session.identifierRisk);
  const { methodMinutes, audit, qualitySignals, readiness, estimated, nextActions, feasibility, traceNodes } =
    review;
  const [active, setActive] = useState<StepId>("overview");
  const [panel, open] = useState<Panel>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const [methodSearch, setMethodSearch] = useState("");
  const [methodCategory, setMethodCategory] = useState("Все");
  const [knowledgeSearch, setKnowledgeSearch] = useState("");
  const [knowledgeTab, setKnowledgeTab] = useState<KnowledgeTab>("terms");
  const currentIndex = steps.findIndex((step) => step.id === active);

  const methodCategories = ["Все", ...Array.from(new Set(methodBank.map((method) => method.category)))];
  const close = () => open(null);
  const go = (id: StepId, section?: "matrix" | "decisions") => {
    close();
    setActive(id);
    requestAnimationFrame(() => {
      const target = section ? document.getElementById(section) : null;
      if (target) target.scrollIntoView({ block: "start" });
      else window.scrollTo({ top: 0, behavior: "instant" });
      (target ?? document.querySelector<HTMLElement>("main"))?.focus({ preventScroll: true });
    });
  };
  const openLab = () => open("lab");
  const saveJson = (safe: boolean) => {
    if (session.identifierRisk) {
      notify("Удалите список контактов перед экспортом");
      return;
    }
    exportJson(project, safe);
    notify(
      safe
        ? "Копия без личных полей подготовлена. Проверьте свободный текст."
        : "Резервная копия подготовлена",
    );
  };
  const downloadDocx = async () => {
    if (session.identifierRisk) {
      notify("Удалите список контактов перед экспортом");
      return;
    }
    try {
      await exportDocx(project, review);
      notify("Документ DOCX собран");
    } catch {
      notify("Не удалось создать DOCX. Скачайте резервную копию JSON.");
    }
  };
  const confirm = (choice: "delete" | "private" | ProjectTemplate) => {
    close();
    if (choice === "private") {
      session.togglePrivateSession();
      return;
    }
    setMethodSearch("");
    setMethodCategory("Все");
    setKnowledgeSearch("");
    if (choice === "delete") {
      session.resetProject();
      go("overview");
      return;
    }
    session.replaceProject({ ...freshProject(), ...choice.patch, title: "Новый проект · " + choice.label });
    notify("Сценарий применён");
    go("logic");
  };
  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape" && !panel) {
      document.querySelectorAll<HTMLDetailsElement>(".sidebar-more[open]").forEach((el) => {
        el.open = false;
        el.querySelector("summary")?.focus();
      });
      return;
    }
    if (!(event.ctrlKey || event.metaKey) || panel === "shield" || event.altKey) return;
    const key = event.code;
    if (key === "KeyK" || event.key.toLowerCase() === "k") {
      event.preventDefault();
      open("commands");
      return;
    }
    if (panel && panel !== "lab") return;
    const editing =
      event.target instanceof HTMLElement &&
      event.target.matches("input:not([type=checkbox]), textarea, [contenteditable=true]");
    if (editing) return;
    if (key === "KeyZ" || key === "KeyY") {
      event.preventDefault();
      if (key === "KeyY" || event.shiftKey) session.redo();
      else session.undo();
    }
  });
  useEffect(() => {
    const handler = (e: KeyboardEvent) => onShortcut(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  const shell = { session, active, go, panel, open };
  const phase = workflowPhases.find((p) => p.ids.includes(active))!;
  return (
    <MotionConfig reducedMotion="user">
    <div className="app-shell" onBlurCapture={session.finishEdit}>
      <a className="skip" href="#workspace">
        К рабочей области
      </a>
      <Topbar {...shell} downloadDocx={downloadDocx} />
      <Sidebar {...shell} review={review} importFile={() => importRef.current?.click()} saveJson={saveJson} />
      <input
        type="file"
        hidden
        accept="application/json,.json"
        ref={importRef}
        onChange={session.importJson}
      />
      <main
        id="workspace"
        tabIndex={-1}
        aria-label={steps[currentIndex].label}
        className={active === "overview" ? "workspace workspace--overview" : "workspace"}
      >
        <AnimatePresence initial={false} mode="popLayout">
        <motion.div
          key={active}
          className="workspace__main"
          initial={{ opacity: 0.55, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        >
          {session.identifierRisk && (
            <p className="restricted-warning" role="alert">
              Удалите контакты участников. Сохранение и экспорт приостановлены.
            </p>
          )}
          {active === "overview" ? (
            <OverviewStep
              project={project}
              update={update}
              review={review}
              go={go}
              applyTemplate={open}
              openLab={openLab}
              privateSession={privateSession}
            />
          ) : (
            <div className="orientation-strip">
              <span>
                {phase.title}
                <ChevronRight size={15} />
                Шаг {currentIndex + 1} из {steps.length}
              </span>
              <button onClick={openLab}>
                <Radar size={17} />
                Радар проекта
              </button>
            </div>
          )}
          {active === "logic" && <LogicStep project={project} update={update} />}
          {active === "evidence" && <EvidenceStep project={project} update={update} />}
          {active === "variables" && <VariablesStep project={project} update={update} />}
          {active === "design" && (
            <DesignStep
              apply={(patch) => session.replaceProject({ ...project, ...patch })}
              project={project}
              update={update}
            />
          )}
          {active === "sample" && <SampleStep project={project} update={update} estimated={estimated} />}
          {active === "methods" && (
            <MethodsStep
              project={project}
              update={update}
              search={methodSearch}
              setSearch={setMethodSearch}
              totalMinutes={methodMinutes}
              category={methodCategory}
              setCategory={setMethodCategory}
              categories={methodCategories}
            />
          )}
          {active === "protocol" && <ProtocolStep project={project} update={update} />}
          {active === "analysis" && (
            <AnalysisStep
              project={project}
              update={update}
              chooseAnalysis={(analysis, effectMeasure) =>
                session.replaceProject({ ...project, analysis, effectMeasure })
              }
            />
          )}
          {active === "ethics" && <EthicsStep project={project} update={update} copyConsent={copyConsent} />}
          {active === "report" && (
            <ReportStep
              preview={panel === "passport"}
              showPreview={() => open("passport")}
              close={close}
              exportJson={() => saveJson(false)}
              project={project}
              update={update}
              readiness={readiness}
              exportDocx={downloadDocx}
            />
          )}
          {active === "audit" && (
            <AuditStep
              project={project}
              update={update}
              audit={audit}
              readiness={readiness}
              go={go}
              exportDocx={downloadDocx}
              signals={qualitySignals}
            />
          )}

          <div className="step-controls">
            <button
              className="button button--ghost"
              disabled={currentIndex === 0}
              onClick={() => go(steps[currentIndex - 1].id)}
            >
              <ArrowLeft size={17} /> Назад
            </button>
            <span>
              {currentIndex + 1} / {steps.length}
            </span>
            {currentIndex < steps.length - 1 ? (
              <button className="button button--ink" onClick={() => go(steps[currentIndex + 1].id)}>
                Дальше <ArrowRight size={17} />
              </button>
            ) : (
              <button className="button button--amber" onClick={downloadDocx}>
                <Download size={17} /> DOCX
              </button>
            )}
          </div>
        </motion.div>
        </AnimatePresence>
        {active !== "overview" && <Inspector review={review} go={go} privateSession={privateSession} />}
      </main>
      <Footer active={active} go={go} />
      {panel === "commands" && (
        <CommandCenter
          close={close}
          go={go}
          nextStep={nextActions[0]?.step || "audit"}
          openKnowledge={() => open("knowledge")}
          openLab={openLab}
          exportDocx={downloadDocx}
          exportSafeJson={() => saveJson(true)}
          hideScreen={() => open("shield")}
        />
      )}
      {panel === "lab" && (
        <ResearchLab
          project={project}
          update={update}
          close={close}
          go={go}
          audit={audit}
          traceNodes={traceNodes}
          readiness={readiness}
          feasibility={feasibility}
        />
      )}
      {panel === "knowledge" && (
        <KnowledgeCenter
          search={knowledgeSearch}
          setSearch={setKnowledgeSearch}
          tab={knowledgeTab}
          setTab={setKnowledgeTab}
          close={close}
        />
      )}
      {panel === "shield" && (
        <Modal label="Содержимое скрыто" className="privacy-shield" close={close}>
          <span>Ψ</span>
          <h2>Содержимое скрыто</h2>
          <button className="button button--amber" onClick={close}>
            Вернуться к проекту
          </button>
        </Modal>
      )}
      {panel && (panel === "delete" || panel === "private" || typeof panel === "object") && (
        <Modal className="confirm-panel" label="Подтверждение" close={close}>
          <h2>
            {panel === "delete"
              ? "Удалить проект?"
              : panel === "private"
                ? "Включить приватную сессию?"
                : "Начать с шаблона «" + panel.label + "»?"}
          </h2>
          <p>
            {panel === "delete"
              ? "Проект, локальные копии и история изменений будут безвозвратно удалены из этого браузера."
              : panel === "private"
                ? "Локальные копии будут удалены. Проект останется в памяти вкладки до её закрытия без автосохранения."
                : "Шаблон заменит текущий проект. Вы сможете отменить это действие."}
          </p>
          <div className="button-row">
            <button className="button button--ghost" onClick={close}>
              Отмена
            </button>
            <button
              className={panel === "delete" ? "button button--danger" : "button button--ink"}
              onClick={() => confirm(panel)}
            >
              {panel === "delete" ? "Удалить навсегда" : panel === "private" ? "Включить" : "Применить"}
            </button>
          </div>
        </Modal>
      )}
      <div className="toast" role="status">
        {!panel && toast}
      </div>
    </div>
    </MotionConfig>
  );
}
