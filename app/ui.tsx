import { motion } from "motion/react";
import { Info, Search, X } from "lucide-react";
import { ReactNode, useRef, useLayoutEffect } from "react";

export function revealEditor(selector: string) {
  requestAnimationFrame(() => {
    const editor = document.querySelector<HTMLElement>(selector);
    if (!editor) return;
    editor.scrollIntoView({ block: "start" });
    editor
      .querySelector<HTMLElement>("textarea:not([disabled]), input:not([type=date]):not([type=checkbox])")
      ?.focus({ preventScroll: true });
  });
}

export function Field({
  label,
  hint,
  children,
  wide = false,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`field ${wide ? "field--wide" : ""}`}>
      <span className="field__label">{label}</span>
      {children}
      {hint && <span className="field__hint">{hint}</span>}
    </label>
  );
}

export function SectionHead({ title, text }: { title: string; text: string }) {
  return (
    <div className="section-head">
      <h1>{title}</h1>
      <p>{text}</p>
    </div>
  );
}

export function Tip({ children }: { children: ReactNode }) {
  return (
    <div className="tip">
      <Info size={18} aria-hidden="true" />
      <p>{children}</p>
    </div>
  );
}
export function SearchBox({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  return (
    <div className="search-box">
      <Search size={19} />
      <input
        aria-label={label}
        ref={input}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
      {value && (
        <button
          className="icon-button"
          aria-label="Очистить поиск"
          onClick={() => {
            onChange("");
            input.current?.focus();
          }}
        >
          <X size={17} />
        </button>
      )}
    </div>
  );
}
export function Modal({
  className,
  label,
  close,
  children,
}: {
  className: string;
  label: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>(".search-box input")?.focus();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      className={className}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const controls = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            'button:enabled, input:enabled, textarea:enabled, select:enabled, a[href], summary, [tabindex="0"]',
          ),
        ).filter((element) => element.tabIndex >= 0 && element.getClientRects().length);
        const first = controls[0],
          last = controls.at(-1);
        if (document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first)?.focus();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <motion.div
        className="panel-inner"
        initial={{ opacity: 0.96, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </dialog>
  );
}
