import { Project, reviewerQuestions } from "./project";
import { Review } from "./use-review";

function download(blob: Blob, filename: string) {
  const href = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(href);
}
export function exportJson(project: Project, safe = false) {
  const safeCopy = {
    ...project,
    supervisor: "",
    deadline: "",
    recruitment: "",
    consent: "",
    accessRoles: "",
    incidentPlan: "",
  };
  download(
    new Blob([JSON.stringify(safe ? safeCopy : project, null, 2)], { type: "application/json" }),
    (project.title || "research-project") + (safe ? "-safe" : "") + ".json",
  );
}
export async function exportDocx(project: Project, { readiness, done, audit }: Review) {
  const { Document, HeadingLevel, Packer, Paragraph, TextRun } = await import("docx");
  const section = (title: string, lines: string[]) => [
    new Paragraph({ text: title, heading: HeadingLevel.HEADING_1 }),
    ...lines.map((line) => new Paragraph({ children: [new TextRun(line || "—")] })),
  ];
  const doc = new Document({
    sections: [
      {
        children: [
          new Paragraph({ text: project.title || "Исследовательский проект", heading: HeadingLevel.TITLE }),
          new Paragraph({ text: `${project.level}${project.deadline ? ` · срок ${project.deadline}` : ""}` }),
          ...section("Логика исследования", [
            `Направление: ${project.field}; подход: ${project.pathway}; профиль проверки: ${project.requirementProfile}.`,
            `Тема: ${project.topic}`,
            `Проблема: ${project.problem}`,
            `Актуальность: ${project.relevance}`,
            `Цель: ${project.aim}`,
            `Объект: ${project.object}`,
            `Предмет: ${project.subject}`,
            `Вопрос: ${project.question}`,
            ...project.tasks.map((task, i) => `Задача ${i + 1}: ${task}`),
            ...project.hypotheses.map((h, i) => `Гипотеза ${i + 1}: ${h.text}`),
          ]),
          ...section("Теоретические основания и литература", [
            `Теоретическая рамка: ${project.theory}`,
            `Ключевые слова: ${project.keywords}`,
            `Базы: ${project.databases.join(", ")}`,
            `Поисковый запрос: ${project.searchQuery}`,
            `Критерии отбора: ${project.literatureCriteria}`,
            `Пробел в знаниях: ${project.evidenceGap}`,
            ...project.evidenceItems.map(
              (item, index) =>
                `Источник ${index + 1}: ${item.citation} (${item.year}); дизайн: ${item.design}; выборка/материал: ${item.sample}; вывод: ${item.finding}; ограничение: ${item.limitation}; роль: ${item.relevance}; позиция: ${item.stance}.`,
            ),
          ]),
          ...section("Переменные и операционализация", [
            ...project.variables.map(
              (v) =>
                `${v.name || "Переменная"} (${v.role}): ${v.definition}; показатель: ${v.indicator}; шкала: ${v.scale}; инструмент: ${v.instrument}.`,
            ),
            `Альтернативные объяснения: ${project.confounds}`,
          ]),
          ...section("Дизайн и выборка", [
            `Дизайн: ${project.design}; временной план: ${project.time}; формат: ${project.setting}.`,
            `Обоснование дизайна: ${project.designRationale}`,
            `Структура эксперимента: ${project.experimentStructure}`,
            `Манипуляция / условия: ${project.manipulation}`,
            `Контрольное условие: ${project.controlCondition}`,
            `Распределение: ${project.assignmentPlan}`,
            `Порядок и контрбалансировка: ${project.counterbalancing}`,
            `Ослепление и стандартизация: ${project.blindingPlan}`,
            `Проверка манипуляции: ${project.manipulationCheck}`,
            `Верность реализации: ${project.fidelityPlan}`,
            `ПО и оборудование: ${project.softwarePlan}`,
            `Структура проб: ${project.trialPlan}`,
            `Правила качества: ${project.qualityRules}`,
            `Дебрифинг: ${project.debriefPlan}`,
            `Угрозы валидности: ${project.experimentControls.join("; ") || "не отмечены"}`,
            `Контроль артефактов: ${project.artifactPlan}`,
            `Генеральная совокупность: ${project.population}`,
            `Плановый объём: ${project.sampleSize}`,
            `Способ выборки: ${project.samplingMethod}; запас на отсев: ${project.attrition}%.`,
            `Ожидаемо непригодных наблюдений: ${project.expectedInvalidRate}%; темп приглашений: ${project.recruitmentPerWeek} в неделю.`,
            `Включение: ${project.inclusion}`,
            `Исключение: ${project.exclusion}`,
            `Набор: ${project.recruitment}`,
          ]),
          ...section("Протокол", [
            `Процедура: ${project.procedure}`,
            `Пилот: ${project.pilotPlan}`,
            `Правило остановки: ${project.stoppingRule}`,
            `Пререгистрация: ${project.preregistrationChecks.join("; ") || "не заполнена"}`,
            ...project.decisionLog.map(
              (item, index) =>
                `Решение ${index + 1} (${item.date || "без даты"}, ${item.timing}, ${item.status}): ${item.decision}; основание: ${item.rationale}.`,
            ),
          ]),
          ...section("Методы и анализ", [
            `Методы: ${project.methods.map((m) => m.name).join("; ") || "не выбраны"}`,
            `Первичный исход: ${project.primaryOutcome}`,
            `План анализа: ${project.analysis}`,
            `Структура наблюдений: ${project.comparisonStructure}; число групп/условий: ${project.groupCount}`,
            `Вторичные исходы: ${project.secondaryOutcomes}`,
            `Размер эффекта: ${project.effectMeasure}`,
            `Уровень значимости: ${project.alpha}`,
            `Предпосылки: ${project.assumptionPlan}`,
            `Оценка формы распределения и остатков: ${project.normalityAssessment}`,
            `Дисперсии и зависимость: ${project.varianceAssessment}`,
            `Множественные проверки: ${project.correctionPlan}`,
            `Пропуски: ${project.missingData}`,
          ]),
          ...section("Этика и данные", [
            `Риски: ${project.risk}`,
            `Хранение: ${project.storage}`,
            `Отказ от участия: ${project.withdrawal}`,
            `Класс чувствительности: ${project.dataSensitivity}`,
            `Минимальный состав данных: ${project.dataTypes}`,
            `Доступ: ${project.accessRoles}`,
            `Срок хранения: ${project.retentionPeriod}`,
            `Порядок удаления: ${project.deletionPlan}`,
            `Инцидент: ${project.incidentPlan}`,
            `Текст согласия: ${project.consent}`,
          ]),
          ...section("Отчёт и границы", [
            `Стандарт отчётности: ${project.reportingStandard}`,
            `Ограничения: ${project.limitations}`,
            `Распространение результатов: ${project.dissemination}`,
            `Готовность каркаса: ${readiness}% (${done}/${audit.length}).`,
          ]),
          ...section(
            "Стресс-рецензирование",
            reviewerQuestions.map(
              (item) => `${item.lens}: ${project.reviewResponses[item.id] || "ответ не подготовлен"}`,
            ),
          ),
        ],
      },
    ],
  });
  const blob = await Packer.toBlob(doc);
  download(blob, (project.title || "research-project") + ".docx");
}
