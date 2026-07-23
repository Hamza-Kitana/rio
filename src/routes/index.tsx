import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import heroImg from "@/assets/reo-hero.jpg";
import bgImg from "@/assets/reo-bg.jpg";
import logoImg from "@/assets/reo-logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "REO — Kick Streamer | البث المباشر" },
      {
        name: "description",
        content:
          "الموقع الرسمي للستريمر ريو (xrreo) على منصة Kick. تابع البث المباشر، السوشيال ميديا، وأحدث الأخبار.",
      },
      { property: "og:title", content: "REO — Kick Streamer" },
      {
        property: "og:description",
        content: "الستريمر ريو على Kick — بث مباشر، ألعاب، وأجواء خرافية.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "REO — Kick Streamer" },
      {
        name: "twitter:description",
        content: "الستريمر ريو على Kick — بث مباشر، ألعاب، وأجواء خرافية.",
      },
    ],
  }),
  component: Index,
});

type LiveStatus = "loading" | "live" | "offline";

interface KickInfo {
  status: LiveStatus;
  viewers?: number;
  title?: string;
  category?: string;
  thumbnail?: string;
}

function useKickStatus(user: string) {
  const [info, setInfo] = useState<KickInfo>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    const fetchIt = async () => {
      try {
        const res = await fetch(`https://kick.com/api/v2/channels/${user}`);
        if (!res.ok) throw new Error("bad");
        const data = await res.json();
        if (cancelled) return;
        const live = data?.livestream;
        if (live) {
          setInfo({
            status: "live",
            viewers: live.viewer_count,
            title: live.session_title,
            category: live.categories?.[0]?.name,
            thumbnail: live.thumbnail?.url,
          });
        } else {
          setInfo({ status: "offline" });
        }
      } catch {
        if (!cancelled) setInfo({ status: "offline" });
      }
    };
    fetchIt();
    const id = setInterval(fetchIt, 60_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [user]);

  return info;
}

function useReveal() {
  useEffect(() => {
    const els = document.querySelectorAll<HTMLElement>(".reveal");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add("in-view");
        });
      },
      { threshold: 0.15 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
}

function useParallax() {
  const [y, setY] = useState(0);
  useEffect(() => {
    const on = () => setY(window.scrollY);
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return y;
}

function Index() {
  const kick = useKickStatus("xrreo");
  const scrollY = useParallax();
  useReveal();

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-background text-foreground" dir="rtl">
      <AnimatedBackground scrollY={scrollY} />
      <Nav kick={kick} />
      <Hero scrollY={scrollY} kick={kick} />
      <Marquee />
      <LiveSection kick={kick} />
      <About />
      <Socials />
      <Footer />
    </div>
  );
}

function AnimatedBackground({ scrollY }: { scrollY: number }) {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage: `url(${bgImg})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          transform: `translateY(${scrollY * 0.3}px) scale(1.1)`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/70 to-background" />
      <div
        className="cyber-grid absolute inset-0 opacity-40"
        style={{ transform: `translateY(${scrollY * 0.15}px)` }}
      />
      <div
        className="orb"
        style={{
          top: "10%",
          left: "10%",
          width: 400,
          height: 400,
          background: "var(--neon-green)",
        }}
      />
      <div
        className="orb"
        style={{
          top: "40%",
          right: "5%",
          width: 500,
          height: 500,
          background: "var(--neon-purple)",
          animationDelay: "-4s",
        }}
      />
      <div
        className="orb"
        style={{
          bottom: "10%",
          left: "30%",
          width: 350,
          height: 350,
          background: "var(--neon-cyan)",
          animationDelay: "-8s",
        }}
      />
    </div>
  );
}

function Nav({ kick }: { kick: KickInfo }) {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 glass">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <div className="flex items-center gap-3">
          <img src={logoImg} alt="Reo" className="h-10 w-10 spin-slow" />
          <span className="font-display text-xl font-black tracking-widest text-gradient-neon">
            xRREO
          </span>
        </div>
        <div className="hidden items-center gap-8 md:flex">
          <a href="#live" className="text-sm font-semibold hover:text-neon-green transition">
            البث
          </a>
          <a href="#about" className="text-sm font-semibold hover:text-neon-green transition">
            عن ريو
          </a>
          <a href="#socials" className="text-sm font-semibold hover:text-neon-green transition">
            تابعني
          </a>
        </div>
        <a
          href="https://kick.com/xrreo"
          target="_blank"
          rel="noreferrer"
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold uppercase tracking-widest ${
            kick.status === "live"
              ? "bg-destructive text-destructive-foreground pulse-live"
              : "border border-border bg-card/50 text-muted-foreground"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${kick.status === "live" ? "bg-white" : "bg-muted-foreground"}`} />
          {kick.status === "live" ? "مباشر الآن" : kick.status === "loading" ? "..." : "مسكّر"}
        </a>
      </div>
    </nav>
  );
}

function Hero({ scrollY, kick }: { scrollY: number; kick: KickInfo }) {
  return (
    <section className="relative z-10 flex min-h-screen items-center justify-center px-6 pt-24 scanlines">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 md:grid-cols-2">
        <div
          className="order-2 md:order-1"
          style={{ transform: `translateY(${scrollY * -0.15}px)` }}
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-card/50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-neon-green">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
            Kick Streamer
          </div>
          <h1 className="glitch font-display text-6xl font-black leading-none tracking-tight md:text-8xl lg:text-9xl">
            <span className="text-gradient-neon">REO</span>
          </h1>
          <p className="mt-6 max-w-md text-lg text-muted-foreground md:text-xl">
            أهلاً بيك بعالم <span className="font-bold text-neon-green">ريو</span> — ألعاب،
            ضحك، وأجواء خرافية كل يوم على منصة Kick. اربط حزامك و انضم للعائلة.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="https://kick.com/xrreo"
              target="_blank"
              rel="noreferrer"
              className="group relative overflow-hidden rounded-lg bg-gradient-neon px-8 py-4 text-sm font-bold uppercase tracking-widest text-primary-foreground shadow-neon transition hover:scale-105"
            >
              <span className="relative z-10">شاهد البث الآن</span>
            </a>
            <a
              href="#socials"
              className="rounded-lg border border-primary/50 bg-card/40 px-8 py-4 text-sm font-bold uppercase tracking-widest text-neon-green backdrop-blur transition hover:bg-primary/10"
            >
              تابعني
            </a>
          </div>

          <div className="mt-10 flex flex-wrap gap-6">
            <Stat label="المنصة" value="KICK" />
            <Stat label="الحالة" value={kick.status === "live" ? "LIVE" : "OFFLINE"} live={kick.status === "live"} />
            <Stat label="اليوزر" value="@xrreo" />
          </div>
        </div>

        <div className="relative order-1 md:order-2">
          <div className="absolute -inset-8 bg-gradient-neon opacity-30 blur-3xl" />
          <div
            className="relative overflow-hidden rounded-3xl border-2 border-primary/40 shadow-neon"
            style={{ transform: `translateY(${scrollY * -0.25}px) rotate(${scrollY * 0.02}deg)` }}
          >
            <img
              src={heroImg}
              alt="Reo"
              width={1280}
              height={1600}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
              <div className="glass rounded-full px-4 py-2 text-xs font-bold uppercase tracking-widest">
                @xrreeoo
              </div>
              {kick.status === "live" && (
                <div className="flex items-center gap-2 rounded-full bg-destructive px-3 py-1.5 text-xs font-bold text-white pulse-live">
                  <span className="h-2 w-2 rounded-full bg-white" /> LIVE
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce text-xs font-bold uppercase tracking-widest text-neon-green">
        ↓ اسحب للأسفل ↓
      </div>
    </section>
  );
}

function Stat({ label, value, live }: { label: string; value: string; live?: boolean }) {
  return (
    <div className="flex flex-col">
      <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
      <span
        className={`font-display text-2xl font-black ${
          live ? "text-destructive glow-text" : "text-gradient-neon"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function Marquee() {
  const items = ["KICK.COM/XRREO", "★", "LIVE STREAMS", "★", "GAMING", "★", "COMMUNITY", "★", "REO", "★"];
  const full = [...items, ...items, ...items, ...items];
  return (
    <div className="relative z-10 overflow-hidden border-y border-primary/30 bg-card/30 py-4 backdrop-blur">
      <div className="marquee-track flex whitespace-nowrap">
        {full.map((t, i) => (
          <span
            key={i}
            className="mx-6 font-display text-2xl font-black text-gradient-neon"
          >
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function LiveSection({ kick }: { kick: KickInfo }) {
  return (
    <section id="live" className="relative z-10 py-20 md:py-28">
      <div className="reveal mb-10 px-6 text-center md:mb-14">
        <div className="mb-3 text-xs font-bold uppercase tracking-widest text-neon-purple">
          البث المباشر
        </div>
        <h2 className="font-display text-5xl font-black md:text-7xl">
          <span className="text-gradient-neon">LIVE STATUS</span>
        </h2>
      </div>

      {/* Full-bleed band: edge to edge */}
      <div className="reveal relative w-full border-y border-primary/30 bg-card/25 backdrop-blur-md">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-l from-primary/5 via-transparent to-secondary/10" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[var(--neon-green)] to-transparent opacity-70" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-l from-transparent via-[var(--neon-purple)] to-transparent opacity-70" />

        <div className="relative grid w-full grid-cols-1 lg:grid-cols-12 lg:items-stretch">
          {/* Info panel */}
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:col-span-5 lg:px-12 xl:px-16 lg:py-16">
            <div
              className={`inline-flex w-fit items-center gap-3 rounded-full px-5 py-2 text-sm font-bold uppercase tracking-widest ${
                kick.status === "live"
                  ? "bg-destructive text-white pulse-live"
                  : "border border-border bg-card/60 text-muted-foreground"
              }`}
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  kick.status === "live" ? "bg-white" : "bg-muted-foreground"
                }`}
              />
              {kick.status === "live"
                ? "البث مفتوح الآن"
                : kick.status === "loading"
                  ? "جاري التحقق..."
                  : "البث مسكّر حالياً"}
            </div>

            <h3 className="mt-6 font-display text-3xl font-black leading-tight md:text-4xl xl:text-5xl">
              {kick.status === "live" ? (
                <span className="text-gradient-neon">{kick.title || "REO IS LIVE"}</span>
              ) : (
                <span className="text-foreground">شكراً على المتابعة ❤</span>
              )}
            </h3>

            {kick.status === "live" && (
              <div className="mt-5 flex flex-wrap gap-3 text-sm">
                {kick.category && (
                  <span className="border border-primary/40 bg-background/40 px-4 py-1.5 font-semibold text-neon-green">
                    🎮 {kick.category}
                  </span>
                )}
                {kick.viewers !== undefined && (
                  <span className="border border-secondary/40 bg-background/40 px-4 py-1.5 font-semibold text-neon-purple">
                    👥 {kick.viewers.toLocaleString()} مشاهد
                  </span>
                )}
              </div>
            )}

            {kick.status !== "live" && (
              <p className="mt-4 max-w-md text-muted-foreground">
                البث مسكّر حالياً. تابعني على Kick عشان يوصلك إشعار أول ما أفتح.
              </p>
            )}

            <a
              href="https://kick.com/xrreo"
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex w-fit items-center gap-2 bg-gradient-neon px-8 py-4 text-sm font-bold uppercase tracking-widest text-primary-foreground shadow-neon transition hover:scale-105"
            >
              افتح Kick →
            </a>
          </div>

          {/* Player — stretches to the outer edge */}
          <div className="relative lg:col-span-7">
            <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-neon opacity-20 blur-3xl lg:opacity-30" />
            <div className="relative aspect-video w-full overflow-hidden border-t border-primary/40 bg-black shadow-neon lg:aspect-auto lg:h-full lg:min-h-[420px] lg:border-t-0 lg:border-s">
              <iframe
                src="https://player.kick.com/xrreo?autoplay=false&muted=true"
                title="Reo Kick Stream"
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
                frameBorder={0}
                className="absolute inset-0 h-full w-full"
              />
              {kick.status === "live" && (
                <div className="pointer-events-none absolute left-4 top-4 z-10 flex items-center gap-2 bg-destructive px-3 py-1.5 text-xs font-bold text-white pulse-live">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />
                  LIVE
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  const highlights = [
    {
      title: "بث يومي",
      text: "كل يوم فتحة جديدة — ألعاب، تحديات، وضحك ما بينقطع.",
    },
    {
      title: "تفاعل حقيقي",
      text: "الشات مش ديكور. ريو بيرد، بيضحك، وبيخلي الكل جزء من البث.",
    },
    {
      title: "مجتمع واحد",
      text: "مش متابعين بس — عائلة. جو دافي وطاقة ما بتوقف.",
    },
  ];

  return (
    <section id="about" className="relative z-10 py-24 md:py-32">
      {/* Visible neon divider between sections */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[var(--neon-green)] to-transparent opacity-80" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-primary/10 to-transparent" />

      <div className="mx-auto max-w-6xl px-6">
        <div className="reveal mb-14 max-w-3xl">
          <div className="mb-4 text-xs font-bold uppercase tracking-[0.35em] text-neon-purple">
            WHO IS REO
          </div>
          <h2 className="font-display text-5xl font-black leading-none md:text-7xl">
            <span className="text-gradient-neon">مين ريو؟</span>
          </h2>
          <div className="mt-6 h-1 w-24 bg-gradient-neon" />
        </div>

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Portrait */}
          <div className="reveal relative lg:col-span-5">
            <div className="absolute -inset-4 bg-gradient-neon opacity-25 blur-3xl" />
            <div className="relative overflow-hidden border border-primary/40 shadow-neon">
              <img
                src={heroImg}
                alt="ريو"
                width={1280}
                height={1600}
                className="aspect-[4/5] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6">
                <div className="font-display text-2xl font-black tracking-widest text-gradient-neon">
                  xRREO
                </div>
                <div className="mt-1 text-sm font-semibold text-foreground/80">
                  Kick Streamer · Gaming · Community
                </div>
              </div>
            </div>
          </div>

          {/* Story — clearer contrast + stronger line spacing */}
          <div className="reveal lg:col-span-7">
            <p className="text-xl font-semibold leading-[1.9] text-foreground md:text-2xl md:leading-[2]">
              ريو مو بس ستريمر…
              <span className="text-neon-green"> شخصية</span>، طاقة، وأجواء ما رح تلاقيها بأي مكان ثاني.
            </p>

            <div className="mt-8 space-y-6 text-base leading-[2] text-foreground/85 md:text-lg md:leading-[2.1]">
              <p>
                على منصة{" "}
                <span className="font-bold text-neon-green">Kick</span>، ريو بيفتح البث
                يومياً بألعاب متنوعة، تحديات مجنونة، ولحظات عفوية بتخلّيك تضحك من قلبك.
                القناع الأخضر؟ جزء من الستايل — ورا القناع في ستريمر بيحب جمهوره وبيعطي كل شي عشان الجو يكون خرافي.
              </p>
              <p>
                الهدف مش بس مشاهدات. الهدف{" "}
                <span className="font-bold text-neon-purple">مجتمع حقيقي</span> — ناس بتدخل
                تحس حالها بالبيت، بتسهر، بتفاعل، وبتصير جزء من العيلة. إذا بتدور على مكان فيه ضحك، ألعاب، وناس زيّك…
                <span className="font-bold text-neon-green"> إنت وصلت.</span>
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {highlights.map((item, i) => (
                <div key={item.title} className="relative border-s-2 border-primary/60 ps-4">
                  <div className="font-display text-xs font-black tracking-[0.25em] text-neon-green">
                    0{i + 1}
                  </div>
                  <div className="mt-2 font-display text-lg font-black text-foreground">
                    {item.title}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-foreground/70">{item.text}</p>
                </div>
              ))}
            </div>

            <a
              href="https://kick.com/xrreo"
              target="_blank"
              rel="noreferrer"
              className="mt-10 inline-flex items-center gap-2 border border-primary/50 bg-primary/10 px-6 py-3 text-sm font-bold uppercase tracking-widest text-neon-green transition hover:bg-primary/20"
            >
              انضم للبث →
            </a>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-l from-transparent via-[var(--neon-purple)] to-transparent opacity-80" />
    </section>
  );
}

const socials = [
  {
    name: "Kick",
    handle: "xrreo",
    url: "https://kick.com/xrreo",
    color: "from-emerald-400 to-green-500",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8">
        <path d="M4 3h4v6h2V6h2V3h4v3h-2v3h-2v3h2v3h2v3h-4v-3h-2v-3H8v6H4V3z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    handle: "xrreeoo",
    url: "https://www.instagram.com/xrreeoo",
    color: "from-pink-500 via-fuchsia-500 to-yellow-400",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-8 w-8">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" />
      </svg>
    ),
  },
  {
    name: "X (Twitter)",
    handle: "xrreeoo",
    url: "https://x.com/xrreeoo",
    color: "from-slate-200 to-slate-500",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8">
        <path d="M18.244 2H21.5l-7.5 8.57L23 22h-6.83l-4.79-6.26L5.7 22H2.44l8.02-9.17L1.5 2h6.98l4.33 5.72L18.244 2zm-2.4 18h1.87L7.28 4H5.28l10.564 16z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    handle: "xrreeoo_",
    url: "https://www.tiktok.com/@xrreeoo_",
    color: "from-cyan-400 via-white to-pink-500",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-8 w-8">
        <path d="M20 8.5a6.5 6.5 0 0 1-4-1.36V15a6 6 0 1 1-6-6c.34 0 .67.03 1 .09v3.13a3 3 0 1 0 2 2.83V2h3a4 4 0 0 0 4 4v2.5z" />
      </svg>
    ),
  },
];

function Socials() {
  return (
    <section id="socials" className="relative z-10 px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="reveal mb-12 text-center">
          <div className="mb-3 text-xs font-bold uppercase tracking-widest text-neon-purple">
            تابعني
          </div>
          <h2 className="font-display text-5xl font-black md:text-7xl">
            <span className="text-gradient-neon">FOLLOW REO</span>
          </h2>
          <p className="mt-4 text-muted-foreground">
            كل السوشيال ميديا تبعي بمكان واحد — اختار المنصة و اكبس
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {socials.map((s, i) => (
            <SocialCard key={s.name} social={s} delay={i * 100} />
          ))}
        </div>
      </div>
    </section>
  );
}

function SocialCard({
  social,
  delay,
}: {
  social: (typeof socials)[number];
  delay: number;
}) {
  const ref = useRef<HTMLAnchorElement>(null);

  return (
    <a
      ref={ref}
      href={social.url}
      target="_blank"
      rel="noreferrer"
      className="reveal tilt-card group relative block overflow-hidden rounded-2xl border border-primary/30 bg-card/40 p-6 backdrop-blur transition"
      style={{ transitionDelay: `${delay}ms` }}
    >
      <div
        className={`absolute -right-10 -top-10 h-40 w-40 rounded-full bg-gradient-to-br ${social.color} opacity-20 blur-3xl transition-opacity group-hover:opacity-60`}
      />
      <div className="relative z-10">
        <div
          className={`inline-flex rounded-xl bg-gradient-to-br ${social.color} p-3 text-black shadow-lg`}
        >
          {social.icon}
        </div>
        <div className="mt-5 font-display text-2xl font-black text-foreground">
          {social.name}
        </div>
        <div className="mt-1 font-mono text-sm text-neon-green">@{social.handle}</div>
        <div className="mt-6 flex items-center justify-between text-xs font-bold uppercase tracking-widest text-muted-foreground group-hover:text-neon-green transition">
          <span>افتح الرابط</span>
          <span className="transition-transform group-hover:translate-x-[-4px]">←</span>
        </div>
      </div>
    </a>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 border-t border-primary/20 bg-card/30 px-6 py-10 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 md:flex-row">
        <div className="flex items-center gap-3">
          <img src={logoImg} alt="Reo" className="h-8 w-8" />
          <span className="font-display font-black tracking-widest text-gradient-neon">
            xRREO
          </span>
        </div>
        <div className="flex flex-col items-center gap-2 text-center text-xs text-muted-foreground">
          <span>© {new Date().getFullYear()} REO — كل الحقوق محفوظة</span>
          <span>
            المبرمج{" "}
            <a
              href="https://hamza-kitana.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-neon-green transition hover:underline"
            >
              Hamza Kitana
            </a>
          </span>
        </div>
        <div className="flex gap-4">
          {socials.map((s) => (
            <a
              key={s.name}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              className="text-muted-foreground transition hover:text-neon-green"
              aria-label={s.name}
            >
              <div className="h-5 w-5">{s.icon}</div>
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
