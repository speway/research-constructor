import { useEffect, useRef } from "react";

export function useStrokeDraw() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const svg = ref.current;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    if (!svg || preference.matches) return;

    const shapes = Array.from(svg.querySelectorAll<SVGGeometryElement>("[data-draw]"));
    let stopped = false;
    let cancel: (() => void) | undefined;
    function finish() {
      stopped = true;
      cancel?.();
      shapes.forEach((shape) => shape.style.removeProperty("stroke-dasharray"));
    }
    preference.addEventListener("change", finish);
    async function draw() {
      const { animate } = await import("animejs");
      if (stopped) return;
      const state = { progress: 0 };
      const animation = animate(state, {
        progress: 1,
        duration: 260,
        ease: "outQuad",
        onUpdate: () => {
          shapes.forEach((shape) => {
            shape.style.strokeDasharray = `${Number(shape.dataset.draw) * state.progress} 100`;
          });
        },
        onComplete: finish,
      });
      cancel = () => animation.cancel();
    }
    void draw().catch(finish);
    return () => {
      preference.removeEventListener("change", finish);
      finish();
    };
  }, []);
  return ref;
}
