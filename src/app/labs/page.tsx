import Link from "next/link";
import { reliabilityIds, reliabilityLabs } from "@/lib/labs/reliability";
import { securityIds, securityLabs } from "@/lib/labs/security";
import { frontendIds, frontendLabs } from "@/lib/labs/frontend";
import { distributedIds, distributedLabs } from "@/lib/labs/distributed";
import { performanceIds, performanceLabs } from "@/lib/labs/performance";
import { apiIds, apiLabs } from "@/lib/labs/api";
import { databaseIds, databaseLabs } from "@/lib/labs/database";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";

const labs = [
  { number: "01", href: "/lab", topic: "Asynchronous JavaScript", title: "The search that lies", description: "See how an older response can overwrite the newest search result." },
  { number: "02", href: "/lab/stale-closures", topic: "React state", title: "The callback remembers", description: "Find out why two delayed increments can both write from the same old state." },
  { number: "03", href: "/lab/duplicate-requests", topic: "Request handling", title: "One click, two tasks", description: "Stop a slow Save button from creating duplicate tasks after a double-click." },
];

export default function Labs() {
  return <>
    <Header />
    <main className="container labs-page">
      <p className="context">SKILLPATCH / PRACTICE LIBRARY</p>
      <h1>Choose a bug to untangle.</h1>
      <p className="labs-intro">Hands-on debugging labs for application state, databases, APIs, caching, performance, distributed systems, security, and production reliability.</p>
      <h2 id="frontend-category" className="lab-category-heading">Frontend and application state</h2><p>Ten labs covering asynchronous UI, React identity, effects, and state consistency.</p>
      <div className="labs-grid">{labs.map(lab => <article className="lab-directory-card" key={lab.number}>
        <span className="file-index">Lab {lab.number}</span><p className="context">{lab.topic}</p><h2>{lab.title}</h2><p>{lab.description}</p>
        <Button variant="outline" asChild><Link href={lab.href}>Open lab ↗</Link></Button>
      </article>)}{frontendIds.map(id => { const lab = frontendLabs[id]; return <article className="lab-directory-card" key={id}><span className="file-index">Lab {lab.number}</span><p className="context">Frontend and application state</p><h2>{lab.title}</h2><p>{lab.description}</p><Button variant="outline" asChild><Link href={`/lab/frontend/${id}`}>Open lab ↗</Link></Button></article>; })}</div>
      <section aria-labelledby="database-category"><h2 id="database-category" className="lab-category-heading">Databases and data access</h2><p>Inspect reads, concurrency, and partial writes in four deterministic simulations.</p><div className="labs-grid">{databaseIds.map(id => { const lab = databaseLabs[id]; return <article className="lab-directory-card" key={id}><span className="file-index">Lab {lab.number}</span><p className="context">Databases and data access</p><h2>{lab.title}</h2><p>{lab.description}</p><Button variant="outline" asChild><Link href={`/lab/database/${id}`}>Open lab ↗</Link></Button></article>; })}</div></section>
      <section aria-labelledby="api-category"><h2 id="api-category" className="lab-category-heading">APIs and external services</h2><p>Ten labs for request correctness, dependency failures, and service capacity.</p><div className="labs-grid">{apiIds.map(id => { const lab = apiLabs[id]; return <article className="lab-directory-card" key={id}><span className="file-index">Lab {lab.number}</span><p className="context">APIs and external services</p><h2>{lab.title}</h2><p>{lab.description}</p><Button variant="outline" asChild><Link href={`/lab/api/${id}`}>Open lab ↗</Link></Button></article>; })}</div></section>
      <section aria-labelledby="performance-category"><h2 id="performance-category" className="lab-category-heading">Caching and performance</h2><p>Eight labs for cache correctness, resource cleanup, and work that grows with your data.</p><div className="labs-grid">{performanceIds.map(id => { const lab = performanceLabs[id]; return <article className="lab-directory-card" key={id}><span className="file-index">Lab {lab.number}</span><p className="context">Caching and performance</p><h2>{lab.title}</h2><p>{lab.description}</p><Button variant="outline" asChild><Link href={`/lab/performance/${id}`}>Open lab ↗</Link></Button></article>; })}</div></section>
      <section aria-labelledby="distributed-category"><h2 id="distributed-category" className="lab-category-heading">Concurrency and distributed systems</h2><p>Ten labs for conflicting work, reordered messages, and recovery across service boundaries.</p><div className="labs-grid">{distributedIds.map(id => { const lab = distributedLabs[id]; return <article className="lab-directory-card" key={id}><span className="file-index">Lab {lab.number}</span><p className="context">Concurrency and distributed systems</p><h2>{lab.title}</h2><p>{lab.description}</p><Button variant="outline" asChild><Link href={`/lab/distributed/${id}`}>Open lab ↗</Link></Button></article>; })}</div></section>
      <section aria-labelledby="security-category"><h2 id="security-category" className="lab-category-heading">Security and access control</h2><p>Six labs for server authorization, safe data handling, and credential boundaries.</p><div className="labs-grid">{securityIds.map(id => { const lab = securityLabs[id]; return <article className="lab-directory-card" key={id}><span className="file-index">Lab {lab.number}</span><p className="context">Security and access control</p><h2>{lab.title}</h2><p>{lab.description}</p><Button variant="outline" asChild><Link href={`/lab/security/${id}`}>Open lab ↗</Link></Button></article>; })}</div></section>
      <section aria-labelledby="reliability-category"><h2 id="reliability-category" className="lab-category-heading">Deployment and production reliability</h2><p>Six labs for compatible rollouts, configuration, startup, shutdown, overload, and diagnosis.</p><div className="labs-grid">{reliabilityIds.map(id => { const lab = reliabilityLabs[id]; return <article className="lab-directory-card" key={id}><span className="file-index">Lab {lab.number}</span><p className="context">Deployment and production reliability</p><h2>{lab.title}</h2><p>{lab.description}</p><Button variant="outline" asChild><Link href={`/lab/reliability/${id}`}>Open lab ↗</Link></Button></article>; })}</div></section>
    </main>
  </>;
}
