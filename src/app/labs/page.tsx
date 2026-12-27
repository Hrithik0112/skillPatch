import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { guideCategories } from "@/lib/docs-content";

export default function Labs() {
  return <>
    <Header />
    <main className="container labs-page">
      <p className="context">SKILLPATCH / PRACTICE LIBRARY</p>
      <h1>Choose a bug to untangle.</h1>
      <p className="labs-intro">Reproduce a failure, inspect the evidence, and verify your repair. Read the <Link className="text-link" href="/docs">field guide ↗</Link> for the ideas behind each lab.</p>
      {guideCategories.map(category => <section className="lab-category" aria-labelledby={`${category.id}-category`} key={category.id}>
        <div className={`lab-category-head docs-tone-${category.icon}`}>
          <CategoryIcon name={category.icon} />
          <div><p className="context">{category.entries.length} LABS / {category.shortName.toUpperCase()}</p><h2 id={`${category.id}-category`}>{category.name}</h2><p>{category.summary}</p></div>
          <Link className="lab-category-guide" href={`/docs#${category.id}`}>Read guide ↗</Link>
        </div>
        <div className="labs-grid">{category.entries.map(lab => <article className="lab-directory-card" key={lab.href}>
          <span className="file-index">Lab {lab.number}</span><p className="context">{category.name}</p><h3>{lab.title}</h3><p>{lab.description}</p>
          <Button variant="outline" asChild><Link href={lab.href}>Open lab ↗</Link></Button>
        </article>)}</div>
      </section>)}
    </main>
  </>;
}
