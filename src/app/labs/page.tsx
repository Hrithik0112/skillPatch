import Link from "next/link";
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
      <p className="labs-intro">Small, hands-on labs for the async mistakes that show up in real interfaces.</p>
      <div className="labs-grid">{labs.map(lab => <article className="lab-directory-card" key={lab.number}>
        <span className="file-index">Lab {lab.number}</span><p className="context">{lab.topic}</p><h2>{lab.title}</h2><p>{lab.description}</p>
        <Button variant="outline" asChild><Link href={lab.href}>Open lab ↗</Link></Button>
      </article>)}</div>
    </main>
  </>;
}
