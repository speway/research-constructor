import { Check, Copy, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { dataSafetyLevels } from "../research-data";
import { LEGACY_STORAGE_KEY, STORAGE_KEY } from "../storage";
import { filled, StepProps } from "../project";
import { ethicsItems } from "../workflow";
import { Field, SectionHead, Tip } from "../ui";
import { ConsentBuilder } from "../panels/consent-builder";

export function EthicsStep({ project, update, copyConsent }: StepProps & { copyConsent: () => void }) {
  const toggle = (item: string) =>
    update(
      "ethicsChecks",
      project.ethicsChecks.includes(item)
        ? project.ethicsChecks.filter((v) => v !== item)
        : [...project.ethicsChecks, item],
    );
  const safetyChecks = [
    filled(project.dataTypes),
    filled(project.accessRoles),
    filled(project.retentionPeriod),
    filled(project.deletionPlan),
    filled(project.incidentPlan),
    project.dataSensitivity !== "restricted",
  ];
  const safetyScore = Math.round((safetyChecks.filter(Boolean).length / safetyChecks.length) * 100);
  const generate = () =>
    update(
      "consent",
      `Вас приглашают принять участие в исследовании «${project.title}». Цель исследования: ${project.aim || "[укажите цель]"}. Участие добровольное и займёт около ${Math.max(
        5,
        project.methods.reduce((s, m) => s + m.minutes, 0),
      )} минут. ${project.risk || "[опишите возможные неудобства и способы их минимизации]"} ${project.withdrawal} ${project.storage} Перед началом вы сможете задать вопросы исследователю. Нажимая «Согласен(на)», вы подтверждаете, что прочитали информацию, достигли необходимого возраста и добровольно соглашаетесь участвовать.`,
    );
  return (
    <section className="content-section step-page">
      <SectionHead
        title="Этика и управление данными"
        text="Определите риски, информированное согласие, минимальный состав данных, доступ, срок хранения, удаление и порядок действий при инциденте."
      />
      <div className="data-ban">
        <ShieldCheck />
        <div>
          <b>В конструктор запрещено вводить данные участников</b>
          <p>
            Здесь должны быть только план, формулировки и методические решения. Не вставляйте ФИО, контакты,
            ответы, идентификаторы, медицинские сведения или выгрузки исследования.
          </p>
        </div>
        <strong>
          {safetyScore}%<small>контур безопасности</small>
        </strong>
      </div>
      <div className="subsection-head">
        <div>
          <span className="eyebrow">Классификация</span>
          <h3>Сначала определите чувствительность данных</h3>
        </div>
      </div>
      <div className="safety-levels">
        {dataSafetyLevels.map((level) => (
          <button
            key={level.id}
            aria-pressed={project.dataSensitivity === level.id}
            className={
              project.dataSensitivity === level.id ? "safety-level safety-level--active" : "safety-level"
            }
            onClick={() => update("dataSensitivity", level.id)}
          >
            <span>{level.title}</span>
            <strong>{level.examples}</strong>
            <p>{level.controls}</p>
          </button>
        ))}
      </div>
      {project.dataSensitivity === "restricted" && (
        <div className="restricted-warning">
          <LockKeyhole />
          <p>
            <b>Остановитесь на уровне планирования.</b> Особо чувствительные данные нельзя переносить в этот
            конструктор или обычную таблицу. Используйте только согласованную с организацией инфраструктуру,
            роли доступа, шифрование и процедуру реагирования.
          </p>
        </div>
      )}
      <div className="ethics-layout">
        <div className="checklist">
          <div className="subsection-head">
            <div>
              <span className="eyebrow">Минимум до запуска</span>
              <h3>
                {project.ethicsChecks.length} / {ethicsItems.length} пунктов
              </h3>
            </div>
          </div>
          {ethicsItems.map((item) => (
            <label className="check-item" key={item}>
              <input
                type="checkbox"
                checked={project.ethicsChecks.includes(item)}
                onChange={() => toggle(item)}
              />
              <span className="fake-check">
                <Check size={14} />
              </span>
              <span>{item}</span>
            </label>
          ))}
        </div>
        <div className="form-card form-grid">
          <Field label="Риски и дискомфорт" wide>
            <textarea
              rows={4}
              placeholder="Эмоциональный дискомфорт, усталость, чувствительные вопросы; как снижаете риск?"
              value={project.risk}
              onChange={(e) => update("risk", e.target.value)}
            />
          </Field>
          <Field label="Минимальный состав данных" wide>
            <textarea
              rows={4}
              value={project.dataTypes}
              onChange={(e) => update("dataTypes", e.target.value)}
            />
          </Field>
          <Field label="Хранение и защита" wide>
            <textarea rows={4} value={project.storage} onChange={(e) => update("storage", e.target.value)} />
          </Field>
          <Field label="Кто имеет доступ" wide>
            <textarea
              rows={3}
              value={project.accessRoles}
              onChange={(e) => update("accessRoles", e.target.value)}
            />
          </Field>
          <Field label="Срок хранения" wide>
            <textarea
              rows={3}
              value={project.retentionPeriod}
              onChange={(e) => update("retentionPeriod", e.target.value)}
            />
          </Field>
          <Field label="Отказ участника и удаление его данных" wide>
            <textarea
              rows={3}
              value={project.withdrawal}
              onChange={(e) => update("withdrawal", e.target.value)}
            />
          </Field>
          <Field label="Проверяемое уничтожение" wide>
            <textarea
              rows={4}
              value={project.deletionPlan}
              onChange={(e) => update("deletionPlan", e.target.value)}
            />
          </Field>
          <Field label="План реакции на инцидент" wide>
            <textarea
              rows={4}
              value={project.incidentPlan}
              onChange={(e) => update("incidentPlan", e.target.value)}
            />
          </Field>
        </div>
      </div>
      <div className="storage-inventory">
        <div>
          <span>Обычный режим</span>
          <b>Один локальный JSON-проект</b>
          <p>
            Автосохранение работает только в хранилище этого браузера. Аккаунта и облачной базы проекта нет.
          </p>
        </div>
        <div>
          <span>Приватная сессия</span>
          <b>Только память открытой вкладки</b>
          <p>
            При включении локальная копия удаляется и новые изменения не сохраняются после закрытия вкладки.
          </p>
        </div>
        <div>
          <span>Проверяемое удаление</span>
          <b>Два ключа — точечная очистка</b>
          <p>
            Кнопка удаляет <code>{STORAGE_KEY}</code> и прежний <code>{LEGACY_STORAGE_KEY}</code>, затем
            проверяет отсутствие. Скачанные файлы удаляются отдельно.
          </p>
        </div>
      </div>
      <div className="threat-model">
        <article>
          <span>Устройство</span>
          <strong>Чужой доступ к браузеру</strong>
          <p>Используйте отдельный профиль ОС, блокировку экрана и приватную сессию на общем компьютере.</p>
        </article>
        <article>
          <span>Экспорт</span>
          <strong>Случайная пересылка файла</strong>
          <p>
            Для обмена скачивайте безопасную JSON-копию без руководителя, контактов набора и текста согласия.
          </p>
        </article>
        <article>
          <span>Синхронизация</span>
          <strong>Копии в загрузках и облаке</strong>
          <p>
            Проверьте папку загрузок, корзину, резервные копии и автоматическую синхронизацию после окончания
            проекта.
          </p>
        </article>
        <article>
          <span>Инцидент</span>
          <strong>Потеря контроля</strong>
          <p>Остановите доступ, зафиксируйте факт, уведомите ответственных и оцените риск для участников.</p>
        </article>
      </div>
      <ConsentBuilder project={project} onApply={(text) => update("consent", text)} />
      <div className="consent-builder">
        <div className="subsection-head">
          <div>
            <span className="eyebrow">Черновик документа</span>
            <h3>Информированное согласие</h3>
          </div>
          <div className="button-row">
            <button className="button button--soft" onClick={generate}>
              <Sparkles size={16} /> Собрать из проекта
            </button>
            <button className="button button--ghost" disabled={!project.consent} onClick={copyConsent}>
              <Copy size={16} /> Копировать
            </button>
          </div>
        </div>
        <textarea
          aria-label="Информированное согласие"
          rows={10}
          placeholder="Соберите черновик кнопкой или напишите свой текст…"
          value={project.consent}
          onChange={(e) => update("consent", e.target.value)}
        />
      </div>
      <Tip>
        Для несовершеннолетних, клинических групп, обмана в процедуре или чувствительных тем нужен отдельный
        разбор рисков и требований вашей организации.
      </Tip>
    </section>
  );
}
