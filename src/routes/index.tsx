import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "leaveesy — Your software knows its features. Now it knows your customers." },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">leaveesy</h1>
        <p className="text-xl text-muted-foreground mb-8">Understand why users leave. Know what to fix.</p>
        <Link to="/auth">
          <button className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
            Get Started
          </button>
        </Link>
      </div>
    </div>
  );
}
