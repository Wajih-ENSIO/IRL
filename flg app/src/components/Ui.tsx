import { useEffect, type ReactNode } from "react";
import { cn } from "../utils/cn";

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <div className="section-title">
      <span>{children}</span>
      {right ? <span className="order-last ml-1 normal-case tracking-normal">{right}</span> : null}
    </div>
  );
}

export function PageHead({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <div>
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {right}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="modal-backdrop fixed inset-0 z-[100] flex items-end justify-center md:items-center md:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={cn(
          "modal-sheet panel-ornate max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-b-none md:rounded-b-[14px]",
          className
        )}
        style={{ paddingBottom: "calc(22px + env(safe-area-inset-bottom, 0px))" }}
      >
        {children}
      </div>
    </div>
  );
}

export function Bar({
  pct,
  kind,
  label,
  color,
}: {
  pct: number;
  kind?: "hp" | "exp";
  label?: string;
  color?: string;
}) {
  return (
    <div className="bar">
      <div
        className={cn("bar-fill", kind === "hp" && "bar-hp", kind === "exp" && "bar-exp")}
        style={{ width: `${Math.max(0, Math.min(100, pct))}%`, background: color }}
      />
      {label && <div className="bar-label">{label}</div>}
    </div>
  );
}

export function Coin() {
  return <span className="coin" aria-hidden />;
}

export function Empty({ icon, children }: { icon: string; children: ReactNode }) {
  return (
    <div className="panel px-5 py-9 text-center text-sm text-dim" style={{ borderStyle: "dashed", borderColor: "var(--line-hi)" }}>
      <div className="mb-2 text-3xl" style={{ animation: "bob 3s ease-in-out infinite" }}>{icon}</div>
      {children}
    </div>
  );
}
