import {
  BookOpen,
  ClipboardCheck,
  FileText,
  FlaskConical,
  HeartHandshake,
  LayoutDashboard,
  ListChecks,
  Microscope,
  Network,
  Search,
  Target,
  Users,
  Sprout,
  ClipboardList,
  ChartNoAxesCombined,
} from "lucide-react";
import { StepId } from "./project";

const sections: { id: StepId; label: string; short: string; icon: typeof Target }[] = [
  { id: "overview", label: "Паспорт проекта", short: "Старт", icon: LayoutDashboard },
  { id: "logic", label: "Логика исследования", short: "Логика", icon: Target },
  { id: "evidence", label: "Литература и пробел", short: "Литература", icon: Search },
  { id: "variables", label: "Переменные и модель", short: "Модель", icon: Network },
  { id: "design", label: "Дизайн", short: "Дизайн", icon: FlaskConical },
  { id: "sample", label: "Выборка", short: "Выборка", icon: Users },
  { id: "methods", label: "Методы", short: "Методы", icon: BookOpen },
  { id: "protocol", label: "Процедура и прозрачность", short: "Процедура", icon: ListChecks },
  { id: "analysis", label: "План анализа", short: "Анализ", icon: Microscope },
  { id: "ethics", label: "Этика и данные", short: "Этика", icon: HeartHandshake },
  { id: "report", label: "Отчёт и защита", short: "Отчёт", icon: FileText },
  { id: "audit", label: "Аудит готовности", short: "Аудит", icon: ClipboardCheck },
];

export const workflowPhases: { title: string; text: string; ids: StepId[] }[] = [
  { title: "Замысел", text: "Проблема, теория и вопрос", ids: ["overview", "logic", "evidence"] },
  {
    title: "Модель",
    text: "Переменные, дизайн, выборка и методы",
    ids: ["variables", "design", "sample", "methods"],
  },
  { title: "Проведение", text: "Процедура, пререгистрация, этика и данные", ids: ["protocol", "ethics"] },
  { title: "Результат", text: "Анализ, отчёт и аудит связности", ids: ["analysis", "report", "audit"] },
];

export const ethicsItems = [
  "Добровольное информированное согласие",
  "Понятное описание процедуры и длительности",
  "Право отказаться без негативных последствий",
  "Контакты исследователя и научного руководителя",
  "Минимизация риска и протокол помощи",
  "Обезличивание и ограничение доступа",
  "Срок хранения и порядок уничтожения данных",
  "Разрешение правообладателей методик проверено",
];

export const steps = workflowPhases.flatMap((phase) =>
  phase.ids.map((id) => sections.find((step) => step.id === id)!),
);
export function routeDescription(id: StepId) {
  return (
    (
      {
        logic: "Проблема, цель, задачи и гипотезы",
        evidence: "Поиск, теория и реальный пробел",
        variables: "Роли, показатели и схема связей",
        design: "Тип, время и границы вывода",
        sample: "Кого, сколько и как набирать",
        methods: "Батарея и качество измерения",
        protocol: "Пошаговая процедура и пререгистрация",
        analysis: "Основной тест, эффекты и предпосылки",
        ethics: "Согласие, риски и хранение",
        report: "Стандарт, ограничения и защита",
        audit: "Связность и готовность к обсуждению",
      } as Partial<Record<StepId, string>>
    )[id] || ""
  );
}
export const phaseIcons = [Sprout, Network, ClipboardList, ChartNoAxesCombined];

export const designOptions = [
  ["correlational", "Корреляционный", "Наблюдаем связи без вмешательства"],
  ["comparative", "Сравнительный", "Сопоставляем существующие группы"],
  ["experimental", "Экспериментальный", "Манипулируем фактором и контролируем условия"],
  ["qualitative", "Качественный", "Исследуем опыт, смыслы и процессы"],
  ["mixed", "Смешанный", "Соединяем количественные и качественные данные"],
  ["quasi", "Квазиэкспериментальный", "Есть воздействие, но рандомизация ограничена"],
  ["longitudinal", "Лонгитюдный", "Изучаем изменение и временную последовательность"],
  ["review", "Систематический обзор", "Синтезируем исследования по прозрачному протоколу"],
  ["psychometric", "Психометрический", "Проверяем структуру и качество измерения"],
];
export const timePlans: Record<string, string> = {
  "cross-sectional": "Одномоментный срез",
  longitudinal: "Лонгитюдный",
  "pre-post": "До и после воздействия",
  retrospective: "Ретроспективный",
};
