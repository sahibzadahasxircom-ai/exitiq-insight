import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Play } from "lucide-react";

export const Route = createFileRoute("/landing")({
  head: () => ({
    meta: [
      { title: "LeaveFix — Your software knows its features. Now it knows your customers." },
      {
        name: "description",
        content:
          "LeaveFix reads your changelogs, understands your product, and asks customers the right questions. Turn every cancellation into actionable intelligence with AI-powered exit interviews.",
      },
      { property: "og:title", content: "LeaveFix — AI-powered churn intelligence for modern SaaS" },
      {
        property: "og:description",
        content:
          "Your software knows its features. Now it knows your customers. LeaveFix learns your product and asks intelligent questions to uncover churn reasons, competitor insights, and revenue risks.",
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
            <img src="/leaveesy.png" alt="LeaveFix" className="h-8 w-auto object-contain md:h-12" />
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
              Forget post-churn emails and boring cancellation surveys. Embed LeaveFix exit interviews directly into your cancel flow to uncover why users leave, who they're switching to, and how to win them back.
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

      {/* How LeaveFix Works */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              How LeaveFix Works?
            </h2>
          </div>
          <div className="flex justify-center">
            <div className="relative rounded-lg border border-border shadow-lg overflow-hidden max-w-3xl w-full aspect-video bg-gray-900">
              <video
                src="/leaveesy-demo.mp4"
                controls
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Product Knowledge */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              LeaveFix knows your product
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              Provide your product knowledge and what's new. LeaveFix asks relevant questions based on this information.
            </p>
          </div>
          <div className="flex justify-center">
            <img
              src="/screenshots/product-knowledge.png"
              alt="Product Knowledge Interface"
              className="rounded-lg border border-border shadow-lg max-w-2xl w-full"
            />
          </div>
        </div>
      </section>

      {/* Customize Your Flow */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              Customize your flow
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              Match your brand with custom pre-forms. Add your logo, choose colors, and personalize the experience.
            </p>
          </div>
          <div className="flex justify-center">
            <img
              src="/screenshots/customize-flow.png"
              alt="Customize Your Flow"
              className="rounded-lg border border-border shadow-lg max-w-2xl w-full"
            />
          </div>
        </div>
      </section>

      {/* Extract Causes of Churn */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              Extract causes of churn
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              AI analyzes conversations to identify specific problems like missing features, pricing issues, UI/UX problems, and more.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <img
              src="/screenshots/dashboard-overview.png"
              alt="Dashboard Overview"
              className="rounded-lg border border-border shadow-lg w-full"
            />
            <img
              src="/screenshots/dashboard-cancellations.png"
              alt="Dashboard Cancellations"
              className="rounded-lg border border-border shadow-lg w-full"
            />
          </div>
        </div>
      </section>

      {/* Cancellation Interviews */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              Cancellation interviews
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              View detailed conversations with users who cancelled. Read their actual messages and understand their reasons.
            </p>
          </div>
          <div className="flex justify-center">
            <img
              src="/screenshots/cancellations-list.png"
              alt="Cancellation Interviews"
              className="rounded-lg border border-border shadow-lg max-w-2xl w-full"
            />
          </div>
        </div>
      </section>

      {/* Know What to Fix */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              Know what to fix
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              Get AI-powered recommendations based on user feedback. Prioritize improvements that will have the biggest impact.
            </p>
          </div>
          <div className="flex justify-center">
            <img
              src="/screenshots/dashboard-recommendations.png"
              alt="Dashboard Recommendations"
              className="rounded-lg border border-border shadow-lg max-w-2xl w-full"
            />
          </div>
        </div>
      </section>

      {/* Integrations */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              Easy integrations
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              Connect LeaveFix to your product in minutes with simple setup options.
            </p>
          </div>

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold mb-2">JavaScript Widget</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Track button clicks automatically - Sign Out, Cancel Subscription, Delete Account
              </p>
              <div className="rounded-md bg-muted border border-border p-3">
                <code className="text-xs text-foreground font-mono break-all">
                  &lt;script src="/widget.js"&gt;&lt;/script&gt;
                </code>
              </div>
            </div>

            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold mb-2">Webhooks</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Send events from your backend when users cancel or delete accounts
              </p>
              <div className="rounded-md bg-muted border border-border p-3">
                <code className="text-xs text-foreground font-mono break-all">
                  POST /api/webhook
                </code>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              Start free, upgrade as you grow. No hidden fees.
            </p>
          </div>

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold mb-2">Free</h3>
              <div className="text-3xl font-bold mb-4">$0</div>
              <p className="text-sm text-muted-foreground mb-4">5 interviews/month</p>
              <Link to="/auth">
                <Button className="w-full">Get started</Button>
              </Link>
            </div>

            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold mb-2">Starter</h3>
              <div className="text-3xl font-bold mb-4">$27<span className="text-sm font-normal text-muted-foreground">/mo</span></div>
              <p className="text-sm text-muted-foreground mb-4">75 interviews/month</p>
              <Link to="/pricing">
                <Button className="w-full">Subscribe</Button>
              </Link>
            </div>

            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <h3 className="text-lg font-semibold mb-2">Pro</h3>
              <div className="text-3xl font-bold mb-4">$97<span className="text-sm font-normal text-muted-foreground">/mo</span></div>
              <p className="text-sm text-muted-foreground mb-4">250 interviews/month</p>
              <Link to="/pricing">
                <Button className="w-full">Subscribe</Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-muted-foreground">
              © 2026 LeaveFix. All rights reserved.
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <a href="/privacy" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="/terms" className="hover:text-foreground transition-colors">Terms</a>
              <a href="/refund" className="hover:text-foreground transition-colors">Refund Policy</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
