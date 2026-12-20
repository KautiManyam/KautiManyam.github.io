import { ArrowRight } from "lucide-react";

export type Step = { name: string; label: string };

// One static architecture flow per project: components left to right, no modes.
export function ArchFlow({ steps, note }: { steps: Step[]; note?: string }) {
  return <div className="diagram">
    <p className="diagram-label">Architecture</p>
    <ol className="flow" style={{ "--nodes": steps.length } as React.CSSProperties}>
      {steps.map((step, i) => <li className="flow-step" key={step.name}>
        <div className="flow-node"><small>{step.label}</small><span>{step.name}</span></div>
        {i < steps.length - 1 && <ArrowRight size={14} className="connector" aria-hidden="true"/>}
      </li>)}
    </ol>
    {note && <p className="diagram-note">{note}</p>}
  </div>;
}
