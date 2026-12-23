import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Send, CheckCircle2, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { publicGetInterview, publicSendMessage, publicStartInterview, getCompanyBrandingBySessionId } from "@/lib/interview.functions";

export const Route = createFileRoute("/interview/$sessionId")({
  head: () => ({
    meta: [
      { title: "Conversation — LeaveFix" },
      { name: "description", content: "A short AI-guided conversation." },
    ],
  }),
  component: CustomerInterview,
});

function readableOnColor(hex: string): string {
  const m = hex.replace("#", "");
  const r = parseInt(m.substring(0, 2), 16) / 255;
  const g = parseInt(m.substring(2, 4), 16) / 255;
  const b = parseInt(m.substring(4, 6), 16) / 255;
  const lum = 0.299 * r + 0.587 * g + 0.114 * b;
  return lum > 0.6 ? "#111827" : "#ffffff";
}

function CustomerInterview() {
  const { sessionId } = Route.useParams();
  console.log("CustomerInterview component mounted with sessionId:", sessionId);
  
  const getFn = useServerFn(publicGetInterview);
  const startFn = useServerFn(publicStartInterview);
  const sendFn = useServerFn(publicSendMessage);
  const getCompanyFn = useServerFn(getCompanyBrandingBySessionId);
  const qc = useQueryClient();

  // Fetch company branding using server function
  const { data: company } = useQuery({
    queryKey: ["company-branding", sessionId],
    queryFn: () => getCompanyFn({ data: { sessionId } }),
  });

  const { data, isLoading, error } = useQuery({
    queryKey: ["public-interview", sessionId],
    queryFn: () => getFn({ data: { sessionId } }),
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (data && data.messages.length === 0 && data.session.interview_status === "active") {
      startFn({ data: { sessionId } }).then(() => {
        qc.invalidateQueries({ queryKey: ["public-interview", sessionId] });
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.session.id]);

  const send = useMutation({
    mutationFn: (content: string) => sendFn({ data: { sessionId, content } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["public-interview", sessionId] }),
  });

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [data?.messages.length, isTyping]);

  // Reset typing state when data updates
  useEffect(() => {
    if (data && data.messages.length > 0) {
      setIsTyping(false);
    }
  }, [data?.messages.length]);

  if (isLoading) return <CenterMessage text="Loading conversation…" />;
  if (error || !data) return <CenterMessage text="This conversation link is invalid or has been removed." />;

  const { session, messages } = data;
  const status = session.interview_status;
  const done = status === "completed" || status === "abandoned";
  
  const brandColor = company?.brand_color || "#2563eb";
  const companyName = company?.company_name || "Your Company";
  const companyLogo = company?.company_logo;

  // Interview page customization (Workspace → Interview Page)
  const accent = company?.interview_accent_color || brandColor;
  const bgStyle = company?.interview_bg_style || "light";
  const bubbleColor = company?.interview_bubble_color || "";
  const isDark = bgStyle === "dark";
  const pageBgClass = isDark ? "bg-[#171717]" : "bg-background";
  const pageStyle: CSSProperties =
    bgStyle === "tint"
      ? { background: `linear-gradient(160deg, ${accent}26 0%, #ffffff 55%, ${accent}1f 100%)` }
      : {};
  const textMain = isDark ? "text-neutral-100" : "text-foreground";
  const textMuted = isDark ? "text-neutral-400" : "text-muted-foreground";
  const cardBg = isDark ? "bg-neutral-800" : "bg-card";
  const borderCol = isDark ? "border-neutral-700" : "border-border";
  const placeholderClass = isDark ? "placeholder:text-neutral-500" : "placeholder:text-muted-foreground";
  const bubbleTextColor = bubbleColor ? readableOnColor(bubbleColor) : "";

  function handleSend() {
    const v = input.trim();
    if (!v || send.isPending || done) return;
    setInput("");
    setIsTyping(true);
    send.mutate(v);
  }

  return (
    <div className={`flex min-h-screen flex-col ${pageBgClass} ${textMain}`} style={pageStyle}>
      <header className={`border-b ${borderCol} ${isDark ? "bg-[#171717]/90" : "bg-background/90"} backdrop-blur`}>
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            {companyLogo ? (
              <img src={companyLogo} alt={companyName} className="h-8 w-8 object-contain rounded-full" />
            ) : (
              <div 
                className="h-8 w-8 rounded-full flex items-center justify-center text-white font-bold text-sm"
                style={{ backgroundColor: accent }}
              >
                {companyName?.charAt(0).toUpperCase() || "E"}
              </div>
            )}
            <span className="font-semibold">{companyName}</span>
          </div>
          <span className={`text-[11px] ${textMuted}`}>Confidential conversation</span>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-4 py-10">
          {done ? (
            <EndState accent={accent} textClass={textMain} mutedClass={textMuted} />
          ) : (
            <div className="space-y-6">
              {messages.length === 0 && <Typing companyName={companyName} accent={accent} mutedClass={textMuted} dotClass={isDark ? "bg-neutral-500" : "bg-muted-foreground/70"} />}
              {messages.map((m) => (
                <Bubble
                  key={m.id}
                  role={m.role as "assistant" | "user"}
                  text={m.message_content}
                  companyName={companyName}
                  accent={accent}
                  textClass={textMain}
                  bubbleColor={bubbleColor}
                  bubbleTextColor={bubbleTextColor}
                />
              ))}
              {(isTyping || send.isPending) && <Typing companyName={companyName} accent={accent} mutedClass={textMuted} dotClass={isDark ? "bg-neutral-500" : "bg-muted-foreground/70"} />}
            </div>
          )}
        </div>
      </div>

      {!done && (
        <div className={`border-t ${borderCol} ${isDark ? "bg-[#171717]" : "bg-background"}`}>
          <div className="mx-auto max-w-3xl px-4 py-4">
            <div className={`flex items-end gap-2 rounded-2xl border ${borderCol} ${cardBg} p-2 shadow-soft focus-within:border-foreground/30 focus-within:ring-2 focus-within:ring-foreground/10`}>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                rows={1}
                placeholder="Type your response…"
                disabled={isTyping || send.isPending}
                className={`max-h-40 min-h-[40px] w-full resize-none bg-transparent px-3 py-2 text-sm outline-none ${textMain} ${placeholderClass} disabled:opacity-60`}
              />
              <Button
                size="icon"
                onClick={handleSend}
                disabled={!input.trim() || isTyping || send.isPending}
                aria-label="Send"
                className="h-9 w-9 shrink-0 rounded-xl"
                style={{ backgroundColor: accent, color: "#ffffff" }}
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className={`mt-2 px-1 text-[11px] ${textMuted}`}>
              Your response is confidential and only shared with the product team.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function Bubble({
  role,
  text,
  companyName,
  accent,
  textClass,
  bubbleColor,
  bubbleTextColor,
}: {
  role: "assistant" | "user";
  text: string;
  companyName?: string;
  accent: string;
  textClass: string;
  bubbleColor: string;
  bubbleTextColor: string;
}) {
  if (role === "assistant") {
    return (
      <div className="animate-fade-in">
        <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: accent }}>{companyName || "Team"}</p>
        <p className={`mt-1.5 max-w-2xl whitespace-pre-wrap text-base leading-relaxed ${textClass}`}>{text}</p>
      </div>
    );
  }
  return (
    <div className="flex animate-fade-in justify-end">
      <div
        className={`max-w-[80%] whitespace-pre-wrap rounded-2xl rounded-tr-md px-4 py-2.5 text-sm leading-relaxed shadow-soft ${
          bubbleColor ? "" : "bg-foreground text-background"
        }`}
        style={bubbleColor ? { backgroundColor: bubbleColor, color: bubbleTextColor } : undefined}
      >
        {text}
      </div>
    </div>
  );
}

function Typing({
  companyName,
  accent,
  mutedClass,
  dotClass,
}: {
  companyName?: string;
  accent: string;
  mutedClass: string;
  dotClass: string;
}) {
  return (
    <div className="animate-fade-in">
      <p className="text-[11px] font-medium uppercase tracking-wider" style={{ color: accent }}>{companyName || "Team"}</p>
      <div className="mt-2 flex items-center gap-1.5">
        <Dot delay="0ms" dotClass={dotClass} /><Dot delay="150ms" dotClass={dotClass} /><Dot delay="300ms" dotClass={dotClass} />
      </div>
    </div>
  );
}

function Dot({ delay, dotClass }: { delay: string; dotClass: string }) {
  return (
    <span
      className={`h-1.5 w-1.5 animate-bounce rounded-full ${dotClass}`}
      style={{ animationDelay: delay, animationDuration: "1s" }}
    />
  );
}

function EndState({ accent, textClass, mutedClass }: { accent: string; textClass: string; mutedClass: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center animate-fade-in">
      <div
        className="flex h-14 w-14 items-center justify-center rounded-full"
        style={{ backgroundColor: `${accent}1a`, color: accent }}
      >
        <CheckCircle2 className="h-7 w-7" />
      </div>
      <h1 className={`mt-6 text-2xl font-semibold tracking-tight ${textClass}`}>Thank you for your feedback</h1>
      <p className={`mt-2 max-w-md text-sm ${mutedClass}`}>
        Your response has been recorded and will help the team improve the product.
      </p>
      <Link to="/" className="mt-8">
        <Button
          variant="outline"
          className="gap-2"
          style={{ borderColor: accent, color: accent }}
        >
          <ArrowLeft className="h-4 w-4" /> Return home
        </Button>
      </Link>
    </div>
  );
}

function CenterMessage({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <p className="text-sm text-muted-foreground">{text}</p>
    </div>
  );
}

