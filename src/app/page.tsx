import Link from "next/link";
import DotGrid from "@/components/react-bits/DotGrid";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/header";
import { CategoryIcon } from "@/components/category-icon";
import { guideCategories } from "@/lib/docs-content";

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
      <section className="landing-category-section" aria-labelledby="landing-categories-title">
        <div className="landing-labs-heading"><div><p className="context">EXPLORE THE LIBRARY</p><h2 id="landing-categories-title">Seven ways bugs hide.</h2></div><Button variant="outline" asChild><Link href="/docs">Read the field guide ↗</Link></Button></div>
        <div className="landing-category-grid">{guideCategories.map(category => <Link className={`landing-category-card docs-tone-${category.icon}`} href={`/labs#${category.id}-category`} key={category.id}>
          <CategoryIcon name={category.icon} />
          <span className="landing-category-count">{String(category.entries.length).padStart(2, "0")} LABS</span>
          <h3>{category.name}</h3><p>{category.summary}</p><span className="landing-category-link">Explore labs ↗</span>
        </Link>)}</div>
      </section>
    </main>
  </>;
}
