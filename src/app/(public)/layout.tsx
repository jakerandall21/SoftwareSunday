import Link from "next/link";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <Link href="/" className="font-bold text-lg">
            Software Sunday
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/issues" className="text-muted-foreground hover:text-foreground transition-colors">
              Archive
            </Link>
          </nav>
        </div>
      </header>
      <main className="container mx-auto max-w-4xl px-4 py-8">{children}</main>
      <footer className="border-t py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          Software Sunday &mdash; A weekly issue for software and AI investors
        </div>
      </footer>
    </div>
  );
}
