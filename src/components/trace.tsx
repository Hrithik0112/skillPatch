import { raceScenario } from "@/lib/lab/engine";

export function Trace({ animate = false }: { animate?: boolean }) {
  const duration = Math.max(...raceScenario.requests.map(r => r.startAt + r.delayMs));
  return <div className="trace-chart">
    <div className="trace-axis" aria-hidden="true"><span>0</span><span>300</span><span>600</span><span>900 ms</span></div>
    {raceScenario.requests.map(r => <div className="trace-lane" key={r.id}>
      <span>{r.query}</span>
      <div className="rail"><div className={'signal signal-' + r.id} title={r.delayMs + " ms"} style={{
        marginLeft: (100 * r.startAt / duration) + "%",
        width: (100 * r.delayMs / duration) + "%",
        animation: animate ? 'draw ' + r.delayMs + 'ms linear ' + r.startAt + 'ms both' : undefined,
      }} /></div>
    </div>)}
  </div>;
}
