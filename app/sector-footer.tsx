import { ArrowUpRight } from "lucide-react";
import { CurrentYear } from "./current-year";
import type { ShellProps } from "./navigation";
import { workflowPhases } from "./workflow";

const labs = [
  ["Ψ Научный сектор", "psy-msutf.vercel.app/ru"],
  ["Тренажёр кейсов", "psy-case-trainer.vercel.app"],
  ["СтатЛаб", "psy-stat-lab.vercel.app"],
  ["Экзаменариум ГОСы", "gosy-vak-trainer.vercel.app"],
  ["Конструктор исследования", "research-constructor.vercel.app"],
];

export function SectorFooter({ go, open }: Pick<ShellProps, "go" | "open">) {
  return (
    <footer className="sector-footer">
      <span className="sector-footer-mark" aria-hidden="true">
        ◇
      </span>
      <div className="sector-footer-shell">
        <div className="sector-footer-top">
          <div>
            <h2>Конструктор исследования</h2>
            <p>
              Среда проектирования эмпирических исследований: гипотезы, схема переменных, выборка, протокол и аудит связности.
            </p>
          </div>
          <span className="sector-footer-edition">
            METHOD / <CurrentYear />
          </span>
        </div>
        <div className="sector-footer-grid">
          <div>
            <h3>Этапы проекта</h3>
            {workflowPhases.map((p) => (
              <button key={p.title} onClick={() => go(p.ids[0])}>
                {p.title}
              </button>
            ))}
          </div>
          <div>
            <h3>Инструменты</h3>
            <button onClick={() => open("lab")}>Радар проекта</button>
            <button onClick={() => open("knowledge")}>Справочник</button>
            <button onClick={() => go("audit")}>Аудит готовности</button>
            <button onClick={() => open("commands")}>Быстрый переход</button>
          </div>
          <div>
            <h3>Учебные лаборатории</h3>
            {labs.map(([name, url]) => (
              <a key={url} href={"https://" + url} target="_blank" rel="noreferrer">
                {name}
                <ArrowUpRight aria-hidden="true" />
              </a>
            ))}
          </div>
          <div>
            <h3>Контакты</h3>
            <a href="https://msu.uz/" target="_blank" rel="noreferrer">
              Ташкентский филиал МГУ
              <ArrowUpRight aria-hidden="true" />
            </a>
            <a href="https://t.me/psy_msutf" target="_blank" rel="noreferrer">
              @psy_msutf
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
        </div>
        <div className="sector-footer-bottom">
          <div style={{ display: "flex", alignItems: "center", gap: "18px", flexWrap: "wrap" }}>
            <span>© <CurrentYear /> Конструктор исследования</span>
            <a href="https://t.me/speway" target="_blank" rel="noreferrer">
              spw · @speway
              <ArrowUpRight aria-hidden="true" />
            </a>
          </div>
          <strong>
            Не используйте формулировки и решения без проверки и одобрения научного руководителя.
          </strong>
        </div>
      </div>
    </footer>
  );
}
