import type { Metadata } from "next";
import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import { Header } from "@/components/header";
import { guideCategories, references } from "@/lib/docs-content";

export const metadata: Metadata = {
  title: "Field guide | SkillPatch",
  description: "A practical guide to the problems, repairs, and references behind every SkillPatch lab.",
};

export default function DocsPage() {
  const total = guideCategories.reduce((sum, category) => sum + category.entries.length, 0);

  return <>
    <Header />
    <div className="docs-shell container">
      <aside className="docs-sidebar" aria-label="Documentation navigation">
        <Link className="docs-sidebar-home" href="/docs">Field guide <span aria-hidden="true">↗</span></Link>
        <p className="docs-sidebar-label">CATEGORIES</p>
        <nav aria-label="Guide categories">
          {guideCategories.map(category => <a key={category.id} href={`#${category.id}`}>
            <span className={`docs-nav-dot docs-nav-dot-${category.icon}`} aria-hidden="true" />{category.shortName}<span className="docs-nav-count">{category.entries.length}</span>
          </a>)}
        </nav>
        <div className="docs-sidebar-foot"><p>Learn the pattern, then try the repair.</p><Link href="/labs">Browse the labs ↗</Link></div>
      </aside>

      <main className="docs-main" id="top">
        <div className="docs-breadcrumb"><Link href="/">SkillPatch</Link><span>/</span>Field guide</div>
        <header className="docs-hero">
          <p className="context">THE DEBUGGING FIELD GUIDE</p>
          <h1>Learn the failure.<br /><em>Practice the fix.</em></h1>
          <p>Every SkillPatch lab in one place: what goes wrong, how to repair it, and where to read further. Use the guide to build a mental model, then open the lab to test it.</p>
          <div className="docs-hero-stats"><span><strong>{String(total).padStart(2, "0")}</strong> problems</span><span><strong>{String(guideCategories.length).padStart(2, "0")}</strong> categories</span><span>Browser-based simulations</span></div>
        </header>

        <section className="docs-category-index" aria-labelledby="guide-contents">
          <div className="docs-section-label"><span>01 / INDEX</span><h2 id="guide-contents">Explore by category</h2></div>
          <div className="docs-category-grid">
            {guideCategories.map(category => <a className={`docs-category-tile docs-tone-${category.icon}`} href={`#${category.id}`} key={category.id}>
              <CategoryIcon name={category.icon} />
              <span><strong>{category.shortName}</strong><small>{category.entries.length} problems <span aria-hidden="true">↗</span></small></span>
            </a>)}
          </div>
        </section>

        {guideCategories.map((category, index) => <section className="docs-category-section" id={category.id} aria-labelledby={`${category.id}-title`} key={category.id}>
          <div className="docs-section-label"><span>{String(index + 2).padStart(2, "0")} / CATEGORY</span><a href="#top">Back to top ↑</a></div>
          <div className={`docs-category-heading docs-tone-${category.icon}`}>
            <div><p className="context">{category.entries.length} INTERACTIVE LABS</p><h2 id={`${category.id}-title`}>{category.name}</h2><p>{category.summary}</p></div>
            <CategoryIcon name={category.icon} />
          </div>
          <div className="docs-problem-index" aria-label={`${category.shortName} problems`}>
            {category.entries.map(entry => <a key={entry.id} href={`#${category.id}-${entry.id}`}>{entry.title}</a>)}
          </div>
          <div className="docs-entries">
            {category.entries.map(entry => <article id={`${category.id}-${entry.id}`} className="docs-entry" key={entry.id}>
              <div className="docs-entry-title"><span className="file-index">LAB {entry.number}</span><h3>{entry.title}</h3></div>
              <div className="docs-entry-body">
                <div><h4>The problem</h4><p>{entry.problem}</p></div>
                <div><h4>The repair</h4><p>{entry.solution}</p></div>
              </div>
              <div className="docs-entry-links"><Link href={entry.href}>Try this lab <span aria-hidden="true">↗</span></Link><a href={references[entry.reference].url} target="_blank" rel="noopener noreferrer">{references[entry.reference].label} <span aria-hidden="true">↗</span></a></div>
            </article>)}
          </div>
        </section>)}
        <footer className="docs-footer"><p>The labs are deterministic teaching models. Use the linked references when designing or debugging real systems.</p><a href="#top">Back to top ↑</a></footer>
      </main>
    </div>
  </>;
}
