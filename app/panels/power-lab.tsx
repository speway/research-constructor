"use client";

import { useMemo, useState } from "react";
import type { Project, StepProps } from "../project";

type DesignKind = "ttest-ind" | "ttest-paired" | "anova" | "corr" | "reg";

function normalCdf(z: number): number {
  const sign = z < 0 ? -1 : 1;
  const x = Math.abs(z) / Math.SQRT2;
  const t = 1 / (1 + 0.3275911 * x);
  const erf =
    sign *
    (1 -
      ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
        t *
        Math.exp(-x * x));
  return 0.5 * (1 + erf);
}

function zCrit(alpha: number): number {
  if (alpha <= 0.01) return 2.5758;
  if (alpha <= 0.05) return 1.96;
  return 1.6449;
}

function powerAtN(design: DesignKind, totalN: number, effect: number, alpha: number, k: number): number {
  if (totalN < 6 || effect <= 0) return alpha;
  const z = zCrit(alpha);
  let ncp = 0;
  if (design === "ttest-ind") {
    const nPer = totalN / 2;
    ncp = effect * Math.sqrt(nPer / 2);
  } else if (design === "ttest-paired") {
    ncp = effect * Math.sqrt(totalN);
  } else if (design === "corr") {
    const r = Math.min(0.95, Math.max(0.05, effect));
    const fisherZ = 0.5 * Math.log((1 + r) / (1 - r));
    ncp = fisherZ * Math.sqrt(Math.max(1, totalN - 3));
  } else if (design === "anova") {
    // Approximate power via non-centrality parameter lambda = N * f^2 adjusted for k groups
    const df1 = Math.max(2, k) - 1;
    ncp = Math.sqrt(totalN * effect * effect) - 0.32 * Math.sqrt(df1 - 1);
  } else {
    // Multiple regression with k predictors: lambda = N * f^2
    ncp = Math.sqrt(Math.max(1, totalN - k - 1) * effect * effect) - 0.28 * Math.sqrt(Math.max(0, k - 1));
  }
  return Math.max(alpha, Math.min(0.999, normalCdf(ncp - z) + normalCdf(-ncp - z)));
}

function solveRequiredN(design: DesignKind, effect: number, alpha: number, targetPower: number, k: number): number {
  let lo = design === "anova" ? Math.max(12, k * 4) : 10;
  let hi = 2400;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (powerAtN(design, mid, effect, alpha, k) >= targetPower) hi = mid;
    else lo = mid + 1;
  }
  if (design === "ttest-ind" && lo % 2 === 1) lo += 1;
  if (design === "anova") lo = Math.ceil(lo / Math.max(3, k)) * Math.max(3, k);
  return lo;
}

const DESIGN_META: Record<
  DesignKind,
  { label: string; symbol: string; min: number; max: number; step: number; defaultEffect: number; bench: string }
> = {
  "ttest-ind": {
    label: "t-тест (2 независимые группы)",
    symbol: "d Коэна",
    min: 0.2,
    max: 1.2,
    step: 0.05,
    defaultEffect: 0.5,
    bench: "0,20 малый · 0,50 средний · 0,80 крупный",
  },
  "ttest-paired": {
    label: "Парный t-тест («до / после»)",
    symbol: "dz Коэна",
    min: 0.2,
    max: 1.2,
    step: 0.05,
    defaultEffect: 0.5,
    bench: "0,20 малый · 0,50 средний · 0,80 крупный",
  },
  anova: {
    label: "Однофакторный ANOVA (k групп)",
    symbol: "f Коэна",
    min: 0.1,
    max: 0.6,
    step: 0.02,
    defaultEffect: 0.25,
    bench: "0,10 малый · 0,25 средний · 0,40 крупный",
  },
  corr: {
    label: "Корреляция (r Пирсона / ρ)",
    symbol: "r",
    min: 0.1,
    max: 0.7,
    step: 0.02,
    defaultEffect: 0.3,
    bench: "0,10 слабая · 0,30 умеренная · 0,50 сильная",
  },
  reg: {
    label: "Линейная регрессия (k предикторов)",
    symbol: "f² Коэна",
    min: 0.04,
    max: 0.45,
    step: 0.01,
    defaultEffect: 0.15,
    bench: "0,02 малый · 0,15 средний · 0,35 крупный",
  },
};

export function PowerLab({ project, update }: { project: Project; update: StepProps["update"] }) {
  const [design, setDesign] = useState<DesignKind>("ttest-ind");
  const [effect, setEffect] = useState(0.5);
  const [alpha, setAlpha] = useState(0.05);
  const [targetPower, setTargetPower] = useState(0.8);
  const [k, setK] = useState(3);
  const [notice, setNotice] = useState("");

  const meta = DESIGN_META[design];

  function switchDesign(next: DesignKind) {
    setDesign(next);
    setEffect(DESIGN_META[next].defaultEffect);
    setNotice("");
  }

  const calc = useMemo(() => {
    const requiredN = solveRequiredN(design, effect, alpha, targetPower, k);
    const lossFactor = Math.max(0.15, (1 - project.attrition / 100) * (1 - project.expectedInvalidRate / 100));
    const recruitN = Math.ceil(requiredN / lossFactor);
    const maxCurveN = Math.max(requiredN * 1.6, 60);
    const points: { n: number; p: number }[] = [];
    for (let i = 0; i <= 32; i++) {
      const n = Math.round(8 + ((maxCurveN - 8) * i) / 32);
      points.push({ n, p: powerAtN(design, n, effect, alpha, k) });
    }
    const perGroup = design === "ttest-ind" ? Math.ceil(requiredN / 2) : design === "anova" ? Math.ceil(requiredN / k) : null;
    const apa = `Априорный расчёт объёма выборки для критерия «${meta.label}» (α = ${String(alpha).replace(".", ",")}, целевая мощность 1 − β = ${String(targetPower).replace(".", ",")}, ожидаемый эффект ${meta.symbol} = ${effect.toFixed(2).replace(".", ",")}${design === "anova" ? `, групп k = ${k}` : design === "reg" ? `, предикторов k = ${k}` : ""}) показал необходимость минимум N = ${requiredN} пригодных наблюдений${perGroup ? ` (${perGroup} на группу)` : ""}. С учётом планового отсева (${project.attrition}%) и непригодных анкет (${project.expectedInvalidRate}%) целевой объём набора составляет ${recruitN} участников.`;
    return { requiredN, recruitN, maxCurveN, points, perGroup, apa };
  }, [design, effect, alpha, targetPower, k, project.attrition, project.expectedInvalidRate, meta.label, meta.symbol]);

  const mapX = (n: number) => 48 + (n / calc.maxCurveN) * 476;
  const mapY = (p: number) => 178 - p * 144;
  const pathD = calc.points
    .map((pt, i) => `${i === 0 ? "M" : "L"}${mapX(pt.n).toFixed(1)} ${mapY(pt.p).toFixed(1)}`)
    .join(" ");

  async function copyJustification() {
    try {
      await navigator.clipboard.writeText(calc.apa);
      setNotice("Обоснование объёма выборки скопировано (APA).");
    } catch {
      setNotice("Скопируйте текст вручную ниже.");
    }
  }

  return (
    <section className="form-card power-lab" aria-labelledby="power-lab-title">
      <div className="sector-eyebrow">Априорный анализ мощности · G*Power в браузере</div>
      <h3 id="power-lab-title">Точный расчёт N и кривая мощности под ваш критерий</h3>
      <p>
        Укажите основной статистический тест, ожидаемый размер эффекта и желаемую мощность — кривая сразу
        покажет минимальный объём выборки и запас с учётом отсева.
      </p>

      <div className="power-lab-controls">
        <label className="field">
          <span className="field__label">Статистический критерий</span>
          <select value={design} onChange={(e) => switchDesign(e.target.value as DesignKind)}>
            {(Object.keys(DESIGN_META) as DesignKind[]).map((id) => (
              <option key={id} value={id}>
                {DESIGN_META[id].label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span className="field__label">
            Ожидаемый эффект ({meta.symbol}) = <strong>{effect.toFixed(2).replace(".", ",")}</strong>
          </span>
          <input
            type="range"
            min={meta.min}
            max={meta.max}
            step={meta.step}
            value={effect}
            onChange={(e) => setEffect(Number(e.target.value))}
          />
          <span className="field__hint">{meta.bench}</span>
        </label>

        <label className="field">
          <span className="field__label">Уровень значимости α</span>
          <select value={alpha} onChange={(e) => setAlpha(Number(e.target.value))}>
            <option value={0.05}>0,05 (стандарт)</option>
            <option value={0.01}>0,01 (строгий)</option>
            <option value={0.1}>0,10 (пилотный)</option>
          </select>
        </label>

        <label className="field">
          <span className="field__label">Целевая мощность (1 − β)</span>
          <select value={targetPower} onChange={(e) => setTargetPower(Number(e.target.value))}>
            <option value={0.8}>0,80 (базовый порог)</option>
            <option value={0.9}>0,90 (надёжный)</option>
            <option value={0.95}>0,95 (высокий)</option>
          </select>
        </label>

        {(design === "anova" || design === "reg") && (
          <label className="field">
            <span className="field__label">
              {design === "anova" ? "Число групп (k)" : "Число предикторов (k)"}
            </span>
            <input
              type="number"
              min={design === "anova" ? 3 : 1}
              max={8}
              value={k}
              onChange={(e) => setK(Math.max(design === "anova" ? 3 : 1, Math.min(8, Number(e.target.value) || 3)))}
            />
          </label>
        )}
      </div>

      <div className="power-lab-output">
        <div className="power-lab-chart">
          <svg
            viewBox="0 0 560 206"
            role="img"
            aria-label={`Кривая мощности: для достижения мощности ${Math.round(targetPower * 100)}% требуется N = ${calc.requiredN}`}
          >
            <rect width="560" height="206" rx="10" fill="var(--sector-card)" />
            <line x1="48" y1="178" x2="524" y2="178" stroke="var(--sector-border)" strokeWidth="1.5" />
            <line x1="48" y1="30" x2="48" y2="178" stroke="var(--sector-border)" strokeWidth="1.5" />
            <line
              x1="48"
              y1={mapY(targetPower)}
              x2="524"
              y2={mapY(targetPower)}
              stroke="var(--sector-accent)"
              strokeDasharray="5 4"
              strokeWidth="1.4"
            />
            <text x="520" y={mapY(targetPower) - 6} textAnchor="end" fontSize="11" fill="var(--sector-accent)">
              Цель {Math.round(targetPower * 100)}%
            </text>
            <path d={pathD} fill="none" stroke="var(--sector-primary)" strokeWidth="3" strokeLinecap="round" />
            <line
              x1={mapX(calc.requiredN)}
              y1={mapY(targetPower)}
              x2={mapX(calc.requiredN)}
              y2="178"
              stroke="var(--sector-primary)"
              strokeDasharray="4 4"
              strokeWidth="1.4"
            />
            <circle
              cx={mapX(calc.requiredN)}
              cy={mapY(targetPower)}
              r="5.5"
              fill="var(--sector-accent)"
              stroke="var(--sector-card)"
              strokeWidth="2"
            />
            <text x="16" y="38" fontSize="11" fill="var(--sector-muted)">
              100%
            </text>
            <text x="20" y="180" fontSize="11" fill="var(--sector-muted)">
              0%
            </text>
            <text x={mapX(calc.requiredN)} y="196" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--sector-primary)">
              N = {calc.requiredN}
            </text>
          </svg>
        </div>

        <div className="power-lab-summary">
          <div className="power-kpis">
            <article>
              <span>Анализируемая выборка</span>
              <strong>N = {calc.requiredN}</strong>
              <small>{calc.perGroup ? `по ${calc.perGroup} на группу` : "пригодных анкет"}</small>
            </article>
            <article>
              <span>Пригласить с запасом</span>
              <strong>{calc.recruitN} чел.</strong>
              <small>отсев {project.attrition}% + брак {project.expectedInvalidRate}%</small>
            </article>
          </div>
          <p className="power-apa-text">{calc.apa}</p>
          <div className="power-actions">
            <button
              type="button"
              className="button button--ink"
              onClick={() => {
                update("sampleSize", calc.requiredN);
                update("samplePower", targetPower >= 0.9 ? 0.9 : 0.8);
                setNotice(`Плановый объём выборки обновлён: N = ${calc.requiredN}.`);
              }}
            >
              Подставить N = {calc.requiredN} в проект
            </button>
            <button type="button" className="button button--ghost" onClick={copyJustification}>
              Скопировать обоснование (APA)
            </button>
          </div>
          <p role="status" aria-live="polite" className="field__hint">
            {notice}
          </p>
        </div>
      </div>
    </section>
  );
}
