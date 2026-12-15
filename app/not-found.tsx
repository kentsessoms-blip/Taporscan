import Link from "next/link";
import { ArrowRight, Compass, MapPin, QrCode, Search } from "lucide-react";
import { Logo } from "@/components/logo";
import { buttonClasses, Card } from "@/components/ui/primitives";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-line">
        <div className="container flex h-16 items-center justify-between">
          <Logo />
          <Link href="/search" className={buttonClasses({ variant: "outline", size: "sm" })}><Search className="h-3.5 w-3.5" /> Search</Link>
        </div>
      </header>
      <main className="container flex flex-1 items-center justify-center py-16">
        <div className="max-w-2xl text-center">
          <p className="font-display text-7xl font-extrabold tracking-tight text-brand/15 sm:text-8xl">404</p>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">That page moved, closed, or never existed.</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted">The business may have changed its slug, the tag may have been retired, or the link has a typo. Try the directory instead.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/search" className={buttonClasses()}><Search className="h-4 w-4" /> Search businesses</Link>
            <Link href="/cities" className={buttonClasses({ variant: "outline" })}><MapPin className="h-4 w-4" /> Browse cities</Link>
          </div>
          <div className="mt-10 grid gap-3 text-left sm:grid-cols-3">
            <Card className="p-4">
              <Compass className="h-4 w-4 text-brand" />
              <p className="mt-2 text-xs font-bold text-foreground">Explore categories</p>
              <Link href="/categories" className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand">All categories <ArrowRight className="h-3 w-3" /></Link>
            </Card>
            <Card className="p-4">
              <QrCode className="h-4 w-4 text-brand" />
              <p className="mt-2 text-xs font-bold text-foreground">Digital cards and tags</p>
              <Link href="/how-reviews-work" className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand">See how the hub works <ArrowRight className="h-3 w-3" /></Link>
            </Card>
            <Card className="p-4">
              <Search className="h-4 w-4 text-brand" />
              <p className="mt-2 text-xs font-bold text-foreground">Claim a business</p>
              <Link href="/register" className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand">Create an account <ArrowRight className="h-3 w-3" /></Link>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
