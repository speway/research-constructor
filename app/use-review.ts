import { useMemo } from "react";
import { analyzeTopic, experimentReadiness } from "./research-logic";
import { buildRecruitmentStressScenario, evidenceHealth } from "./research-metrics";
import { StepId, Project, filled, suggestedSample } from "./project";
import { workflowPhases } from "./workflow";

export function useReview(project: Project, identifierRisk: string | null) {
  const methodMinutes = project.methods.reduce((sum, method) => sum + method.minutes, 0);
  const topicAnalysis = useMemo(
    () => analyzeTopic(project.topic, project.requirementProfile, project.design),
    [project.topic, project.requirementProfile, project.design],
  );
  const evidenceSummary = useMemo(() => evidenceHealth(project.evidenceItems), [project.evidenceItems]);
  const recruitmentRisk = useMemo(
    () =>
      buildRecruitmentStressScenario({
        targetN: project.sampleSize,
        attritionRate: project.attrition,
        invalidRate: project.expectedInvalidRate,
        weeklyRate: project.recruitmentPerWeek,
        participantMinutes: methodMinutes,
      }),
    [
      project.sampleSize,
      project.attrition,
      project.expectedInvalidRate,
      project.recruitmentPerWeek,
      methodMinutes,
    ],
  );

  const audit = useMemo(
    () => [
      {
        label: "Тема конкретна и соответствует выбранному профилю",
        ok: filled(project.topic) && topicAnalysis.score >= 60,
        step: "logic" as StepId,
        group: "Логика",
      },
      {
        label: "Проблема описана как пробел или противоречие",
        ok: filled(project.problem),
        step: "logic" as StepId,
        group: "Логика",
      },
      {
        label: "Практическая или теоретическая актуальность объяснена",
        ok: filled(project.relevance),
        step: "logic" as StepId,
        group: "Логика",
      },
      {
        label: "Цель отвечает на исследовательский вопрос",
        ok: filled(project.aim) && filled(project.question),
        step: "logic" as StepId,
        group: "Логика",
      },
      {
        label: "Объект и предмет различены",
        ok:
          filled(project.object) &&
          filled(project.subject) &&
          project.object.trim().toLowerCase() !== project.subject.trim().toLowerCase(),
        step: "logic" as StepId,
        group: "Логика",
      },
      {
        label: "Задачи описывают путь к цели",
        ok: project.tasks.filter(filled).length >= 3,
        step: "logic" as StepId,
        group: "Логика",
      },
      {
        label: "Есть проверяемая гипотеза или обоснованный открытый вопрос",
        ok:
          project.pathway === "qualitative"
            ? filled(project.question)
            : project.hypotheses.some((item) => filled(item.text)),
        step: "logic" as StepId,
        group: "Логика",
      },
      {
        label: "Поиск литературы можно воспроизвести",
        ok: filled(project.searchQuery) && project.databases.length >= 2,
        step: "evidence" as StepId,
        group: "Основания",
      },
      {
        label: "Сформулирован конкретный пробел в знаниях",
        ok: filled(project.evidenceGap),
        step: "evidence" as StepId,
        group: "Основания",
      },
      {
        label: "Ключевые конструкты определены теоретически",
        ok: filled(project.theory),
        step: "evidence" as StepId,
        group: "Основания",
      },
      {
        label: "Источники разобраны по выводам, ограничениям и роли",
        ok: evidenceSummary.complete >= 3,
        step: "evidence" as StepId,
        group: "Основания",
      },
      {
        label: "Предиктор и исход операционализированы",
        ok:
          project.variables.some((v) => v.role === "predictor" && filled(v.name) && filled(v.indicator)) &&
          project.variables.some((v) => v.role === "outcome" && filled(v.name) && filled(v.indicator)),
        step: "variables" as StepId,
        group: "Модель",
      },
      {
        label: "Для переменных указаны шкалы и инструменты",
        ok: project.variables
          .filter((v) => filled(v.name))
          .every((v) => filled(v.instrument) && Boolean(v.scale)),
        step: "variables" as StepId,
        group: "Модель",
      },
      {
        label: "Альтернативные объяснения перечислены",
        ok: filled(project.confounds),
        step: "variables" as StepId,
        group: "Модель",
      },
      {
        label: "Дизайн обоснован через вопрос, а не удобство",
        ok: filled(project.designRationale),
        step: "design" as StepId,
        group: "Дизайн",
      },
      {
        label: "Время и условия сбора данных заданы",
        ok: Boolean(project.time && project.setting),
        step: "design" as StepId,
        group: "Дизайн",
      },
      {
        label: "Для воздействия определены манипуляция и распределение",
        ok:
          !["experimental", "quasi"].includes(project.design) ||
          (filled(project.manipulation) && filled(project.assignmentPlan)),
        step: "design" as StepId,
        group: "Эксперимент",
      },
      {
        label: "Угрозы валидности разобраны и контролируются",
        ok:
          !["experimental", "quasi"].includes(project.design) ||
          (project.experimentControls.length >= 4 && filled(project.artifactPlan)),
        step: "design" as StepId,
        group: "Эксперимент",
      },
      {
        label: "Границы генеральной совокупности заданы",
        ok: filled(project.population),
        step: "sample" as StepId,
        group: "Выборка",
      },
      {
        label: "Критерии включения и исключения описаны",
        ok: filled(project.inclusion) && filled(project.exclusion),
        step: "sample" as StepId,
        group: "Выборка",
      },
      {
        label: "Объём, способ набора и запас на отсев заданы",
        ok: project.sampleSize >= 12 && filled(project.recruitment) && project.attrition >= 0,
        step: "sample" as StepId,
        group: "Выборка",
      },
      {
        label: "Темп набора и доля непригодных данных учтены",
        ok:
          project.recruitmentPerWeek > 0 &&
          project.expectedInvalidRate >= 0 &&
          project.expectedInvalidRate <= 50,
        step: "sample" as StepId,
        group: "Выборка",
      },
      {
        label: "Методы соответствуют операционализациям",
        ok: project.methods.length > 0 && project.variables.some((v) => filled(v.instrument)),
        step: "methods" as StepId,
        group: "Измерение",
      },
      {
        label: "Нагрузка участника остаётся приемлемой",
        ok: methodMinutes > 0 && methodMinutes <= 35,
        step: "methods" as StepId,
        group: "Измерение",
      },
      {
        label: "Процедура описана по шагам",
        ok: filled(project.procedure),
        step: "protocol" as StepId,
        group: "Протокол",
      },
      {
        label: "Есть пилот и правило завершения сбора",
        ok: filled(project.pilotPlan) && filled(project.stoppingRule),
        step: "protocol" as StepId,
        group: "Протокол",
      },
      {
        label: "Ключевые решения готовы к пререгистрации",
        ok: project.preregistrationChecks.length >= 6,
        step: "protocol" as StepId,
        group: "Протокол",
      },
      {
        label: "Первичный исход и основной анализ зафиксированы",
        ok: filled(project.primaryOutcome) && Boolean(project.analysis),
        step: "analysis" as StepId,
        group: "Анализ",
      },
      {
        label: "Эффект, предпосылки и множественность запланированы",
        ok: filled(project.effectMeasure) && filled(project.assumptionPlan) && filled(project.correctionPlan),
        step: "analysis" as StepId,
        group: "Анализ",
      },
      {
        label: "Зависимость наблюдений и диагностика модели учтены",
        ok:
          Boolean(project.comparisonStructure) &&
          filled(project.normalityAssessment) &&
          filled(project.varianceAssessment),
        step: "analysis" as StepId,
        group: "Анализ",
      },
      {
        label: "Обработка пропусков описана заранее",
        ok: filled(project.missingData),
        step: "analysis" as StepId,
        group: "Анализ",
      },
      {
        label: "Этический минимум закрыт",
        ok: project.ethicsChecks.length >= 6 && filled(project.risk),
        step: "ethics" as StepId,
        group: "Этика",
      },
      {
        label: "Минимизация, доступ и срок хранения описаны",
        ok: filled(project.dataTypes) && filled(project.accessRoles) && filled(project.retentionPeriod),
        step: "ethics" as StepId,
        group: "Данные",
      },
      {
        label: "Удаление и реакция на инцидент спланированы",
        ok: filled(project.deletionPlan) && filled(project.incidentPlan),
        step: "ethics" as StepId,
        group: "Данные",
      },
      {
        label: "Участнику подготовлен текст согласия",
        ok: filled(project.consent),
        step: "ethics" as StepId,
        group: "Этика",
      },
      {
        label: "Выбран стандарт отчётности",
        ok: Boolean(project.reportingStandard),
        step: "report" as StepId,
        group: "Отчёт",
      },
      {
        label: "Ограничения и распространение результатов описаны",
        ok: filled(project.limitations) && filled(project.dissemination),
        step: "report" as StepId,
        group: "Отчёт",
      },
    ],
    [project, methodMinutes, topicAnalysis, evidenceSummary],
  );

  const qualitySignals = useMemo(() => {
    const signals: { level: "critical" | "warning" | "good"; title: string; text: string; step: StepId }[] =
      [];
    const causalWords = /(влия(ет|ние)|приводит|вызывает|определяет|эффект)/i;
    if (
      project.design !== "experimental" &&
      causalWords.test(`${project.topic} ${project.question} ${project.aim}`)
    )
      signals.push({
        level: "critical",
        title: "Причинный язык без эксперимента",
        text: "Для наблюдательного дизайна замените «влияние» на «связь», «различия» или явно ограничьте причинный вывод.",
        step: "logic",
      });
    if (project.object.trim() && project.object.trim().toLowerCase() === project.subject.trim().toLowerCase())
      signals.push({
        level: "critical",
        title: "Объект совпадает с предметом",
        text: "Объект должен быть шире; предмет — конкретная сторона, связь или механизм внутри него.",
        step: "logic",
      });
    if (project.requirementProfile === "msu-branch" && topicAnalysis.score < 80)
      signals.push({
        level: "warning",
        title: "Тема требует локальной сверки",
        text: "Учебный профиль проверяет краткость и локальный стиль. Откройте разбор темы: рекомендации показаны отдельно от общенаучных критериев.",
        step: "logic",
      });
    if (
      /(студент|респондент|испытуем|участник|подростк|взросл)/i.test(project.object) &&
      !/(псих|процесс|феномен|отношен|регуляц|деятельност|состояни)/i.test(project.object)
    )
      signals.push({
        level: "critical",
        title: "Объект похож на выборку",
        text: "По требованиям кафедры объект — психологический феномен, процесс или образование. Люди и группы описываются в выборке.",
        step: "logic",
      });
    if (
      project.tasks.filter(filled).length > 0 &&
      (project.tasks.filter(filled).length < 5 || project.tasks.filter(filled).length > 6)
    )
      signals.push({
        level: "warning",
        title: "Проверьте число и уровень задач",
        text: "Локальный ориентир — 5–6 конкретных теоретических, методологических и эмпирических задач; при большем числе объедините однотипные.",
        step: "logic",
      });
    if (methodMinutes > 60)
      signals.push({
        level: "critical",
        title: "Критическая нагрузка участника",
        text: `Около ${methodMinutes} минут без инструкций и пауз. Такой протокол резко повышает усталость, отсев и механические ответы.`,
        step: "methods",
      });
    else if (project.methods.length > 5 || methodMinutes > 35)
      signals.push({
        level: "warning",
        title: "Перегруженная батарея",
        text: `Сейчас около ${methodMinutes} минут без инструкций. Усталость увеличит пропуски и случайные ответы.`,
        step: "methods",
      });
    if (
      project.sampleSize <
        Math.round(suggestedSample(project.sampleEffect, project.samplePower, project.design) * 0.8) &&
      project.pathway === "quantitative"
    )
      signals.push({
        level: "warning",
        title: "Выборка ниже ориентира",
        text: "Проведите точный расчёт мощности под основной тест или честно ограничьте амбицию вывода.",
        step: "sample",
      });
    if (recruitmentRisk.level === "critical")
      signals.push({
        level: "critical",
        title: "Полевой сценарий не выдерживает стресс-тест",
        text: `При ухудшении набора потребуется около ${recruitmentRisk.stress.weeks} недель и ${recruitmentRisk.stress.invited} приглашений. Пересоберите канал набора, резерв или масштаб вывода.`,
        step: "sample",
      });
    else if (recruitmentRisk.level === "warning")
      signals.push({
        level: "warning",
        title: "Набор чувствителен к потерям",
        text: `Базовый план — ${recruitmentRisk.base.weeks} нед., стресс-сценарий — ${recruitmentRisk.stress.weeks} нед. Заранее зафиксируйте резервный канал.`,
        step: "sample",
      });
    if (project.evidenceItems.length >= 3 && !evidenceSummary.hasCounterEvidence)
      signals.push({
        level: "warning",
        title: "Матрица литературы слишком единодушна",
        text: "Все источники выглядят подтверждающими. Найдите конкурирующие результаты, альтернативную операционализацию или границы эффекта.",
        step: "evidence",
      });
    if (
      project.analysis === "regression" &&
      project.variables.filter((v) => v.role === "predictor").length >
        Math.max(1, Math.floor(project.sampleSize / 15))
    )
      signals.push({
        level: "critical",
        title: "Слишком много предикторов",
        text: "Модель рискует переобучиться. Сократите предикторы по теории или увеличьте выборку.",
        step: "analysis",
      });
    if (project.analysis === "mediation" && project.time === "cross-sectional")
      signals.push({
        level: "warning",
        title: "Медиация в одном срезе",
        text: "Поперечные данные не устанавливают временной механизм. Формулируйте результат как косвенную статистическую связь.",
        step: "analysis",
      });
    if (project.time === "longitudinal" && project.attrition < 20)
      signals.push({
        level: "warning",
        title: "Недооценён отсев в лонгитюде",
        text: "Повторные волны почти всегда теряют часть участников. Заложите резерв и заранее опишите анализ причин выбывания.",
        step: "sample",
      });
    if (
      project.methods.length > 0 &&
      project.variables.some((variable) => filled(variable.name) && !filled(variable.instrument))
    )
      signals.push({
        level: "critical",
        title: "Метод не привязан к переменной",
        text: "Выбранная батарея сама по себе не завершает операционализацию. Для каждого конструкта укажите конкретный показатель и инструмент.",
        step: "variables",
      });
    if (project.hypotheses.filter((h) => filled(h.text)).length > 5 && !filled(project.correctionPlan))
      signals.push({
        level: "warning",
        title: "Много гипотез без семейства тестов",
        text: "Выделите первичную гипотезу и определите коррекцию или иерархию проверок.",
        step: "analysis",
      });
    if (project.pathway === "qualitative" && project.hypotheses.some((h) => filled(h.text)))
      signals.push({
        level: "warning",
        title: "Гипотеза может сужать качественный поиск",
        text: "Для исследовательского качественного дизайна чаще полезны открытые вопросы и рефлексивная позиция.",
        step: "logic",
      });
    if (["experimental", "quasi"].includes(project.design) && project.experimentControls.length < 4)
      signals.push({
        level: "critical",
        title: "Эксперимент без карты артефактов",
        text: "Отметьте реальные угрозы валидности и для каждой запишите контроль. Само наличие воздействия ещё не создаёт причинный вывод.",
        step: "design",
      });
    if (project.design === "experimental" && !/случайн|рандом/i.test(project.assignmentPlan))
      signals.push({
        level: "warning",
        title: "Неясное распределение по условиям",
        text: "Опишите генерацию последовательности, сокрытие распределения и единицу рандомизации — либо честно обозначьте квазиэксперимент.",
        step: "design",
      });
    if (
      project.design === "experimental" &&
      experimentReadiness({
        manipulation: project.manipulation,
        controlCondition: project.controlCondition,
        assignmentPlan: project.assignmentPlan,
        counterbalancing: project.counterbalancing,
        manipulationCheck: project.manipulationCheck,
        fidelityPlan: project.fidelityPlan,
        qualityRules: project.qualityRules,
        experimentControls: project.experimentControls,
      }).score < 50
    )
      signals.push({
        level: "critical",
        title: "Причинный вывод пока не защищён",
        text: "Менее половины критических элементов эксперимента зафиксировано. Сначала закройте манипуляцию, контроль, распределение и контроль реализации.",
        step: "design",
      });
    if (project.dataSensitivity === "restricted" && project.setting === "online")
      signals.push({
        level: "critical",
        title: "Чувствительные данные и обычный онлайн-сбор",
        text: "Остановитесь на уровне плана: нужна согласованная инфраструктура, формальная модель доступа и проверенная процедура инцидента.",
        step: "ethics",
      });
    if (identifierRisk)
      signals.push({
        level: "critical",
        title: "Похожее на список контактов содержимое",
        text: "В проекте найдено несколько e-mail или телефонных номеров. Удалите данные участников: конструктор предназначен только для плана и методических решений.",
        step: "ethics",
      });
    if (["paired", "repeated"].includes(project.analysis) && project.comparisonStructure === "independent")
      signals.push({
        level: "critical",
        title: "Анализ не соответствует зависимости",
        text: "Парные и повторные наблюдения нельзя анализировать как независимые. Согласуйте единицу анализа, структуру данных и модель.",
        step: "analysis",
      });
    if (!signals.length && audit.filter((item) => item.ok).length / audit.length >= 0.7)
      signals.push({
        level: "good",
        title: "Критических противоречий не найдено",
        text: "Теперь нужен содержательный разбор руководителя: автоматический аудит проверяет структуру, но не научную истинность.",
        step: "audit",
      });
    return signals;
  }, [project, methodMinutes, audit, topicAnalysis, recruitmentRisk, evidenceSummary, identifierRisk]);

  const done = audit.filter((item) => item.ok).length;
  const readiness = Math.round((done / audit.length) * 100);

  const estimated = suggestedSample(project.sampleEffect, project.samplePower, project.design);

  const phaseHealth = workflowPhases.map((phase) => {
    const points = audit.filter((item) => phase.ids.includes(item.step));
    const complete = points.filter((item) => item.ok).length;
    return {
      ...phase,
      score: points.length ? Math.round((complete / points.length) * 100) : 0,
      complete,
      total: points.length,
    };
  });
  const nextActions = audit
    .filter((item) => !item.ok)
    .filter((item, index, list) => list.findIndex((candidate) => candidate.step === item.step) === index)
    .slice(0, 3);
  const feasibilityChecks = [
    project.pathway === "qualitative"
      ? project.sampleSize >= 6
      : project.sampleSize >= Math.max(12, Math.round(estimated * 0.8)),
    methodMinutes > 0 && methodMinutes <= 35,
    filled(project.recruitment),
    filled(project.procedure),
    filled(project.pilotPlan),
    project.time !== "longitudinal" || project.attrition >= 20,
    recruitmentRisk.base.weeks <= 52 && project.expectedInvalidRate <= 40,
  ];
  const feasibility = Math.round((feasibilityChecks.filter(Boolean).length / feasibilityChecks.length) * 100);
  const traceNodes = [
    {
      id: "question",
      label: "Вопрос",
      detail: "Один вопрос, на который отвечают данные",
      ok: filled(project.question),
      step: "logic" as StepId,
    },
    {
      id: "theory",
      label: "Механизм",
      detail: "Теория объясняет ожидаемую связь",
      ok: filled(project.theory) && filled(project.problem),
      step: "evidence" as StepId,
    },
    {
      id: "evidence",
      label: "Основания",
      detail: "Есть выводы, ограничения и контраргументы",
      ok: evidenceSummary.complete >= 3,
      step: "evidence" as StepId,
    },
    {
      id: "measure",
      label: "Измерение",
      detail: "Конструкты доведены до показателей",
      ok:
        project.variables
          .filter((item) => filled(item.name))
          .every((item) => filled(item.indicator) && filled(item.instrument)) && project.methods.length > 0,
      step: "variables" as StepId,
    },
    {
      id: "design",
      label: "Проверка",
      detail: "Дизайн отделяет гипотезу от альтернатив",
      ok: filled(project.designRationale) && filled(project.procedure),
      step: "design" as StepId,
    },
    {
      id: "analysis",
      label: "Вывод",
      detail: "Исход, анализ и границы заданы заранее",
      ok: filled(project.primaryOutcome) && Boolean(project.analysis) && filled(project.limitations),
      step: "analysis" as StepId,
    },
  ];
  return {
    methodMinutes,
    audit,
    qualitySignals,
    done,
    readiness,
    estimated,
    phaseHealth,
    nextActions,
    feasibility,
    traceNodes,
  };
}
export type Review = ReturnType<typeof useReview>;
