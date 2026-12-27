import { ArrowRight, Check, ChevronRight, Plus, Trash2 } from "lucide-react";
import { analyzeTopic } from "../research-logic";
import { Hypothesis, uid, StepProps } from "../project";
import { Field, SectionHead, Tip } from "../ui";
import { TitleArchitect } from "../panels/title-architect";

export function LogicStep({ project, update }: StepProps) {
  const setHypothesis = (id: string, patch: Partial<Hypothesis>) =>
    update(
      "hypotheses",
      project.hypotheses.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  const setTask = (index: number, value: string) =>
    update(
      "tasks",
      project.tasks.map((item, i) => (i === index ? value : item)),
    );
  const topic = analyzeTopic(project.topic, project.requirementProfile, project.design);
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Логика исследования"
        text="Определите проблему, предмет и цель. Сформулируйте вопрос и проверяемую гипотезу, затем выберите метод проверки."
      />
      <div className="logic-map" aria-label="Логика исследования">
        <span>Теория</span>
        <ChevronRight />
        <span>Проблема</span>
        <ChevronRight />
        <span>Вопрос</span>
        <ChevronRight />
        <span>Механизм</span>
        <ChevronRight />
        <span>Проверка</span>
      </div>
      <TitleArchitect project={project} update={update} />
      <div className="form-card topic-field">
        <Field label="Тема" hint="Кто/что + какой феномен + в каком контексте" wide>
          <textarea
            rows={2}
            placeholder="Например: связь стратегий регуляции эмоций с академическим стрессом у студентов первого курса"
            value={project.topic}
            onChange={(e) => update("topic", e.target.value)}
          />
        </Field>
        <div className="topic-lab">
          <div className="topic-score">
            <strong>{topic.score}%</strong>
            <span>ясность темы</span>
            <small>
              {project.requirementProfile === "msu-branch"
                ? "учебный профиль ТФ МГУ"
                : project.requirementProfile === "article"
                  ? "профиль статьи"
                  : "универсальный профиль"}
            </small>
          </div>
          <div className="topic-signals">
            {topic.signals.map((signal) => (
              <div className={signal.ok ? "topic-signal topic-signal--ok" : "topic-signal"} key={signal.id}>
                <span>{signal.ok ? <Check size={14} /> : "!"}</span>
                <div>
                  <b>{signal.label}</b>
                  {!signal.ok && <small>{signal.advice}</small>}
                </div>
              </div>
            ))}
          </div>
          <div className="topic-metric">
            <b>{topic.wordCount || "—"}</b>
            <span>слов</span>
            <small>Краткость — ориентир, а не замена содержанию.</small>
          </div>
        </div>
      </div>
      <div className="form-card form-grid">
        <Field label="Проблема" hint="Не «тема мало изучена», а конкретный пробел или противоречие" wide>
          <textarea
            rows={3}
            placeholder="Что уже известно — и чего не хватает для ответа?"
            value={project.problem}
            onChange={(e) => update("problem", e.target.value)}
          />
        </Field>
        <Field
          label="Актуальность"
          hint="Почему этот пробел важен для психологической теории, практики или человека"
          wide
        >
          <textarea
            rows={3}
            placeholder="Что изменит получение ответа — и для кого?"
            value={project.relevance}
            onChange={(e) => update("relevance", e.target.value)}
          />
        </Field>
        <Field label="Объект" hint="Более широкая область психической реальности">
          <textarea rows={2} value={project.object} onChange={(e) => update("object", e.target.value)} />
        </Field>
        <Field label="Предмет" hint="Конкретная связь, свойство или процесс в объекте">
          <textarea rows={2} value={project.subject} onChange={(e) => update("subject", e.target.value)} />
        </Field>
        <Field
          label="Исследовательский вопрос"
          hint="Один вопрос, на который действительно ответят данные"
          wide
        >
          <textarea
            rows={2}
            placeholder="Как связаны X и Y у Z?"
            value={project.question}
            onChange={(e) => update("question", e.target.value)}
          />
        </Field>
        <Field label="Цель" hint="Начните с действия: выявить, проверить, описать, сравнить" wide>
          <textarea rows={2} value={project.aim} onChange={(e) => update("aim", e.target.value)} />
        </Field>
      </div>
      <div className="live-blueprint">
        <div className="subsection-head">
          <div>
            <span className="eyebrow">Результат меняется сразу</span>
            <h3>Живая карта замысла</h3>
          </div>
        </div>
        <div className="blueprint-flow">
          <article>
            <span>01</span>
            <small>Проблема</small>
            <strong>{project.problem || "Что в знании не объяснено?"}</strong>
          </article>
          <ArrowRight />
          <article>
            <span>02</span>
            <small>Вопрос</small>
            <strong>{project.question || "На какой вопрос ответят данные?"}</strong>
          </article>
          <ArrowRight />
          <article>
            <span>03</span>
            <small>Механизм</small>
            <strong>{project.theory || "Как теория связывает условия и результат?"}</strong>
          </article>
          <ArrowRight />
          <article>
            <span>04</span>
            <small>Проверка</small>
            <strong>{project.designRationale || "Какой дизайн отличит объяснение от альтернатив?"}</strong>
          </article>
        </div>
        <p className="claim-preview">
          <b>Допустимый язык вывода:</b>{" "}
          {project.design === "experimental"
            ? "оценка причинного эффекта возможна только при выполненной манипуляции, распределении и контроле"
            : project.design === "qualitative"
              ? "описание опыта, смыслов и процессов с явными границами переноса"
              : "связь, различия или прогноз — без автоматического причинного вывода"}
          .
        </p>
      </div>
      <div className="subsection-head">
        <div>
          <span className="eyebrow">Путь к цели</span>
          <h3>Исследовательские задачи</h3>
        </div>
        <button className="button button--soft" onClick={() => update("tasks", [...project.tasks, ""])}>
          <Plus size={16} /> Добавить
        </button>
      </div>
      <div className="task-list">
        {project.tasks.map((task, index) => (
          <div key={index}>
            <b>{index + 1}</b>
            <textarea
              rows={2}
              aria-label={`Задача ${index + 1}`}
              value={task}
              onChange={(e) => setTask(index, e.target.value)}
            />
            <button
              className="icon-button"
              aria-label="Удалить задачу"
              disabled={project.tasks.length <= 1}
              onClick={() =>
                update(
                  "tasks",
                  project.tasks.filter((_, i) => i !== index),
                )
              }
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>
      <div className="subsection-head">
        <div>
          <span className="eyebrow">Проверяемые ожидания</span>
          <h3>Гипотезы</h3>
        </div>
        <button
          className="button button--soft"
          onClick={() =>
            update("hypotheses", [...project.hypotheses, { id: uid(), text: "", type: "directional" }])
          }
        >
          <Plus size={16} /> Добавить
        </button>
      </div>
      <div className="hypothesis-list">
        {project.hypotheses.map((hypothesis, index) => (
          <div className="hypothesis" key={hypothesis.id}>
            <span className="hypothesis__index">H{index + 1}</span>
            <textarea
              rows={2}
              aria-label={`Гипотеза ${index + 1}`}
              placeholder="Чем выше X, тем ниже Y…"
              value={hypothesis.text}
              onChange={(e) => setHypothesis(hypothesis.id, { text: e.target.value })}
            />
            <select
              aria-label="Тип гипотезы"
              value={hypothesis.type}
              onChange={(e) => setHypothesis(hypothesis.id, { type: e.target.value as Hypothesis["type"] })}
            >
              <option value="directional">Направленная</option>
              <option value="non-directional">Ненаправленная</option>
              <option value="null">Нулевая</option>
            </select>
            <button
              className="icon-button"
              aria-label="Удалить гипотезу"
              disabled={project.hypotheses.length === 1}
              onClick={() =>
                update(
                  "hypotheses",
                  project.hypotheses.filter((h) => h.id !== hypothesis.id),
                )
              }
            >
              <Trash2 size={17} />
            </button>
          </div>
        ))}
      </div>
      <Tip>
        Быстрый тест психолога: что именно в психике или деятельности предполагается объяснить, какой механизм
        это связывает и какое наблюдение способно опровергнуть ожидание?
      </Tip>
    </section>
  );
}
