import {useEffect,useRef} from "react";
import type {StepId} from "../project";
import type {AuditStep} from "../steps/audit";
import {seal} from "../lib/constructor-lottie";

const groups: [string,StepId[]][] = [
  ["Тема и вопрос",["logic","evidence"]],
  ["Гипотезы и модель",["variables","design"]],
  ["Выборка и мощность",["sample"]],
  ["Инструменты и шкалы",["methods","protocol"]],
  ["План анализа",["analysis","report"]],
  ["Этика и приватность",["ethics"]],
];

export function AuditTrace({audit,signals,readiness,go}:Pick<Parameters<typeof AuditStep>[0],"audit"|"signals"|"readiness"|"go">){
  const score=useRef<HTMLSpanElement>(null);
  const mark=useRef<HTMLDivElement>(null);
  const ready=readiness>=70;
  useEffect(()=>{
    const node=score.current;
    if(!node || matchMedia("(prefers-reduced-motion: reduce)").matches)return;
    let stopped=false, frame=0;
    void import("ola").then(({default:Ola})=>{
      if(stopped)return;
      const value=Ola({score:0});
      value.set({score:readiness},650);
      const start=performance.now();
      function draw(){
        const done=performance.now()-start>=680;
        node!.textContent=String(done?readiness:Math.round(value.score));
        if(!done)frame=requestAnimationFrame(draw);
      }
      draw();
    }).catch(()=>{node.textContent=String(readiness)});
    return ()=>{stopped=true;cancelAnimationFrame(frame)};
  },[readiness]);
  useEffect(()=>{
    const container=mark.current;
    if(!ready||!container)return;
    let stopped=false, destroy:(()=>void)|undefined;
    void import("lottie-web/build/player/lottie_light.js").then(({default:lottie})=>{
      if(stopped)return;
      const animation=lottie.loadAnimation({container,renderer:"svg",loop:false,autoplay:false,animationData:structuredClone(seal)});
      destroy=()=>animation.destroy();
      if(matchMedia("(prefers-reduced-motion: reduce)").matches)animation.goToAndStop(25,true);
      else animation.play();
    }).catch(()=>{container.hidden=true});
    return ()=>{stopped=true;destroy?.()};
  },[ready]);
  return <section className="form-card sector-trace">
    <h3>Трасса аудита готовности</h3>
    <div className="trace-score" aria-live="polite">
      <strong aria-label={readiness+"%"}><span aria-hidden="true" ref={score}>{readiness}</span>%</strong>
      {ready&&<><div ref={mark} aria-hidden="true" style={{width:56,height:56}}/>Готово к защите по доле заполненных пунктов</>}
    </div>
    {groups.map(([title,ids])=>{
      const checks=audit.filter(a=>/гипотез/i.test(a.label)&&a.step==="logic"
        ? ids.includes("variables") : ids.includes(a.step));
      const missing=checks.filter(a=>!a.ok);
      const issues=signals.filter(s=>s.level!=="good" && (s.step==="logic" && /гипотез/i.test(s.title) ? ids.includes("variables") : ids.includes(s.step)));
      const issue=issues.find(s=>s.level==="critical")??issues[0];
      const state=issue?.level==="critical"||missing.length===checks.length?"block":issue||missing.length?"warn":"pass";
      const step=issue?.step??missing[0]?.step??ids[0];
      return <div className="sector-trace-node" key={title} data-state={state}>
        <span className="sector-trace-dot" aria-hidden="true">{{pass:"✓",warn:"!",block:"×"}[state]}</span>
        <div><b>{title}</b>
          <p>{{pass:"Проверка пройдена",warn:"Требует уточнения",block:"Нужна доработка"}[state]} · {checks.length-missing.length} из {checks.length}</p>
          <p>{issue?.text??missing[0]?.label??"Все контрольные точки раздела заполнены."}</p>
        </div>
        <button className="button button--ghost" aria-label={(state==="pass"?"Открыть":"Исправить")+": "+title} onClick={()=>go(step)}>{state==="pass"?"Открыть":"Исправить"}</button>
      </div>
    })}
  </section>
}
