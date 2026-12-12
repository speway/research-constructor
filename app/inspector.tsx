import { ArrowRight } from "lucide-react";
import { StepId } from "./project";
import { steps } from "./workflow";
import { Review } from "./use-review";
import { PrivacyNote } from "./navigation";

export function Inspector({
  review,
  go,
  privateSession,
}: {
  review: Review;
  go: (s: StepId) => void;
  privateSession: boolean;
}) {
  const { readiness, done, audit, qualitySignals } = review;
  const next = review.nextActions[0];
  return (
    <aside className="inspector">
      <div className="inspector__sticky">
        <h2>Контроль качества</h2>
        <div className="inspector__score">
          <strong>{readiness}%</strong>
          <div className="progress">
            <i style={{ width: readiness + "%" }} />
          </div>
          <span>
            {done} / {audit.length}
          </span>
        </div>
        {next ? (
          <>
            <h3>Проверьте пункт</h3>
            <p>{next.label}</p>
            <button className="text-button" onClick={() => go(next.step)}>
              {steps.find((s) => s.id === next.step)?.label}
              <ArrowRight size={15} />
            </button>
          </>
        ) : (
          <p>Обсудите план с научным руководителем.</p>
        )}
        {qualitySignals[0] && (
          <button
            className={`signal-mini signal-mini--${qualitySignals[0].level}`}
            onClick={() => go(qualitySignals[0].step)}
          >
            <b>{qualitySignals[0].title}</b>
            <span>{qualitySignals[0].text}</span>
          </button>
        )}
        <PrivacyNote privateSession={privateSession} />
      </div>
    </aside>
  );
}
