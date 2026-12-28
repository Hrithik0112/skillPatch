import { CategoryIcon } from "@/components/category-icon";

export function HeroIllustration() {
  return <figure className="debug-map" aria-label="Illustrated debugging workbench: frontend, database, API, and AI problems flow through a trace inspection to a verified repair.">
    <div className="debug-map-label"><span className="debug-live-dot" /> THE DEBUGGING WORKBENCH <span>01—67</span></div>
    <svg className="debug-wires" viewBox="0 0 520 430" fill="none" aria-hidden="true">
      <path d="M100 100H180Q200 100 200 130V190M420 100H340Q320 100 320 130V190M100 325H180Q200 325 200 300V250M420 325H340Q320 325 320 300V250" />
      <path className="debug-signal" d="M100 100H180Q200 100 200 130V190M420 325H340Q320 325 320 300V250" />
      <circle cx="200" cy="190" r="4" /><circle cx="320" cy="250" r="4" />
    </svg>
    <div className="debug-node debug-node-frontend"><CategoryIcon name="frontend" /><span>FRONTEND</span><strong>State out of sync</strong></div>
    <div className="debug-node debug-node-database"><CategoryIcon name="database" /><span>DATABASE</span><strong>101 queries. One page.</strong></div>
    <div className="debug-node debug-node-api"><CategoryIcon name="api" /><span>API & SERVICES</span><strong>Retry. Duplicate. Repeat.</strong></div>
    <div className="debug-node debug-node-ai"><CategoryIcon name="ai" /><span>AI ENGINEERING</span><strong>An answer without a source</strong></div>
    <div className="debug-core">
      <div className="debug-core-head"><span>TRACE / INSPECT</span><span className="debug-core-mark">⌁</span></div>
      <div className="debug-trace"><span>01</span><i /><b>reproduce</b><span>02</span><i /><b>find the cause</b><span>03</span><i /><b>verify the fix</b></div>
      <div className="debug-pass"><span>✓</span> Repair verified <span>4 / 4</span></div>
    </div>
    <figcaption>Follow the evidence. Find your fix.</figcaption>
  </figure>;
}
