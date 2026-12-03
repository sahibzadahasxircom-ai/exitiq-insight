import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useRef } from "react";
import { ArrowRight, BarChart3, Target, Database, Bot, Shield, Zap, CheckCircle2, Settings, FileText, BarChart2, Users, Lock, Zap as Lightning, MessageSquare, Lightbulb, Code, Globe, BookOpen, Sparkles, Heart, DollarSign, LayoutDashboard, TrendingUp, LineChart, Menu, X, Check, CreditCard, Play, Webhook, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Cell } from "recharts";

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const handlePlayClick = () => {
    if (videoRef.current) {
      setIsPlaying(true);
      videoRef.current.play();
    }
  };

  // Add custom styles for animations
  useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
      }
      @keyframes slideInLeft {
        from {
          opacity: 0;
          transform: translateX(-30px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes slideInRight {
        from {
          opacity: 0;
          transform: translateX(30px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
      @keyframes scaleIn {
        from {
          opacity: 0;
          transform: scale(0.9);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
      .animate-fade-in {
        animation: fadeIn 0.6s ease-out forwards;
      }
      .animate-slide-up {
        animation: fadeInUp 0.8s ease-out forwards;
      }
      .animate-slide-left {
        animation: slideInLeft 0.8s ease-out forwards;
      }
      .animate-slide-right {
        animation: slideInRight 0.8s ease-out forwards;
      }
      .animate-scale-in {
        animation: scaleIn 0.6s ease-out forwards;
      }
      .stagger-1 {
        animation-delay: 0.1s;
      }
      .stagger-2 {
        animation-delay: 0.2s;
      }
      .stagger-3 {
        animation-delay: 0.3s;
      }
      .stagger-4 {
        animation-delay: 0.4s;
      }
      .reveal {
        opacity: 0;
        transform: translateY(30px);
        transition: all 0.8s ease-out;
      }
      .reveal.visible {
        opacity: 1;
        transform: translateY(0);
      }
      .hover-lift {
        transition: transform 0.3s ease, box-shadow 0.3s ease;
      }
      .hover-lift:hover {
        transform: translateY(-4px);
        box-shadow: 0 12px 24px -8px rgba(0, 0, 0, 0.15);
      }
      .shadow-soft {
        box-shadow: 0 2px 8px -2px rgba(0, 0, 0, 0.08);
      }
      .shadow-3xl {
        box-shadow: 0 20px 40px -12px rgba(0, 0, 0, 0.25);
      }
    `;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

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
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg hover:bg-muted"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link to="/auth">
              <Button variant="ghost" size="sm" className="hidden md:inline-flex">Sign in</Button>
            </Link>
            <Link to="/auth">
              <Button size="sm">Get started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-border bg-background/95 backdrop-blur">
          <nav className="px-4 py-4 space-y-3">
            <a href="#how-it-works" className="block text-sm text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>
              How it works
            </a>
            <a href="#features" className="block text-sm text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>
              Features
            </a>
            <Link to="/pricing" className="block text-sm text-muted-foreground hover:text-foreground transition-colors" onClick={() => setMobileMenuOpen(false)}>
              Sign in
            </Link>
          </nav>
        </div>
      )}

      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Animated grid pattern background */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage: `
              linear-gradient(rgba(99, 102, 241, 0.03) 1px, transparent 1px),
              linear-gradient(90deg, rgba(99, 102, 241, 0.03) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px',
          }}
        />
        {/* Soft mesh gradient overlay */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            background: `
              radial-gradient(ellipse 80% 50% at 50% -20%, rgba(99, 102, 241, 0.15), transparent),
              radial-gradient(ellipse 60% 40% at 80% 50%, rgba(139, 92, 246, 0.1), transparent),
              radial-gradient(ellipse 60% 40% at 20% 80%, rgba(168, 85, 247, 0.08), transparent)
            `,
          }}
        />
        <div className="mx-auto max-w-7xl px-4 md:px-6 pt-20 md:pt-32 pb-12 md:pb-24">
          <div className="text-center">
            <div className="mx-auto mb-4 md:mb-6 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/50 backdrop-blur-sm px-3 md:px-4 py-1 md:py-1.5 text-xs md:text-sm font-medium text-muted-foreground shadow-soft animate-fade-in">
              <Sparkles className="h-3 w-3 text-primary" />
              AI-powered churn intelligence for modern SaaS
            </div>
            <h1 className="mx-auto max-w-4xl text-balance text-3xl md:text-4xl lg:text-[72px] font-semibold tracking-tight md:leading-[1.1] animate-slide-up">
              Understand why users leave. <span className="text-muted-foreground">Know what to fix.</span>
            </h1>
            <p className="mx-auto mt-4 md:mt-6 max-w-2xl text-balance text-base md:text-lg md:text-xl text-muted-foreground leading-relaxed animate-slide-up">
              Transform cancellations into customer intelligence. No surveys, no checkboxes. Just smart conversations that uncover why users leave.
            </p>
            <p className="mx-auto mt-4 md:mt-6 max-w-2xl text-balance text-base md:text-lg md:text-xl text-muted-foreground leading-relaxed animate-slide-up">
              AI-powered exit interviews that automatically uncover churn reasons, competitor insights, revenue risks, and product opportunities.
            </p>
            <div className="mt-8 md:mt-10 flex flex-wrap items-center justify-center gap-3 md:gap-4 animate-slide-up stagger-2">
              <Link to="/auth">
                <Button size="lg" className="gap-2 h-12 px-5 md:px-8 text-base hover-lift">
                  Get Started <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <button
                onClick={() => document.getElementById('demo-section')?.scrollIntoView({ behavior: 'smooth' })}
                className="h-12 px-5 md:px-8 text-base border border-border bg-background hover:bg-muted rounded-lg transition-colors"
              >
                Explore leaveesy
              </button>
            </div>
          </div>

          {/* Email pack animation */}
          <div id="demo-section" className="mx-auto mt-16 max-w-4xl animate-slide-up stagger-3">
            <div className="relative w-full aspect-video rounded-2xl border border-border bg-gradient-to-br from-blue-50 to-white shadow-2xl overflow-hidden">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex gap-4">
                  {/* Email pack 1 */}
                  <div className="w-16 h-12 bg-white rounded-lg shadow-lg border border-gray-200 flex items-center justify-center animate-bounce" style={{ animationDelay: '0s' }}>
                    <Mail className="h-6 w-6 text-blue-600" />
                  </div>
                  {/* Email pack 2 */}
                  <div className="w-16 h-12 bg-white rounded-lg shadow-lg border border-gray-200 flex items-center justify-center animate-bounce" style={{ animationDelay: '0.2s' }}>
                    <Mail className="h-6 w-6 text-blue-600" />
                  </div>
                  {/* Email pack 3 */}
                  <div className="w-16 h-12 bg-white rounded-lg shadow-lg border border-gray-200 flex items-center justify-center animate-bounce" style={{ animationDelay: '0.4s' }}>
                    <Mail className="h-6 w-6 text-blue-600" />
                  </div>
                </div>
                <div className="absolute bottom-8 text-center">
                  <p className="text-sm text-gray-600 font-medium">No surveys. Just smart conversations.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product Knowledge - First Section */}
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

          <div className="mt-12 md:mt-16 space-y-6">
            <div className="group">
              <div className="border border-border rounded-lg p-4 md:p-6 hover:border-border/80 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Globe className="h-5 w-5 text-foreground" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base md:text-lg font-semibold mb-1">Product Information</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Share your features, updates, and what's new in your product. leaveesy uses this to ask intelligent, relevant questions.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="group">
              <div className="border border-border rounded-lg p-4 md:p-6 hover:border-border/80 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <FileText className="h-5 w-5 text-foreground" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-base md:text-lg font-semibold mb-1">Product Knowledge</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Document your product capabilities, features, and use cases. leaveesy understands context and tailors questions accordingly.
                    </p>
                  </div>
                </div>
              </div>
            </div>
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
              Visual breakdown of churn causes with trend analysis to identify patterns.
            </p>
          </div>

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="border border-border rounded-lg p-4 md:p-6">
              <div className="flex items-center gap-3 mb-4 md:mb-6">
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-foreground" />
                </div>
                <h3 className="text-base md:text-lg font-semibold">Churn Causes</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4 md:mb-6">
                See exactly why customers cancel with visual breakdown by category, feature, and competitor.
              </p>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between text-xs md:text-sm mb-2">
                    <span className="text-foreground">Missing features</span>
                    <span className="text-muted-foreground">42%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-foreground rounded-full" style={{ width: '42%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs md:text-sm mb-2">
                    <span className="text-foreground">Pricing</span>
                    <span className="text-muted-foreground">23%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-foreground rounded-full" style={{ width: '23%' }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs md:text-sm mb-2">
                    <span className="text-foreground">Competitor</span>
                    <span className="text-muted-foreground">18%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-foreground rounded-full" style={{ width: '18%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-border rounded-lg p-4 md:p-6">
              <div className="flex items-center gap-3 mb-4 md:mb-6">
                <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                  <LineChart className="h-5 w-5 text-foreground" />
                </div>
                <h3 className="text-base md:text-lg font-semibold">Trend Analysis</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4 md:mb-6">
                Track churn trends over time to identify patterns and measure the impact of your fixes.
              </p>
              <div className="rounded-md bg-muted border border-border p-3 md:p-4">
                <div className="flex items-end gap-2 h-20 md:h-24">
                  <div className="flex-1 bg-muted-foreground/40 rounded-t" style={{ height: '40%' }} />
                  <div className="flex-1 bg-muted-foreground/40 rounded-t" style={{ height: '55%' }} />
                  <div className="flex-1 bg-muted-foreground/40 rounded-t" style={{ height: '45%' }} />
                  <div className="flex-1 bg-muted-foreground/40 rounded-t" style={{ height: '70%' }} />
                  <div className="flex-1 bg-muted-foreground/40 rounded-t" style={{ height: '60%' }} />
                  <div className="flex-1 bg-foreground rounded-t" style={{ height: '35%' }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Leaveesy AI Recommendations */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              leaveesy AI recommendations
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              AI-generated actions to reduce churn and improve retention based on real customer feedback.
            </p>
          </div>

          <div className="mt-12 md:mt-16 space-y-4">
            <div className="border border-border rounded-lg p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4 gap-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <Lightbulb className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h3 className="text-base md:text-lg font-semibold">Add cohort reporting</h3>
                    <p className="text-xs md:text-sm text-muted-foreground">HIGH IMPACT</p>
                  </div>
                </div>
                <div className="text-xs md:text-sm text-muted-foreground">
                  Reduce churn by 23%
                </div>
              </div>
              <p className="text-xs md:text-sm text-muted-foreground">
                Customers need to analyze user behavior by segments. This feature was mentioned in 23% of cancellations.
              </p>
            </div>

            <div className="border border-border rounded-lg p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4 gap-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <Lightbulb className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h3 className="text-base md:text-lg font-semibold">Viewer-tier pricing</h3>
                    <p className="text-xs md:text-sm text-muted-foreground">MEDIUM</p>
                  </div>
                </div>
                <div className="text-xs md:text-sm text-muted-foreground">
                  Save $12k/mo revenue
                </div>
              </div>
              <p className="text-xs md:text-sm text-muted-foreground">
                Introduce a lower-cost plan for read-only users. Could save $12k/mo in revenue.
              </p>
            </div>

            <div className="border border-border rounded-lg p-4 md:p-6">
              <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4 gap-2">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
                    <Lightbulb className="h-5 w-5 text-foreground" />
                  </div>
                  <div>
                    <h3 className="text-base md:text-lg font-semibold">Improve onboarding</h3>
                    <p className="text-xs md:text-sm text-muted-foreground">QUICK WIN</p>
                  </div>
                </div>
                <div className="text-xs md:text-sm text-muted-foreground">
                  Reduce churn by 18%
                </div>
              </div>
              <p className="text-xs md:text-sm text-muted-foreground">
                Simplify the setup process. 18% of users cited complexity as their primary reason for leaving.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Customize Your Flow - Real Pre-form Cards */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              Customize your flow
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              Professional pre-form templates that match your brand. Choose the perfect fit.
            </p>
          </div>

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Professional Style - Real Card */}
            <div className="border border-border rounded-xl overflow-hidden bg-card hover:shadow-xl transition-all duration-300 group">
              <div className="p-6 bg-gradient-to-br from-blue-50 to-white border-b border-blue-100">
                <div className="mb-4">
                  <div className="h-2 w-12 mx-auto mb-2 bg-blue-600 rounded"></div>
                  <div className="h-2 w-20 mx-auto mb-1 bg-gray-300 rounded"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-2 w-full bg-gray-200 rounded"></div>
                  <div className="h-2 w-3/4 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-2">Professional</h3>
                <p className="text-sm text-muted-foreground">Clean, corporate style with blue accents</p>
              </div>
            </div>

            {/* Casual Style - Real Card */}
            <div className="border border-border rounded-xl overflow-hidden bg-card hover:shadow-xl transition-all duration-300 group">
              <div className="p-6 bg-gradient-to-br from-purple-50 to-white border-b border-purple-100">
                <div className="mb-4">
                  <div className="h-2 w-12 mx-auto mb-2 bg-purple-600 rounded-full"></div>
                  <div className="h-2 w-20 mx-auto mb-1 bg-gray-300 rounded-full"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-2 w-full bg-gray-200 rounded-full"></div>
                  <div className="h-2 w-3/4 bg-gray-200 rounded-full"></div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-2">Casual</h3>
                <p className="text-sm text-muted-foreground">Friendly, approachable with purple gradients</p>
              </div>
            </div>

            {/* Minimal Style - Real Card */}
            <div className="border border-border rounded-xl overflow-hidden bg-card hover:shadow-xl transition-all duration-300 group">
              <div className="p-6 bg-gradient-to-br from-gray-50 to-white border-b border-gray-200">
                <div className="mb-4">
                  <div className="h-2 w-20 mx-auto mb-2 bg-gray-800 rounded-sm"></div>
                  <div className="h-2 w-16 mx-auto mb-1 bg-gray-400 rounded-sm"></div>
                </div>
                <div className="space-y-2">
                  <div className="h-2 w-full bg-gray-200 rounded-sm"></div>
                  <div className="h-2 w-3/4 bg-gray-200 rounded-sm"></div>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-2">Minimal</h3>
                <p className="text-sm text-muted-foreground">Simple, elegant with monochrome design</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Causes of Churn Extraction */}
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

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Zap className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold">AI Assistant Issues</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Context loss, weak memory, capability gaps in AI features
              </p>
              <div className="text-xs text-blue-600 font-medium">42% of cancellations</div>
            </div>

            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center">
                  <LayoutDashboard className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold">UI/UX Problems</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Complex workflows, confusing navigation, design issues
              </p>
              <div className="text-xs text-purple-600 font-medium">33% of cancellations</div>
            </div>

            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                  <Target className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold">Missing Features</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Functionality gaps, requested capabilities not available
              </p>
              <div className="text-xs text-green-600 font-medium">15% of cancellations</div>
            </div>

            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold">Pricing Concerns</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Cost too high, need for more flexible plans
              </p>
              <div className="text-xs text-amber-600 font-medium">10% of cancellations</div>
            </div>
          </div>
        </div>
      </section>



      {/* Dashboard Features */}
      <section className="border-t border-border bg-background">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              Dashboard: What to fix
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              Detailed analytics showing exactly what problems to solve with specific recommendations.
            </p>
          </div>

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold">Churn Analytics</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Visual breakdown of cancellation reasons with percentages and affected users
              </p>
            </div>

            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-green-100 flex items-center justify-center">
                  <LineChart className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold">Trend Analysis</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Track churn trends over time to identify patterns and measure impact
              </p>
            </div>

            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center">
                  <MessageSquare className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold">Users Voice</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Direct quotes and feedback from users explaining their reasons
              </p>
            </div>

            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-amber-100 flex items-center justify-center">
                  <Lightbulb className="h-6 w-6 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold">AI Recommendations</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Specific actionable fixes for each problem with expected impact
              </p>
            </div>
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
              Connect leaveesy to your product in minutes with simple setup options.
            </p>
          </div>

          <div className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-border rounded-xl p-6 bg-card hover:shadow-lg transition-shadow">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Zap className="h-6 w-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold">JavaScript Widget</h3>
              </div>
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
              <div className="flex items-center gap-3 mb-4">
                <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Webhook className="h-6 w-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold">Webhooks</h3>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Receive events from billing platforms - Stripe, Paddle, Chargebee, and more
              </p>
              <div className="rounded-md bg-muted border border-border p-3">
                <code className="text-xs text-foreground font-mono break-all">
                  POST /webhook/company-id
                </code>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="border-t border-border bg-background">
        <div className="mx-auto max-w-7xl px-4 md:px-6 py-16 md:py-24">
          <div className="mx-auto max-w-2xl text-center mb-12 md:mb-16">
            <h2 className="text-2xl md:text-3xl font-semibold tracking-tight md:text-4xl">
              Simple, transparent pricing
            </h2>
            <p className="mt-4 text-base md:text-lg text-muted-foreground">
              Choose the perfect plan for your business needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {/* Free Plan */}
            <div className="border border-border rounded-xl p-6 bg-card">
              <h3 className="text-lg font-semibold mb-2">Free</h3>
              <p className="text-sm text-muted-foreground mb-4">Perfect for getting started</p>
              <div className="mb-4">
                <span className="text-3xl font-bold">$0</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">5 interviews per month</p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Full access to all features</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Basic analytics</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Email support</span>
                </li>
              </ul>
              <Link to="/auth">
                <Button className="w-full" variant="outline">Get Started</Button>
              </Link>
            </div>

            {/* Starter Plan */}
            <div className="border-2 border-primary rounded-xl p-6 bg-card relative">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                Popular
              </div>
              <h3 className="text-lg font-semibold mb-2">Starter</h3>
              <p className="text-sm text-muted-foreground mb-4">For growing teams</p>
              <div className="mb-4">
                <span className="text-3xl font-bold">$27</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">75 interviews per month</p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Everything in Free</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Advanced analytics</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Priority email support</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Custom branding</span>
                </li>
              </ul>
              <Link to="/pricing">
                <Button className="w-full">Get Started</Button>
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="border border-border rounded-xl p-6 bg-card">
              <h3 className="text-lg font-semibold mb-2">Pro</h3>
              <p className="text-sm text-muted-foreground mb-4">For high volume needs</p>
              <div className="mb-4">
                <span className="text-3xl font-bold">$97</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">250 interviews per month</p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Everything in Starter</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>API access</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Webhook integrations</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Dedicated support</span>
                </li>
              </ul>
              <Link to="/pricing">
                <Button className="w-full">Get Started</Button>
              </Link>
            </div>

            {/* Custom Plan */}
            <div className="border border-border rounded-xl p-6 bg-card">
              <h3 className="text-lg font-semibold mb-2">Custom</h3>
              <p className="text-sm text-muted-foreground mb-4">For enterprise needs</p>
              <div className="mb-4">
                <span className="text-3xl font-bold">Custom</span>
              </div>
              <p className="text-sm text-muted-foreground mb-6">Unlimited interviews</p>
              <ul className="space-y-3 mb-6">
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Everything in Pro</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Custom integrations</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>SLA guarantee</span>
                </li>
                <li className="flex items-start gap-2 text-sm">
                  <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>Dedicated account manager</span>
                </li>
              </ul>
              <Button className="w-full" variant="outline" asChild>
                <Link to="/pricing">Contact Sales</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-border/60 bg-muted/30">
        <div className="mx-auto max-w-4xl px-4 md:px-6 py-16 md:py-32 text-center">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-semibold tracking-tight">
            Ready to understand your customers?
          </h2>
          <p className="mt-4 text-base md:text-lg text-muted-foreground">
            Start your free trial today. Turn every cancellation into actionable intelligence.
          </p>
          <div className="mt-8 md:mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to="/auth">
              <Button size="lg" className="gap-2 h-12 px-6 md:px-8 text-base">
                Start free trial <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link to="/exit-interview">
              <Button size="lg" variant="outline" className="h-12 px-6 md:px-8 text-base">
                See live demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-border/60">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-8 md:py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <img src="/leaveesy.png" alt="leaveesy" className="h-8 w-auto object-contain" />
              </div>
              <p className="text-sm text-muted-foreground">
                Customer exit interviews and churn intelligence for SaaS businesses.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/pricing" className="hover:text-foreground transition-colors">Pricing</Link></li>
                <li><Link to="/exit-interview" className="hover:text-foreground transition-colors">Demo</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/terms" className="hover:text-foreground transition-colors">Terms of Service</Link></li>
                <li><Link to="/privacy" className="hover:text-foreground transition-colors">Privacy Policy</Link></li>
                <li><Link to="/refund" className="hover:text-foreground transition-colors">Refund Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border pt-8 text-center text-xs md:text-sm text-muted-foreground">
            <p>© 2026 leaveesy. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Logo() {
  return (
    <img src="/leaveesy.png" alt="leaveesy" className="h-7 w-7 object-contain" />
  );
}

// Template Carousel Component
function TemplateCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const templates = [
    {
      name: "Professional",
      icon: FileText,
      desc: "Clean and minimal design for enterprise teams",
      questions: ["What made you decide to leave?", "What could we have done differently?", "Would you consider returning?"]
    },
    {
      name: "Conversational",
      icon: MessageSquare,
      desc: "Friendly chat-style for SaaS products",
      questions: ["Hey! Sorry to see you go. What happened?", "Got it. Anything else we should know?", "Thanks for your feedback!"]
    },
    {
      name: "Quick Survey",
      icon: Zap,
      desc: "Fast multi-choice for high-volume feedback",
      questions: ["Primary reason for leaving?", "How long did you use our product?", "Rate your overall experience"]
    },
    {
      name: "Detailed Analysis",
      icon: BarChart3,
      desc: "In-depth questions for product insights",
      questions: ["Which features did you use most?", "What was missing for your needs?", "How did we compare to alternatives?"]
    },
    {
      name: "Empathy Focus",
      icon: Heart,
      desc: "Personal approach for customer retention",
      questions: ["We're sorry to see you go. Can you tell us why?", "How can we make this right for you?", "What would make you stay?"]
    },
    {
      name: "AI-Powered",
      icon: Sparkles,
      desc: "Smart adaptive questions based on responses",
      questions: ["What specific feature wasn't working for you?", "Did you try our documentation for help?", "What would convince you to upgrade?"]
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % templates.length);
        setIsAnimating(false);
      }, 300);
    }, 4000);
    return () => clearInterval(interval);
  }, [templates.length]);

  const currentTemplate = templates[activeIndex];

  return (
    <div className="relative">
      <div className={`border border-border rounded-lg p-8 transition-all duration-300 ${isAnimating ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}>
        <div className="flex items-center gap-4 mb-6">
          <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
            <currentTemplate.icon className="h-6 w-6 text-foreground" />
          </div>
          <div>
            <h3 className="text-xl font-semibold">{currentTemplate.name}</h3>
            <p className="text-sm text-muted-foreground">{currentTemplate.desc}</p>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          {currentTemplate.questions.map((question, i) => (
            <div key={i} className="border border-border rounded-lg p-4 bg-muted/50">
              <div className="flex items-start gap-3">
                <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center text-xs font-semibold text-muted-foreground shrink-0">
                  {i + 1}
                </div>
                <p className="text-sm text-foreground">{question}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            {templates.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={`h-2 rounded-full transition-all ${i === activeIndex ? 'w-8 bg-foreground' : 'w-2 bg-muted'}`}
              />
            ))}
          </div>
          <span className="text-sm text-muted-foreground">
            {activeIndex + 1} of {templates.length}
          </span>
        </div>
      </div>
    </div>
  );
}

// Browser Frame Dashboard Component with Glassmorphic Design
function BrowserFrameDashboard() {
  const churnData = [
    { name: "Missing features", value: 42, color: "#6366f1" },
    { name: "Pricing", value: 23, color: "#8b5cf6" },
    { name: "Competitor", value: 18, color: "#a855f7" },
    { name: "Onboarding", value: 11, color: "#d946ef" },
  ];

  const customerVoice = [
    { quote: "The reporting wasn't flexible enough for my team", company: "Acme Corp", avatar: "A" },
    { quote: "Pricing scaled faster than our value", company: "TechStart", avatar: "T" },
    { quote: "Native Slack workflows on competitor", company: "DevFlow", avatar: "D" },
  ];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-background/50 backdrop-blur-xl shadow-2xl">
      {/* Browser Window Header */}
      <div className="flex items-center gap-2 border-b border-border/60 bg-card/80 px-4 py-3">
        <div className="flex gap-2">
          <div className="h-3 w-3 rounded-full bg-red-500/80" />
          <div className="h-3 w-3 rounded-full bg-yellow-500/80" />
          <div className="h-3 w-3 rounded-full bg-green-500/80" />
        </div>
        <div className="ml-4 flex-1 rounded-md bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">
          dashboard.leaveesy.com
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="bg-gradient-to-br from-slate-50/80 to-white/80 dark:from-slate-900/80 dark:to-slate-800/80 p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Churn Causes Chart */}
          <div className="rounded-2xl border border-border/50 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="h-5 w-5 text-primary" />
              <span className="font-semibold text-slate-900 dark:text-white">Churn Causes</span>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={churnData} margin={{ left: 0, right: 8, top: 4, bottom: 4 }}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} width={30} />
                <Tooltip contentStyle={{ background: "rgba(255,255,255,0.95)", border: "1px solid #e2e8f0", fontSize: 12, borderRadius: 12, boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
                <Bar dataKey="value" radius={[8, 8, 8, 8]}>
                  {churnData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Customer Voice */}
          <div className="rounded-2xl border border-border/50 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm p-6 shadow-lg">
            <div className="flex items-center gap-2 mb-4">
              <MessageSquare className="h-5 w-5 text-primary" />
              <span className="font-semibold text-slate-900 dark:text-white">Customer Voice</span>
            </div>
            <div className="space-y-3">
              {customerVoice.map((voice, i) => (
                <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gradient-to-r from-indigo-50/50 to-purple-50/50 dark:from-indigo-900/20 dark:to-purple-900/20 border border-indigo-100/50 dark:border-indigo-800/30">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 text-white font-semibold text-sm shadow-md">
                    {voice.avatar}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-slate-900 dark:text-white leading-relaxed">"{voice.quote}"</p>
                    <p className="text-xs text-slate-500 mt-1">{voice.company}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Interactive Feature Tour Component
function InteractiveFeatureTour() {
  const [activeTab, setActiveTab] = useState(0);
  const [isAutoRotating, setIsAutoRotating] = useState(true);

  const tabs = [
    {
      id: 0,
      title: "Product Knowledge",
      description: "Scrapes changelogs/docs seamlessly",
      icon: BookOpen,
      content: (
        <div className="h-full flex flex-col justify-center p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-xl">
              <Database className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-slate-900 dark:text-white">Knowledge Base</h3>
              <p className="text-sm text-slate-500">Auto-synced every 6 hours</p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="rounded-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-4 border border-border/50 shadow-lg">
              <div className="text-3xl font-bold text-primary">1,842</div>
              <div className="text-xs text-muted-foreground mt-1">Changelog entries</div>
            </div>
            <div className="rounded-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-4 border border-border/50 shadow-lg">
              <div className="text-3xl font-bold text-primary">89</div>
              <div className="text-xs text-muted-foreground mt-1">Documentation pages</div>
            </div>
            <div className="rounded-xl bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-4 border border-border/50 shadow-lg">
              <div className="text-3xl font-bold text-primary">247</div>
              <div className="text-xs text-muted-foreground mt-1">Features tracked</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 1,
      title: "Auto-Triggered Interviews",
      description: "Captures cancellation events via AI",
      icon: Bot,
      content: (
        <div className="h-full flex flex-col justify-center p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-xl">
              <Bot className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-slate-900 dark:text-white">AI Interviewer</h3>
              <p className="text-sm text-slate-500">Contextual conversations</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex gap-2">
              <img src="/leaveesy.png" alt="leaveesy" className="h-10 w-auto object-contain shrink-0" />
              <div className="flex-1 rounded-2xl rounded-tl-md bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-3 border border-border/50 shadow-lg text-sm">
                Sorry to see you go. What stopped working for you?
              </div>
            </div>
            <div className="flex gap-3 justify-end">
              <div className="flex-1 rounded-2xl rounded-tr-md bg-gradient-to-br from-slate-800 to-slate-900 text-white p-3 text-sm max-w-[80%] shadow-lg">
                The reporting wasn't flexible enough.
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 2,
      title: "Actionable Insights",
      description: "Extracts competitor & revenue risks",
      icon: Lightbulb,
      content: (
        <div className="h-full flex flex-col justify-center p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center shadow-xl">
              <Lightbulb className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-2xl font-semibold text-slate-900 dark:text-white">Smart Insights</h3>
              <p className="text-sm text-slate-500">AI-powered recommendations</p>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border border-red-100/50 dark:border-red-800/30 shadow-lg">
              <div className="px-2 py-1 rounded-lg bg-red-500 text-white text-xs font-bold shrink-0">HIGH</div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Add cohort reporting feature</p>
                <p className="text-xs text-slate-500 mt-1">Reduce churn by 23%</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 border border-yellow-100/50 dark:border-yellow-800/30 shadow-lg">
              <div className="px-2 py-1 rounded-lg bg-yellow-500 text-white text-xs font-bold shrink-0">MED</div>
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Introduce viewer-tier pricing</p>
                <p className="text-xs text-slate-500 mt-1">Save $12k/mo revenue</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
  ];

  useEffect(() => {
    if (!isAutoRotating) return;

    const interval = setInterval(() => {
      setActiveTab((prev) => (prev + 1) % tabs.length);
    }, 6000);

    return () => clearInterval(interval);
  }, [isAutoRotating, tabs.length]);

  const handleTabClick = (id: number) => {
    setActiveTab(id);
    setIsAutoRotating(false);
  };

  return (
    <section className="border-t border-border/60 bg-muted/30">
      <div className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-3xl text-center mb-16">
          <p className="text-sm font-medium text-primary">Interactive Tour</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">
            See leaveesy in action
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Explore how leaveesy transforms cancellations into intelligence
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
          {/* Left Panel - Timeline Tabs */}
          <div className="md:col-span-2 order-2 md:order-1">
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible pb-4 md:pb-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabClick(tab.id)}
                  className={`flex items-start gap-4 p-4 rounded-xl transition-all duration-300 text-left whitespace-nowrap ${
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground shadow-xl scale-[1.02]"
                      : "bg-card hover:bg-card/80 border border-border/60"
                  }`}
                >
                  <tab.icon className={`h-5 w-5 shrink-0 mt-0.5 ${activeTab === tab.id ? "text-primary-foreground" : "text-muted-foreground"}`} />
                  <div>
                    <h3 className={`font-semibold ${activeTab === tab.id ? "text-primary-foreground" : "text-foreground"}`}>
                      {tab.title}
                    </h3>
                    <p className={`text-sm mt-1 ${activeTab === tab.id ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                      {tab.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Right Panel - Stage */}
          <div className="md:col-span-3 order-1 md:order-2">
            <div className="relative h-[400px] md:h-[500px] rounded-2xl border border-border/60 bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-800 shadow-2xl overflow-hidden">
              <div
                key={activeTab}
                className="absolute inset-0 animate-fade-in-up"
              >
                {tabs[activeTab].content}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

