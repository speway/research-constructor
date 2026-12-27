import { useMemo, useEffect, useRef, useState } from "react";
import type { VariableItem } from "../project";

const labels = {
  predictor: "IV · Независимая",
  outcome: "DV · Зависимая",
  mediator: "M · Медиатор",
  moderator: "W · Модератор",
  covariate: "C · Контрольная",
};
type Point = { x: number; y: number };
const halfWidth = 92;
const halfHeight = 40;

// Intersect the centre line with the card edge, including after a drag.
function edge(from: Point, to: Point) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const scale = Math.max(Math.abs(dx) / halfWidth, Math.abs(dy) / halfHeight, 1);
  return [from.x + dx / scale, from.y + dy / scale];
}

const modes = {direct:"Прямой эффект",mediator:"Медиация",moderator:"Модерация",covariate:"Контроль"};
type Mode=keyof typeof modes;

export function ModelDiagram({ variables: source, experimental }: { variables: VariableItem[]; experimental: boolean }) {
  const [choice,setMode]=useState<Mode>();
  const mode=choice??(source.find(v=>v.role!=="predictor"&&v.role!=="outcome")?.role as Mode|undefined)??"direct";
  const [selected,select]=useState("");
  const [names,rename]=useState<Record<string,string>>({});
  const [message,announce]=useState("");
  const gif=useRef<(()=>Promise<void>)|null>(null);
  const variables=useMemo(()=>{
    const items=source.filter(v=>v.role==="predictor"||v.role==="outcome"||v.role===mode);
    if(source.length&&mode!=="direct"&&!items.some(v=>v.role===mode)){
      items.push({ ...source[0],id:"preview-"+mode,role:mode,name:"Пример · "+labels[mode].split(" · ")[1] });
    }
    return items.map(v=>({...v,name:names[v.id]?.trim()||v.name}));
  },[source,mode,names]);
  const current=variables.find(v=>v.id===selected)??variables[0];
  const host = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<string, Point>());
  const download = useRef<(() => void) | null>(null);
  const [reset, setReset] = useState(0);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const container = host.current;
    if (!container || !variables.length) return;
    let disposed = false;
    let destroy: (() => void) | undefined;

    async function mount(element: HTMLDivElement) {
      const { default: Konva } = await import("konva");
      if (disposed) return;
      const byRole = (role: VariableItem["role"]) => variables.filter((v) => v.role === role);
      const inputs = byRole("predictor");
      const outputs = byRole("outcome");
      const moderators = byRole("moderator");
      const middle = [...moderators, ...byRole("mediator"), ...byRole("covariate")];
      const rows = Math.max(inputs.length, outputs.length, middle.length + 1, 2);
      const height = rows * 106;
      let currentScale = 1;
      let logicalWidth = 680;
      const stage = new Konva.Stage({ container: element, width: 680, height });
      const layer = new Konva.Layer();
      stage.add(layer);

      const paths:{points:()=>number[];part:number}[]=[];
      function redraw() {
        paths.length=0;
        const avail = Math.max(1,element.getBoundingClientRect().width);
        currentScale = avail < 680 ? avail / 680 : 1;
        logicalWidth = Math.max(680, avail);
        stage.width(avail);
        stage.height(Math.round(height * currentScale));
        stage.scale({ x: currentScale, y: currentScale });
        layer.destroyChildren();
        const styles = getComputedStyle(element);
        const color = (name: string) => styles.getPropertyValue("--" + name).trim();
        const width = logicalWidth;
        layer.add(new Konva.Rect({ width, height, fill: color("paper"), listening: false }));
        const links = new Konva.Group({ listening: false });
        layer.add(links);
        const cards = new Map<VariableItem, InstanceType<typeof Konva.Group>>();
        const routes: (() => void)[] = [];
        const clamp = ({ x, y }: Point) => ({
          x: Math.max(100, Math.min(width - 100, x)),
          y: Math.max(48, Math.min(height - 48, y)),
        });
        const clampAbsolute = ({ x, y }: Point) => ({
          x: Math.max(100 * currentScale, Math.min((width - 100) * currentScale, x)),
          y: Math.max(48 * currentScale, Math.min((height - 48) * currentScale, y)),
        });
        const lane = (moderators.length + 0.5) * 106;
        function column(items: VariableItem[], x: number, center = false) {
          items.forEach((item, index) => {
            const saved = positions.current.get(item.id);
            const y = center
              ? (index + 0.5 + Number(index >= moderators.length)) * 106
              : items.length === 1 ? lane : (index + 0.5) * height / items.length;
            const card = new Konva.Group({
              ...clamp(saved ? { x: saved.x * width, y: saved.y * height } : { x, y }),
              draggable: true,
              dragBoundFunc: clampAbsolute,
            });
            const fontFamily = styles.fontFamily;
            card.add(
              new Konva.Rect({
                x: -halfWidth, y: -halfHeight, width: 184, height: 80,
                fill: color("surface"), stroke: color(item.id===current?.id?"accent":"control"), strokeWidth: item.id===current?.id?2:1, cornerRadius: 12,
              }),
              new Konva.Text({
                x: -80, y: -28, width: 160, text: labels[item.role],
                fontFamily, fontSize: 12, fill: color("accent"),
              }),
              new Konva.Text({
                x: -80, y: -7, width: 160, height: 38, ellipsis: true,
                text: item.name.trim() || "V" + (variables.indexOf(item) + 1),
                fontFamily, fontSize: 14, lineHeight: 1.3, fill: color("ink"),
              }),
            );
            card.on("click tap",()=>select(item.id));
            card.on("dragmove", () => {
              positions.current.set(item.id, { x: card.x() / width, y: card.y() / height });
              routes.forEach((route) => route());
            });
            layer.add(card);
            cards.set(item, card);
          });
        }
        column(inputs, 110);
        column(outputs, width - 110);
        column(middle, width / 2, true);

        function connect(source: VariableItem, target: VariableItem, moderatorTarget?: VariableItem) {
          const auxiliary = source.role === "covariate" || source.role === "moderator";
          const ink = color(auxiliary ? "muted" : "accent");
          const arrow = new Konva.Arrow({
            stroke: ink, fill: ink, strokeWidth: 1.6, pointerLength: 8, pointerWidth: 7,
            pointerAtBeginning: !experimental && !auxiliary, dash: auxiliary ? [5, 4] : [],
          });
          links.add(arrow);
          if(!auxiliary) paths.push({points:()=>arrow.points(), part:source.role==="mediator"?1:0});
          routes.push(() => {
            const a = cards.get(source)!.position();
            const b = cards.get(target)!.position();
            if (moderatorTarget) {
              const c = cards.get(moderatorTarget)!.position();
              const mid = { x: (b.x + c.x) / 2, y: (b.y + c.y) / 2 };
              arrow.points([...edge(a, mid), mid.x, mid.y]);
            } else {
              arrow.points([...edge(a, b), ...edge(b, a)]);
            }
          });
        }
        for (const input of inputs) {
          for (const output of outputs) {
            if(mode!=="mediator") connect(input, output);
            moderators.forEach((item) => connect(item, input, output));
          }
          byRole("mediator").forEach((item) => connect(input, item));
        }
        for (const item of middle) {
          if (item.role !== "moderator") outputs.forEach((output) => connect(item, output));
        }
        routes.forEach((route) => route());
        layer.draw();
      }

      let raf = 0;
      let lastWidth = 0;
      const scheduleRedraw = (force = false) => {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          if (disposed) return;
          const nextW = Math.round(element.getBoundingClientRect().width);
          if (!force && nextW === lastWidth) return;
          lastWidth = nextW;
          redraw();
        });
      };
      const resize = new ResizeObserver(() => scheduleRedraw(false));
      const theme = new MutationObserver(() => scheduleRedraw(true));
      destroy = () => {
        cancelAnimationFrame(raf);
        resize.disconnect();
        theme.disconnect();
        stage.destroy();
      };
      resize.observe(element);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      lastWidth = Math.round(element.getBoundingClientRect().width);
      redraw();
      download.current = () => {
        const link = document.createElement("a");
        link.download = "model.png";
        link.href = stage.toDataURL({ pixelRatio: Math.max(2, Math.ceil(2 / currentScale)) });
        link.click();
      };
      gif.current=async()=>{
        const routes=paths.map(p=>({points:p.points(),part:p.part}));
        if(!routes.length)throw Error("missing path");
        const ratio=Math.min(1.5,1440/logicalWidth,1600/height);
        const base=stage.toCanvas({pixelRatio:ratio/currentScale});
        const canvas=document.createElement("canvas");
        const w=canvas.width=base.width,h=canvas.height=base.height;
        const ctx=canvas.getContext("2d",{willReadFrequently:true})!;
        const ink=getComputedStyle(element).getPropertyValue("--sector-accent").trim();
        const {GIFEncoder,quantize,applyPalette}=await import("gifenc");
        const encoder=GIFEncoder();
        let palette:number[][]|undefined;
        for(let i=0;i<24;i++){
          if(disposed){announce("Экспорт прерван изменением схемы");return;}
          ctx.drawImage(base,0,0);
          ctx.fillStyle=ink;
          for(const {points:[x,y,u,v],part} of routes){
            const t=mode==="mediator"?i/12-part:i/24;
            if(t<0||t>=1)continue;
            ctx.beginPath();
            ctx.arc((x+(u-x)*t)*ratio,(y+(v-y)*t)*ratio,6*ratio,0,2*Math.PI);
            ctx.fill();
          }
          const pixels=ctx.getImageData(0,0,w,h).data;
          palette??=quantize(pixels,128);
          encoder.writeFrame(applyPalette(pixels,palette),w,h,{palette,delay:70,repeat:0});
          await new Promise(resolve=>setTimeout(resolve,0));
        }
        encoder.finish();
        const link=document.createElement("a");
        link.href=URL.createObjectURL(new Blob([new Uint8Array(encoder.bytes())],{type:"image/gif"}));
        link.download="research-model.gif";
        link.click();
        setTimeout(()=>URL.revokeObjectURL(link.href),30000);
        announce("Анимация готова · 24 кадра");
      };
      setStatus("ready");
    }

    void mount(container).catch(() => {
      if (!disposed) setStatus("error");
    });
    return () => {
      disposed = true;
      gif.current=null;
      download.current = null;
      destroy?.();
    };
  }, [variables, experimental, reset, mode, current?.id]);

  return (
    <section className="form-card model-diagram">
      <h3>Визуальная схема модели</h3>
      <p>
        {experimental ? "Стрелки показывают предполагаемое влияние." : "Двусторонние стрелки показывают предполагаемые связи."}
        {" "}Связи построены по ролям. Перетаскивайте карточки, чтобы изменить раскладку.
      </p>
      {!variables.length ? <p>Добавьте переменные для построения схемы.</p> : (
        <>
          <div role="group" aria-label="Путь модели" className="model-actions">
            {(Object.keys(modes) as Mode[]).map(id=><button key={id} className="button button--ghost"
              aria-pressed={id===mode} onClick={()=>{setMode(id);announce("")}}>{modes[id]}</button>)}
          </div>
          <div className="model-fields">
            <label>Узел схемы<select value={current.id} onChange={e=>select(e.target.value)}>
              {variables.map((v,i)=><option key={v.id} value={v.id}>{labels[v.role]} · {v.name||"V"+(i+1)}</option>)}
            </select></label>
            <label>Подпись на схеме<input maxLength={60} value={names[current.id]??""}
              placeholder={source.find(v=>v.id===current.id)?.name||"По умолчанию"}
              onChange={e=>rename({...names,[current.id]:e.target.value})}/></label>
          </div>
          <p>Подписи и примеры действуют только на этой схеме до выхода из раздела.</p>
          <div className="model-canvas" ref={host} role="img" aria-label={variables.map((v) => labels[v.role] + " " + v.name).join(", ")} />
          {status === "error" && <p role="alert">Не удалось загрузить схему. Попробуйте сбросить раскладку.</p>}
          <div className="model-actions">
            <button className="button button--ghost" onClick={() => {
              positions.current.clear();
              setReset((value) => value + 1);
            }}>Сбросить раскладку</button>
            <button className="button button--ink" disabled={status !== "ready"} onClick={() => download.current?.()}>
              Скачать схему (PNG)
            </button>
            <button className="button button--ghost" disabled={status!=="ready"||message==="Подготовка GIF…"}
              onClick={async()=>{
                if(!gif.current)return;
                announce("Подготовка GIF…");
                try {await gif.current()} catch {announce("Не удалось создать GIF. Проверьте наличие независимой и зависимой переменных.")}
              }}>Скачать анимацию схемы (GIF)</button>
            <span role="status" aria-live="polite">{message}</span>
          </div>
        </>
      )}
    </section>
  );
}
