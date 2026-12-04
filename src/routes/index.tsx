import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "leaveesy — Your software knows its features. Now it knows your customers." },
      {
        name: "description",
        content:
          "leaveesy reads your changelogs, understands your product, and asks customers the right questions. Turn every cancellation into actionable intelligence with AI-powered exit interviews.",
      },
      { property: "og:title", content: "leaveesy — AI-powered churn intelligence for modern SaaS" },
      {
        property: "og:description",
        content:
          "Your software knows its features. Now it knows your customers. leaveesy learns your product and asks intelligent questions to uncover churn reasons, competitor insights, and revenue risks.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Nav */}
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 md:px-6">
          <Link to="/" className="flex items-center gap-2">
            <img src="/leaveesy.png" alt="leaveesy" className="h-8 w-auto object-contain md:h-32" />
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it works</a>
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="hidden md:inline-flex">Sign in</Button>
            </Link>
            <Link to="/auth">
              <Button size="sm">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section>
        <div className="mx-auto max-w-7xl px-4 md:px-6 pt-20 md:pt-32 pb-12 md:pb-24">
          <div className="text-center">
            <h1 className="mx-auto max-w-4xl text-balance text-3xl md:text-4xl lg:text-[72px] font-semibold tracking-tight md:leading-[1.1]">
              Understand why users leave. <span className="text-muted-foreground">Know what to fix.</span>
            </h1>
            <p className="mx-auto mt-4 md:mt-6 max-w-2xl text-balance text-base md:text-lg md:text-xl text-muted-foreground leading-relaxed">
              Transform cancellations into customer intelligence. No surveys, no checkboxes. Just smart conversations that uncover why users leave.
            </p>
            <div className="mt-8 md:mt-10 flex flex-wrap items-center justify-center gap-3 md:gap-4">
              <Link to="/auth">
                <Button size="lg" className="h-12 px-5 md:px-8 text-base">
                  Get Started
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Product Knowledge */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              leaveesy knows your product
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              Provide your product knowledge and what's new. leaveesy asks relevant questions based on this information.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2026 leaveesy. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <a href="/privacy" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="/terms" className="hover:text-foreground transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
