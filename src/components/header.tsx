import Link from "next/link";

export function Header({ lab = false }: { lab?: boolean }) {
  return <header className="app-header">
    <Link href="/" className="brand"><span className="brand-icon" aria-hidden="true">⌁</span>SkillPatch</Link>
    <nav aria-label="Main navigation">
      <Link href="/labs">All labs</Link>
      <Link href="/docs">Field guide</Link>
      <Link href="/lab" aria-current={lab ? "page" : undefined}>Debugging lab</Link>
    </nav>
  </header>;
}
