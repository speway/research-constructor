import { useEffect, useRef, useState } from "react";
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

export function ModelDiagram({ variables, experimental }: { variables: VariableItem[]; experimental: boolean }) {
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

      function redraw() {
        const avail = Math.max(260, Math.floor(element.clientWidth || 680));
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
                fill: color("surface"), stroke: color("line"), strokeWidth: 1, cornerRadius: 12,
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
            connect(input, output);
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

      const resize = new ResizeObserver(() => {
        redraw();
      });
      const theme = new MutationObserver(redraw);
      destroy = () => {
        resize.disconnect();
        theme.disconnect();
        stage.destroy();
      };
      resize.observe(element);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
      redraw();
      download.current = () => {
        const link = document.createElement("a");
        link.download = "model.png";
        link.href = stage.toDataURL({ pixelRatio: Math.max(2, Math.ceil(2 / currentScale)) });
        link.click();
      };
      setStatus("ready");
    }

    void mount(container).catch(() => {
      if (!disposed) setStatus("error");
    });
    return () => {
      disposed = true;
      download.current = null;
      destroy?.();
    };
  }, [variables, experimental, reset]);

  return (
    <section className="form-card model-diagram">
      <h3>Визуальная схема модели</h3>
      <p>
        {experimental ? "Стрелки показывают предполагаемое влияние." : "Двусторонние стрелки показывают предполагаемые связи."}
        {" "}Связи построены по ролям. Перетаскивайте карточки, чтобы изменить раскладку.
      </p>
      {!variables.length ? <p>Добавьте переменные для построения схемы.</p> : (
        <>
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
          </div>
        </>
      )}
    </section>
  );
}
