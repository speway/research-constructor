import type { ShellProps } from "./navigation";
import { workflowPhases } from "./workflow";

const labs = [
  ["Научный сектор","psy-msutf.vercel.app/ru"],
  ["Тренажёр кейсов","psy-case-trainer.vercel.app"],
  ["StatLab","psy-stat-lab.vercel.app"],
  ["Экзаменариум ГОСы","gosy-vak-trainer.vercel.app"],
  ["Конструктор исследования","research-constructor.vercel.app"],
];

export function SectorFooter({go,open}: Pick<ShellProps,"go"|"open">) {
  return <footer className="sector-footer">
    <span className="sector-footer-mark" aria-hidden="true">Ψ</span>
    <div className="sector-footer-shell">
      <div className="sector-footer-top">
        <h2>Конструктор исследования</h2>
        <span className="sector-footer-edition">TF MSU / 2026</span>
      </div>
      <div className="sector-footer-grid">
        <div><h3>Этапы проекта</h3>
          {workflowPhases.map(p=><button key={p.title} onClick={()=>go(p.ids[0])}>{p.title}</button>)}
        </div>
        <div><h3>Инструменты</h3>
          <button onClick={()=>open("lab")}>Радар проекта</button>
          <button onClick={()=>open("knowledge")}>Справочник</button>
          <button onClick={()=>go("audit")}>Аудит готовности</button>
          <button onClick={()=>open("commands")}>Быстрый переход</button>
        </div>
        <div><h3>Учебные лаборатории</h3>
          {labs.map(([name,url])=><a key={url} href={"https://"+url} target="_blank" rel="noreferrer">{name}</a>)}
        </div>
        <div><h3>Контакты ТФ МГУ</h3>
          <a href="https://msu.uz/" target="_blank" rel="noreferrer">Сайт филиала</a>
          <a href="https://t.me/psy_msutf" target="_blank" rel="noreferrer">@psy_msutf</a>
        </div>
      </div>
      <div className="sector-footer-bottom">
        <a href="https://t.me/speway" target="_blank" rel="noreferrer">spw · @speway</a>
        <strong>Не используйте формулировки и решения без проверки и одобрения научного руководителя.</strong>
      </div>
    </div>
  </footer>
}
