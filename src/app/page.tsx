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
          <p className="summary">Run a broken search. Inspect the requests. Explain the moment the screen went wrong.</p>
          <Button asChild><Link href="/lab">Enter the lab <span aria-hidden="true">↗</span></Link></Button>
        </div>
        <figure className="orbit" aria-label="Two overlapping search requests. Mumbai finishes first, Delhi finishes last.">
          <div className="coil coil-a" /><div className="coil coil-b" />
          <figcaption><span>A / Delhi</span><span>B / Mumbai</span></figcaption>
        </figure>
      </section>
      <section className="case-file">
        <span className="file-index">Lab 01</span>
        <div><p className="context">Asynchronous JavaScript</p><h2>The search that lies</h2><p>Why does a search for Mumbai show India Gate?</p></div>
        <Button variant="outline" asChild><Link href="/lab">Open case ↗</Link></Button>
      </section>
    </main>
  </>;
}
