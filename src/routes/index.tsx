import { createFileRoute } from "@tanstack/react-router";
import { PreLanding } from "@/components/landing/PreLanding";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "LeaveFix — Stop Guessing Why Users Leave" },
      {
        name: "description",
        content:
          "Manual exit emails get ignored. Checkbox surveys get fake clicks. You lose hours of work—and still have no clue why your revenue is leaking.",
      },
      { property: "og:title", content: "LeaveFix — Stop Guessing Why Users Leave" },
      {
        property: "og:description",
        content:
          "Manual exit emails get ignored. Checkbox surveys get fake clicks. You lose hours of work—and still have no clue why your revenue is leaking.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400..700;1,9..40,400..700&family=JetBrains+Mono:wght@500;600&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap",
      },
    ],
  }),
  component: PreLandingPage,
});

function PreLandingPage() {
  return <PreLanding />;
}
