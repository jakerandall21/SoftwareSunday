import Link from "next/link";
import { Button } from "@/components/ui/button";

async function handleLogout() {
  "use server";
  const { getSession } = await import("@/lib/session");
  const session = await getSession();
  session.destroy();
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          <div className="flex items-center gap-6">
            <Link href="/admin/issues" className="font-semibold text-lg">
              Software Sunday
            </Link>
            <nav className="flex items-center gap-4 text-sm">
              <Link href="/admin/issues" className="text-muted-foreground hover:text-foreground transition-colors">
                Issues
              </Link>
              <Link href="/" className="text-muted-foreground hover:text-foreground transition-colors" target="_blank">
                View Site
              </Link>
            </nav>
          </div>
          <form action={handleLogout}>
            <Button variant="ghost" size="sm" type="submit">
              Logout
            </Button>
          </form>
        </div>
      </header>
      <main className="container mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
