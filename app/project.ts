import { experimentThreats, MethodInfo } from "./research-data";
import { TopicProfile } from "./research-logic";

export type StepId =
  | "overview"
  | "logic"
  | "evidence"
  | "variables"
  | "design"
  | "sample"
  | "methods"
  | "protocol"
  | "analysis"
  | "ethics"
  | "report"
  | "audit";
export type Hypothesis = { id: string; text: string; type: "directional" | "non-directional" | "null" };
export type MethodItem = MethodInfo;
export type KnowledgeTab = "terms" | "standards" | "methods" | "branch" | "experiment";
export type VariableItem = {
  id: string;
  name: string;
  role: "predictor" | "outcome" | "mediator" | "moderator" | "covariate";
  definition: string;
  indicator: string;
  scale: "nominal" | "ordinal" | "quantitative";
  instrument: string;
};
export type EvidenceItem = {
  id: string;
  citation: string;
  year: number;
  design: string;
  sample: string;
  finding: string;
  limitation: string;
  relevance: string;
  stance: "supports" | "mixed" | "contradicts" | "context";
};
export type DecisionItem = {
  id: string;
  date: string;
  decision: string;
  rationale: string;
  timing: "before-data" | "after-data";
  status: "planned" | "adopted" | "revised";
};
export type Project = {
  title: string;
  level: string;
  requirementProfile: TopicProfile;
  pathway: string;
  field: string;
  supervisor: string;
  deadline: string;
  topic: string;
  problem: string;
  relevance: string;
  aim: string;
  object: string;
  subject: string;
  question: string;
  tasks: string[];
  hypotheses: Hypothesis[];
  theory: string;
  keywords: string;
  databases: string[];
  searchQuery: string;
  literatureCriteria: string;
  evidenceGap: string;
  evidenceItems: EvidenceItem[];
  variables: VariableItem[];
  confounds: string;
  design: string;
  time: string;
  setting: string;
  designRationale: string;
  manipulation: string;
  experimentStructure: string;
  controlCondition: string;
  counterbalancing: string;
  assignmentPlan: string;
  blindingPlan: string;
  manipulationCheck: string;
  fidelityPlan: string;
  debriefPlan: string;
  softwarePlan: string;
  trialPlan: string;
  qualityRules: string;
  artifactPlan: string;
  experimentControls: string[];
  population: string;
  inclusion: string;
  exclusion: string;
  sampleSize: number;
  sampleEffect: string;
  samplePower: number;
  samplingMethod: string;
  attrition: number;
  expectedInvalidRate: number;
  recruitmentPerWeek: number;
  recruitment: string;
  methods: MethodItem[];
  procedure: string;
  pilotPlan: string;
  stoppingRule: string;
  preregistrationChecks: string[];
  decisionLog: DecisionItem[];
  analysis: string;
  comparisonStructure: string;
  groupCount: string;
  normalityAssessment: string;
  varianceAssessment: string;
  primaryOutcome: string;
  secondaryOutcomes: string;
  effectMeasure: string;
  assumptionPlan: string;
  correctionPlan: string;
  missingData: string;
  alpha: string;
  ethicsChecks: string[];
  risk: string;
  storage: string;
  dataTypes: string;
  dataSensitivity: string;
  retentionPeriod: string;
  accessRoles: string;
  deletionPlan: string;
  incidentPlan: string;
  withdrawal: string;
  consent: string;
  reportingStandard: string;
  limitations: string;
  dissemination: string;
  reviewResponses: Record<string, string>;
};

export const defaultProject: Project = {
  title: "Новое исследование",
  level: "Исследовательский проект",
  requirementProfile: "universal",
  pathway: "quantitative",
  field: "Социальная психология",
  supervisor: "",
  deadline: "",
  topic: "",
  problem: "",
  relevance: "",
  aim: "",
  object: "",
  subject: "",
  question: "",
  tasks: [
    "Проанализировать теоретические подходы и эмпирические данные",
    "Уточнить содержание ключевых психологических понятий",
    "Операционализировать ключевые переменные",
    "Разработать программу и процедуру эмпирической проверки",
    "Проверить сформулированные гипотезы и интерпретировать результаты",
  ],
  hypotheses: [{ id: "h1", text: "", type: "directional" }],
  theory: "",
  keywords: "",
  databases: ["Google Scholar"],
  searchQuery: "",
  literatureCriteria: "",
  evidenceGap: "",
  evidenceItems: [],
  variables: [
    {
      id: "v1",
      name: "",
      role: "predictor",
      definition: "",
      indicator: "",
      scale: "quantitative",
      instrument: "",
    },
    {
      id: "v2",
      name: "",
      role: "outcome",
      definition: "",
      indicator: "",
      scale: "quantitative",
      instrument: "",
    },
  ],
  confounds: "",
  design: "correlational",
  time: "cross-sectional",
  setting: "online",
  designRationale: "",
  manipulation: "",
  experimentStructure: "between",
  controlCondition: "",
  counterbalancing: "",
  assignmentPlan: "",
  blindingPlan: "",
  manipulationCheck: "",
  fidelityPlan: "",
  debriefPlan: "",
  softwarePlan: "",
  trialPlan: "",
  qualityRules: "",
  artifactPlan: "",
  experimentControls: [],
  population: "",
  inclusion: "",
  exclusion: "",
  sampleSize: 120,
  sampleEffect: "medium",
  samplePower: 0.8,
  samplingMethod: "convenience",
  attrition: 15,
  expectedInvalidRate: 10,
  recruitmentPerWeek: 25,
  recruitment: "",
  methods: [],
  procedure: "",
  pilotPlan: "",
  stoppingRule:
    "Сбор завершается после достижения запланированного числа завершённых наблюдений; промежуточный просмотр основных эффектов не проводится.",
  preregistrationChecks: [],
  decisionLog: [],
  analysis: "",
  comparisonStructure: "independent",
  groupCount: "2",
  normalityAssessment:
    "Оценивать графики, форму распределения остатков и влиятельные наблюдения; не принимать решение только по тесту Шапиро—Уилка.",
  varianceAssessment:
    "Для независимых групп оценить неоднородность дисперсий и по умолчанию рассматривать тест Уэлча; для повторных измерений учитывать зависимость и сферичность либо использовать смешанную модель.",
  primaryOutcome: "",
  secondaryOutcomes: "",
  effectMeasure: "",
  assumptionPlan:
    "Проверить выбросы, форму распределения, линейность и гомоскедастичность; при нарушениях использовать заранее выбранный робастный вариант.",
  correctionPlan:
    "Главная гипотеза проверяется как первичная; для семейства вторичных тестов применяется коррекция Холма.",
  missingData:
    "Исключить анкеты с пропусками более 20%; для остальных — описать долю пропусков и выбранный способ обработки.",
  alpha: "0,05",
  ethicsChecks: [],
  risk: "",
  storage: "Обезличенные данные хранятся в зашифрованном хранилище; таблица соответствия кодов не создаётся.",
  dataTypes:
    "Ответы по методикам, возрастная категория и необходимые для гипотезы демографические признаки. ФИО, телефон, e-mail и аккаунты не собираются.",
  dataSensitivity: "internal",
  retentionPeriod:
    "До защиты и завершения возможной проверки результатов, затем безопасное удаление в срок, согласованный с научным руководителем и организацией.",
  accessRoles:
    "Только исследователь и научный руководитель; доступ выдаётся персонально и не передаётся третьим лицам.",
  deletionPlan:
    "Рабочие копии, корзина и резервные копии удаляются по журналу; после удаления проверяется отсутствие файлов во всех согласованных местах хранения.",
  incidentPlan:
    "При ошибочной публикации или утрате контроля над данными: прекратить доступ, сообщить руководителю и ответственному подразделению, задокументировать инцидент и оценить риск для участников.",
  withdrawal: "Участник может прекратить заполнение без объяснения причин до отправки формы.",
  consent: "",
  reportingStandard: "jars-quant",
  limitations: "",
  dissemination:
    "Результаты будут представлены в учебной работе и на защите в обобщённом виде без идентификации участников.",
  reviewResponses: {},
};

export type ProjectTemplate = {
  id: string;
  title: string;
  label: string;
  description: string;
  patch: Partial<Project>;
};

export const projectTemplates: ProjectTemplate[] = [
  {
    id: "survey",
    title: "Связи и предикторы",
    label: "Корреляционный",
    description: "Корреляционный проект: конструкты, операционализация, выборка и регрессионная логика.",
    patch: {
      pathway: "quantitative",
      design: "correlational",
      time: "cross-sectional",
      setting: "online",
      comparisonStructure: "association",
      groupCount: "1",
      sampleSize: 180,
      analysis: "regression",
      reportingStandard: "jars-quant",
    },
  },
  {
    id: "quasi",
    title: "Сравнение изменений",
    label: "Квазиэксперимент",
    description: "Сравнение существующих групп до и после вмешательства без рандомизации.",
    patch: {
      pathway: "quantitative",
      design: "quasi",
      time: "pre-post",
      setting: "field",
      groupCount: "2",
    },
  },
  {
    id: "experiment",
    title: "Причинная проверка",
    label: "Эксперимент",
    description: "Воздействие, контрольное условие, распределение, fidelity и проверка манипуляции.",
    patch: {
      pathway: "quantitative",
      design: "experimental",
      time: "cross-sectional",
      setting: "lab",
      experimentStructure: "between",
      comparisonStructure: "independent",
      groupCount: "2",
      sampleSize: 140,
      analysis: "groups",
      reportingStandard: "consort",
    },
  },
  {
    id: "qualitative",
    title: "Опыт и смыслы",
    label: "Качественный проект",
    description:
      "Открытый вопрос, обоснованный отбор, интервью или наблюдение и прозрачная аналитическая позиция.",
    patch: {
      pathway: "qualitative",
      design: "qualitative",
      time: "cross-sectional",
      setting: "hybrid",
      comparisonStructure: "association",
      groupCount: "1",
      sampleSize: 18,
      analysis: "qualitative",
      reportingStandard: "jars-qual",
      hypotheses: [{ id: "h1", text: "", type: "non-directional" }],
    },
  },
  {
    id: "mixed",
    title: "Два слоя данных",
    label: "Смешанный дизайн",
    description: "Количественная картина плюс качественное объяснение с заранее заданной точкой интеграции.",
    patch: {
      pathway: "mixed",
      design: "mixed",
      time: "cross-sectional",
      setting: "hybrid",
      comparisonStructure: "association",
      groupCount: "1",
      sampleSize: 160,
      analysis: "regression",
      reportingStandard: "jars-mixed",
    },
  },
  {
    id: "longitudinal",
    title: "Изменение во времени",
    label: "Лонгитюд",
    description: "Повторные измерения, отсев, временная логика и модель зависимых наблюдений.",
    patch: {
      pathway: "quantitative",
      design: "longitudinal",
      time: "longitudinal",
      setting: "hybrid",
      comparisonStructure: "repeated",
      groupCount: "1",
      sampleSize: 150,
      attrition: 25,
      analysis: "repeated",
      reportingStandard: "jars-quant",
    },
  },
];

export const reviewerQuestions = [
  {
    id: "falsification",
    lens: "Опровержимость",
    question:
      "Какой результат заставит отказаться от главной гипотезы, а не придумать объяснение задним числом?",
  },
  {
    id: "construct",
    lens: "Конструктная валидность",
    question:
      "Почему выбранный показатель измеряет именно нужный психологический конструкт, а не его удобный суррогат?",
  },
  {
    id: "alternative",
    lens: "Альтернативы",
    question: "Какое конкурирующее объяснение результата сейчас самое сильное и чем дизайн его ослабляет?",
  },
  {
    id: "transfer",
    lens: "Границы переноса",
    question: "На какие группы, ситуации и периоды этот вывод нельзя переносить?",
  },
  {
    id: "measurement",
    lens: "Ошибка измерения",
    question:
      "Что произойдёт с выводом при невысокой надёжности, потолочном эффекте или систематической ошибке ответа?",
  },
  {
    id: "analysis",
    lens: "Аналитическая устойчивость",
    question:
      "Сохранится ли вывод при разумной робастной модели, другом правиле пропусков и исключении влиятельных наблюдений?",
  },
  {
    id: "ethics",
    lens: "Этика",
    question:
      "Какой риск для участника легко недооценить и какое решение реально уменьшает его, а не просто описывает?",
  },
  {
    id: "feasibility",
    lens: "Реализуемость",
    question:
      "Что с наибольшей вероятностью сорвёт набор, процедуру или качество данных — и какой резервный план готов?",
  },
] as const;

export const freshProject = () => JSON.parse(JSON.stringify(defaultProject)) as Project;

export function sanitizeProject(value: unknown): Project {
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw new Error("Некорректная структура проекта");
  const incoming = value as Record<string, unknown>;
  const safe = freshProject() as unknown as Record<string, unknown>;
  const text = (item: unknown, fallback = "") =>
    typeof item === "string" ? item.slice(0, 20_000) : fallback;
  for (const key of Object.keys(defaultProject)) {
    const candidate = incoming[key];
    const expected = safe[key];
    if (typeof candidate === "string" && typeof expected === "string") safe[key] = text(candidate);
    else if (typeof candidate === typeof expected && !Array.isArray(expected)) safe[key] = candidate;
    if (Array.isArray(expected) && Array.isArray(candidate)) safe[key] = candidate;
  }
  safe.tasks = (safe.tasks as unknown[])
    .filter((item): item is string => typeof item === "string")
    .slice(0, 30);
  safe.databases = (safe.databases as unknown[])
    .filter((item): item is string => typeof item === "string")
    .slice(0, 20);
  safe.ethicsChecks = (safe.ethicsChecks as unknown[])
    .filter((item): item is string => typeof item === "string")
    .slice(0, 30);
  safe.preregistrationChecks = (safe.preregistrationChecks as unknown[])
    .filter((item): item is string => typeof item === "string")
    .slice(0, 30);
  safe.experimentControls = (safe.experimentControls as unknown[])
    .filter((item): item is string => typeof item === "string")
    .slice(0, experimentThreats.length);
  safe.sampleSize = Math.min(1_000_000, Math.max(1, Number(safe.sampleSize) || defaultProject.sampleSize));
  safe.attrition = Math.min(100, Math.max(0, Number(safe.attrition) || 0));
  safe.expectedInvalidRate = Math.min(95, Math.max(0, Number(safe.expectedInvalidRate) || 0));
  safe.recruitmentPerWeek = Math.min(
    1_000_000,
    Math.max(1, Number(safe.recruitmentPerWeek) || defaultProject.recruitmentPerWeek),
  );
  safe.samplePower = Math.min(0.999, Math.max(0.5, Number(safe.samplePower) || defaultProject.samplePower));
  const records = (item: unknown) =>
    Array.isArray(item)
      ? item.filter(
          (entry): entry is Record<string, unknown> =>
            Boolean(entry) && typeof entry === "object" && !Array.isArray(entry),
        )
      : [];
  const short = (item: unknown, fallback = "") => text(item, fallback).slice(0, 4_000);
  safe.hypotheses = records(safe.hypotheses)
    .slice(0, 30)
    .map((item) => ({
      id: text(item.id, uid()),
      text: text(item.text),
      type: ["directional", "non-directional", "null"].includes(text(item.type))
        ? text(item.type)
        : "directional",
    }));
  safe.variables = records(safe.variables)
    .slice(0, 40)
    .map((item) => ({
      id: text(item.id, uid()),
      name: text(item.name),
      role: ["predictor", "outcome", "mediator", "moderator", "covariate"].includes(text(item.role))
        ? text(item.role)
        : "covariate",
      definition: text(item.definition),
      indicator: text(item.indicator),
      scale: ["nominal", "ordinal", "quantitative"].includes(text(item.scale))
        ? text(item.scale)
        : "quantitative",
      instrument: text(item.instrument),
    }));
  safe.methods = records(safe.methods)
    .slice(0, 40)
    .map((item) => ({
      id: text(item.id, uid()),
      name: text(item.name, "Без названия"),
      minutes:
        typeof item.minutes === "number" && Number.isFinite(item.minutes)
          ? Math.min(180, Math.max(0, item.minutes))
          : 0,
      role: text(item.role, "Не указано"),
      source: text(item.source, "Источник не указан"),
      category: text(item.category, "Импорт"),
      items: text(item.items, "Уточнить"),
      fit: text(item.fit, "Требуется проверка"),
      caution: text(item.caution, "Проверить адаптацию, качество и условия использования."),
      url: /^https:\/\//i.test(text(item.url)) ? text(item.url) : "https://istina.msu.ru/",
    }));
  const currentYear = new Date().getFullYear();
  safe.evidenceItems = records(safe.evidenceItems)
    .slice(0, 100)
    .map((item) => ({
      id: short(item.id, uid()).slice(0, 80),
      citation: short(item.citation),
      year: Math.min(currentYear, Math.max(1900, Number(item.year) || currentYear)),
      design: short(item.design),
      sample: short(item.sample),
      finding: short(item.finding),
      limitation: short(item.limitation),
      relevance: short(item.relevance),
      stance: ["supports", "mixed", "contradicts", "context"].includes(short(item.stance))
        ? short(item.stance)
        : "context",
    }));
  safe.decisionLog = records(safe.decisionLog)
    .slice(0, 120)
    .map((item) => ({
      id: short(item.id, uid()).slice(0, 80),
      date: short(item.date).slice(0, 10),
      decision: short(item.decision),
      rationale: short(item.rationale),
      timing: short(item.timing) === "after-data" ? "after-data" : "before-data",
      status: ["planned", "adopted", "revised"].includes(short(item.status)) ? short(item.status) : "planned",
    }));
  const responseSource =
    safe.reviewResponses && typeof safe.reviewResponses === "object" && !Array.isArray(safe.reviewResponses)
      ? (safe.reviewResponses as Record<string, unknown>)
      : {};
  safe.reviewResponses = Object.fromEntries(
    reviewerQuestions
      .map((item) => [item.id, text(responseSource[item.id])])
      .filter(([, answer]) => Boolean(answer)),
  );
  if (!(safe.hypotheses as unknown[]).length) safe.hypotheses = freshProject().hypotheses;
  if (!(safe.variables as unknown[]).length) safe.variables = freshProject().variables;
  return safe as unknown as Project;
}

export const uid = () => Math.random().toString(36).slice(2, 9);
export const filled = (value: string) => value.trim().length >= 8;

export function suggestedSample(effect: string, power: number, design: string) {
  const base = effect === "small" ? 390 : effect === "large" ? 44 : 128;
  const powerFactor = power >= 0.9 ? 1.32 : 1;
  const designFactor = design === "experimental" ? 1.05 : design === "qualitative" ? 0.18 : 1;
  return Math.max(12, Math.ceil((base * powerFactor * designFactor) / 10) * 10);
}
export type StepProps = {
  project: Project;
  update: <K extends keyof Project>(key: K, value: Project[K]) => void;
};

export type TraceNode = { id: string; label: string; detail: string; ok: boolean; step: StepId };
