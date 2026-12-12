import { ChangeEvent, useEffect, useMemo, useRef, useState } from "react";
import { findRepeatedIdentifierPath, findRestrictedDatasetPath } from "./research-logic";
import { clearProjectStorage, LEGACY_STORAGE_KEY, STORAGE_KEY } from "./storage";
import { Project, defaultProject, freshProject, sanitizeProject } from "./project";

export function useProject() {
  const [project, setProject] = useState<Project>(defaultProject);
  const identifierRisk = useMemo(() => findRepeatedIdentifierPath(project), [project]);
  const [hydrated, setHydrated] = useState(false);
  const [privateSession, setPrivateSession] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState("");
  const [saveWarning, setSaveWarning] = useState("");
  const [historyState, setHistoryState] = useState({ undo: 0, redo: 0 });
  const [toast, setToast] = useState("");
  const suppressNextSaveRef = useRef(false);
  const undoStackRef = useRef<Project[]>([]);
  const redoStackRef = useRef<Project[]>([]);
  const historyKeyRef = useRef("");
  const projectRef = useRef<Project>(defaultProject);
  useEffect(() => {
    projectRef.current = project;
  }, [project]);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
        if (saved) setProject(sanitizeProject(JSON.parse(saved)));
      } catch {
        suppressNextSaveRef.current = true;
        setSaveWarning("Не удалось открыть локальную копию");
      }
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated || privateSession || identifierRisk) return;
    if (suppressNextSaveRef.current) {
      suppressNextSaveRef.current = false;
      return;
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
      const savedAt = new Intl.DateTimeFormat("ru", { hour: "2-digit", minute: "2-digit" }).format(
        new Date(),
      );
      queueMicrotask(() => {
        setLastSavedAt(savedAt);
        setSaveWarning("");
      });
    } catch {
      queueMicrotask(() => setSaveWarning("Не удалось сохранить локально"));
    }
  }, [project, hydrated, privateSession, identifierRisk]);

  const toastTimer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);
  const notify = (message: string) => {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 2400);
  };
  const remember = (snapshot: Project) => {
    undoStackRef.current = [...undoStackRef.current.slice(-39), snapshot];
    redoStackRef.current = [];
    setHistoryState({ undo: undoStackRef.current.length, redo: 0 });
  };
  const update = <K extends keyof Project>(key: K, value: Project[K]) => {
    const current = projectRef.current;
    if (Object.is(current[key], value)) return;
    if (
      historyKeyRef.current !== String(key) ||
      !(
        document.activeElement instanceof HTMLTextAreaElement ||
        (document.activeElement instanceof HTMLInputElement && document.activeElement.type !== "checkbox")
      )
    )
      remember(current);
    historyKeyRef.current = String(key);
    const next = { ...current, [key]: value };
    projectRef.current = next;
    setProject(next);
  };
  const replaceProject = (next: Project) => {
    remember(projectRef.current);
    historyKeyRef.current = "";
    projectRef.current = next;
    setProject(next);
  };
  const undo = () => {
    const previous = undoStackRef.current.at(-1);
    if (!previous) return;
    undoStackRef.current = undoStackRef.current.slice(0, -1);
    redoStackRef.current = [...redoStackRef.current.slice(-39), projectRef.current];
    historyKeyRef.current = "";
    projectRef.current = previous;
    setProject(previous);
    setHistoryState({ undo: undoStackRef.current.length, redo: redoStackRef.current.length });
    notify("Последнее изменение отменено");
  };
  const redo = () => {
    const next = redoStackRef.current.at(-1);
    if (!next) return;
    redoStackRef.current = redoStackRef.current.slice(0, -1);
    undoStackRef.current = [...undoStackRef.current.slice(-39), projectRef.current];
    historyKeyRef.current = "";
    projectRef.current = next;
    setProject(next);
    setHistoryState({ undo: undoStackRef.current.length, redo: redoStackRef.current.length });
    notify("Изменение возвращено");
  };
  function clearStorage() {
    try {
      return clearProjectStorage(localStorage);
    } catch {
      return false;
    }
  }
  const togglePrivateSession = () => {
    if (privateSession) {
      setPrivateSession(false);
      notify("Локальное автосохранение включено");
      return;
    }

    const cleared = clearStorage();
    if (!cleared) {
      notify("Браузер не подтвердил удаление локальной копии");
      return;
    }
    setPrivateSession(true);
    notify("Приватная сессия: автосохранение отключено");
  };

  const importJson = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_000_000) {
      notify("Файл больше 1 МБ: импорт отменён");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    const initial = projectRef.current;
    reader.onload = () => {
      if (initial !== projectRef.current) {
        notify("Проект изменился во время чтения. Повторите импорт.");
        return;
      }
      try {
        const incoming = JSON.parse(String(reader.result));
        const restrictedPath = findRestrictedDatasetPath(incoming);
        if (restrictedPath) throw new Error(`Запрещённый массив данных: ${restrictedPath}`);
        const identifierPath = findRepeatedIdentifierPath(incoming);
        if (identifierPath) throw new Error(`Запрещённые идентификаторы: ${identifierPath}`);
        replaceProject(sanitizeProject(incoming));
        notify("Проект проверен и восстановлен");
      } catch (error) {
        notify(
          error instanceof Error && error.message.includes("Запрещён")
            ? "Импорт отклонён: похоже на данные участников"
            : "Не удалось прочитать файл",
        );
      }
    };
    reader.onerror = () => notify("Не удалось прочитать файл");
    reader.readAsText(file);
    event.target.value = "";
  };

  const resetProject = () => {
    const cleared = clearStorage();
    undoStackRef.current = [];
    redoStackRef.current = [];
    historyKeyRef.current = "";
    setHistoryState({ undo: 0, redo: 0 });
    setPrivateSession(false);
    suppressNextSaveRef.current = true;
    const emptyProject = freshProject();
    projectRef.current = emptyProject;
    setProject(emptyProject);
    setLastSavedAt("");
    setSaveWarning("");
    notify(
      cleared ? "Данные проекта удалены; открыт чистый проект" : "Не удалось подтвердить удаление в браузере",
    );
  };

  const copyConsent = async () => {
    try {
      await navigator.clipboard.writeText(project.consent);
    } catch {
      notify("Нет доступа к буферу обмена. Скопируйте текст вручную.");
      return;
    }
    notify("Текст согласия скопирован");
  };
  return {
    project,
    identifierRisk,
    hydrated,
    privateSession,
    lastSavedAt,
    saveWarning: identifierRisk ? "Удалите контакты" : saveWarning,
    historyState,
    toast,
    notify,
    update,
    replaceProject,
    undo,
    redo,
    togglePrivateSession,
    importJson,
    resetProject,
    copyConsent,
    finishEdit: () => {
      historyKeyRef.current = "";
    },
  };
}
export type ProjectSession = ReturnType<typeof useProject>;
