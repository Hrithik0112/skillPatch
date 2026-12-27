import Link from "next/link";
import DotGrid from "@/components/react-bits/DotGrid";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/header";

export default function Home() {
  return <>
    <Header />
    <main className="container cover">
      <section className="poster">
        <div className="poster-field" aria-hidden="true">
          <DotGrid dotSize={2} gap={13} baseColor="#877e70" activeColor="#ff7247" />
        </div>
        <div className="poster-type">
          <p className="context">The debugging practice room</p>
          <h1>Get inside<br />the bug.</h1>
          <p className="summary">Reproduce bugs in interfaces and databases. Inspect the evidence, explain the cause, and verify your repair.</p>
          <Button asChild><Link href="/lab">Enter the lab <span aria-hidden="true">↗</span></Link></Button>
        </div>
        <figure className="orbit" aria-label="Two overlapping search requests. Mumbai finishes first, Delhi finishes last.">
          <div className="coil coil-a" /><div className="coil coil-b" />
          <figcaption><span>A / Delhi</span><span>B / Mumbai</span></figcaption>
        </figure>
      </section>
      <section className="landing-labs" aria-label="Featured labs">
        <div className="landing-labs-heading"><div><p className="context">THE CASE FILES</p><h2>Real bugs. Better instincts.</h2></div><Button variant="outline" asChild><Link href="/labs">Browse all labs ↗</Link></Button></div>
        <div className="landing-labs-grid">
          <article className="case-file"><span className="file-index">Lab 01</span><div><p className="context">Asynchronous JavaScript</p><h3>The search that lies</h3><p>Why does a search for Mumbai show India Gate?</p></div><Button variant="outline" asChild><Link href="/lab">Open case ↗</Link></Button></article>
          <article className="case-file"><span className="file-index">Lab 02</span><div><p className="context">React state</p><h3>The callback remembers</h3><p>Why do two delayed increments become one?</p></div><Button variant="outline" asChild><Link href="/lab/stale-closures">Open case ↗</Link></Button></article>
          <article className="case-file"><span className="file-index">Lab 03</span><div><p className="context">Request handling</p><h3>One click, two tasks</h3><p>How does a slow save create duplicates?</p></div><Button variant="outline" asChild><Link href="/lab/duplicate-requests">Open case ↗</Link></Button></article>
        </div>
      </section>
      <section className="database-feature notebook"><p className="context">NEW CATEGORY / DATABASES AND DATA ACCESS</p><h2>Go beneath the interface.</h2><p>Four labs covering N+1 queries, missing indexes, lost updates, and incomplete transactions.</p><Button variant="outline" asChild><Link href="/labs#database-category">Explore database labs ↗</Link></Button></section>
      <section className="database-feature notebook"><p className="context">NEW CATEGORY / APIs AND EXTERNAL SERVICES</p><h2>Make every request count.</h2><p>Ten labs on retries, deadlines, concurrency, validation, contracts, pagination, and shared quotas.</p><Button variant="outline" asChild><Link href="/labs#api-category">Explore API labs ↗</Link></Button></section>
      <section className="database-feature notebook"><p className="context">NEW CATEGORY / CACHING AND PERFORMANCE</p><h2>Find where the work piles up.</h2><p>Eight labs on cache correctness, origin load, eviction, responsiveness, resource cleanup, algorithms, and payload size.</p><Button variant="outline" asChild><Link href="/labs#performance-category">Explore performance labs ↗</Link></Button></section>
      <section className="database-feature notebook"><p className="context">NEW CATEGORY / CONCURRENCY AND DISTRIBUTED SYSTEMS</p><h2>Follow what happens between services.</h2><p>Ten labs on race conditions, message delivery, replica freshness, queue pressure, fencing, clocks, and recovery.</p><Button variant="outline" asChild><Link href="/labs#distributed-category">Explore distributed systems labs ↗</Link></Button></section>
      <section className="database-feature notebook"><p className="context">EXPANDED CATEGORY / FRONTEND AND APPLICATION STATE</p><h2>See the state behind the screen.</h2><p>Seven new labs on effects, cleanup, list keys, immutable updates, optimistic rollback, debouncing, and consistent filters, alongside the three original labs.</p><Button variant="outline" asChild><Link href="/labs#frontend-category">Explore frontend labs ↗</Link></Button></section>
      <section className="database-feature notebook"><p className="context">NEW CATEGORY / SECURITY AND ACCESS CONTROL</p><h2>Check who can do what.</h2><p>Six labs on resource ownership, roles, parameterized queries, safe text rendering, credential exposure, and protected fields.</p><Button variant="outline" asChild><Link href="/labs#security-category">Explore security labs ↗</Link></Button></section>
      <section className="database-feature notebook"><p className="context">NEW CATEGORY / DEPLOYMENT AND PRODUCTION RELIABILITY</p><h2>Keep serving through the change.</h2><p>Six labs on schema rollouts, environment configuration, readiness, graceful shutdown, overload, and observability.</p><Button variant="outline" asChild><Link href="/labs#reliability-category">Explore reliability labs ↗</Link></Button></section>
    </main>
  </>;
}
