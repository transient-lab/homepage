"use client";

import { useState, useEffect, useRef, Fragment, type ReactNode } from "react";
import Image from "next/image";
import BusinessServices from "../components/business-services";
import Reveal from "../components/reveal";
import { ContactButton, ContactModalProvider } from "../components/contact-modal";
import { LanguageProvider, useLang, type Locale } from "./i18n";

/* ───────────────────────── Data ───────────────────────── */

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Products", href: "#products" },
  { label: "Business", href: "#business" },
  { label: "Contact", href: "#contact" },
  { label: "Notice", href: "/notice" },
];

const MIXLAB_LINK = "https://mixlab.co.kr";
const CONTACT_EMAIL = "contact@transientlab.kr";

/* ───────────────────────── Helpers ────────────────────── */

// Live flowing waveform lines along the bottom of the hero — the audio
// identity, drawn in ink only. Falls back to a single static frame when the
// user prefers reduced motion.
function HeroWave() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0;
    let H = 0;
    const fit = () => {
      const r = cv.getBoundingClientRect();
      W = r.width;
      H = r.height;
      cv.width = W * dpr;
      cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    fit();

    const draw = (now: number) => {
      const t = now / 1000;
      const cy = H * 0.86;
      ctx.clearRect(0, 0, W, H);
      ctx.beginPath();
      for (let x = 0; x <= W; x += 4) {
        const u = x / W;
        const env = Math.sin(u * Math.PI);
        const y = cy + Math.sin(u * 12 + t * 1.1) * 14 * env + Math.sin(u * 27 - t * 1.6) * 4 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(17,17,17,.18)";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.beginPath();
      for (let x = 0; x <= W; x += 5) {
        const u = x / W;
        const env = Math.sin(u * Math.PI);
        const y = cy + 16 + Math.sin(u * 8 - t * 0.8) * 10 * env;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "rgba(17,17,17,.07)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      draw(0);
      window.addEventListener("resize", fit);
      return () => window.removeEventListener("resize", fit);
    }
    let raf = 0;
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", fit);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", fit);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 w-full h-full" aria-hidden="true" />;
}

// Word that crossfades through a list ("사람이" ↔ "AI가"). The container is an
// inline grid sized by the widest word (hidden copies share the same cell), so
// the surrounding text never shifts as words swap. Static under reduced motion.
function MorphWord({ words }: { words: string[] }) {
  const ref = useRef<HTMLSpanElement>(null);
  const idx = useRef(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let timers: ReturnType<typeof setTimeout>[] = [];
    const cycle = () => {
      el.classList.add("out");
      timers.push(
        setTimeout(() => {
          idx.current = (idx.current + 1) % words.length;
          el.textContent = words[idx.current];
          el.classList.remove("out");
          el.classList.add("in");
          requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("in")));
        }, 420),
      );
      timers.push(setTimeout(cycle, 3000));
    };
    timers.push(setTimeout(cycle, 2200));
    return () => {
      timers.forEach(clearTimeout);
      timers = [];
    };
  }, [words]);

  return (
    <span className="inline-grid align-baseline">
      {words.map((w) => (
        <span key={w} aria-hidden="true" className="invisible whitespace-nowrap [grid-area:1/1]">
          {w}
        </span>
      ))}
      <span ref={ref} className="morph-word text-orange whitespace-nowrap [grid-area:1/1] justify-self-center">
        {words[0]}
      </span>
    </span>
  );
}

// Render an array of strings as lines separated by <br/>.
// `{logo}` in a line renders the Transient Lab wordmark inline. The wordmark and the text right
// after it (for example, the particle "은") stay on one line.
function LineText({ line }: { line: string }) {
  const at = line.indexOf("{logo}");
  if (at < 0) return <>{line}</>;
  const rest = line.slice(at + "{logo}".length);
  const [attached, ...more] = rest.split(" ");
  return (
    <>
      {line.slice(0, at)}
      <span className="whitespace-nowrap">
        <Image
          src="/logo-word-h.svg"
          alt="Transient Lab"
          width={1328}
          height={138}
          className="mr-[0.12em] inline-block h-[0.72em] w-auto align-baseline"
        />
        {attached}
      </span>
      {more.length > 0 && ` ${more.join(" ")}`}
    </>
  );
}

function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          <LineText line={line} />
        </Fragment>
      ))}
    </>
  );
}

/* ───────────────────────── Icons ──────────────────────── */

function MenuIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <polyline points="22 4 12 13 2 4" />
    </svg>
  );
}

function MapPinIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

/* ─────────────────────── Language toggle ──────────────── */

const LOCALES: Locale[] = ["ko", "en"];

function LangToggle() {
  const { locale, setLocale } = useLang();
  return (
    <div className="inline-flex items-center rounded-full border border-border p-0.5 text-xs font-medium">
      {LOCALES.map((l) => (
        <button
          key={l}
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
          className={`px-2.5 py-1 rounded-full transition-colors ${
            locale === l ? "bg-primary text-secondary" : "text-muted hover:text-primary"
          }`}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

/* ───────────────────────── Navbar ─────────────────────── */

function Navbar() {
  const { t } = useLang();
  const [open, setOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5">
          <Image src="/logo-icon.svg" alt="" width={32} height={32} className="h-8 w-8" />
          <Image src="/logo-word.svg" alt="Transient Lab" width={63} height={24} className="h-6 w-auto" />
        </a>

        {/* Desktop links */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm text-muted hover:text-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
          <LangToggle />
          <ContactButton
            className="inline-flex items-center justify-center min-w-[8.5rem] text-sm bg-primary text-secondary px-4 py-2 rounded-full transition-colors"
          >
            {t.nav.cta}
          </ContactButton>
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-3 md:hidden">
          <LangToggle />
          <button onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden bg-white border-b border-border">
          <div className="px-6 py-4 flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="text-sm text-muted hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
            <ContactButton
              onClick={() => setOpen(false)}
              className="text-sm bg-primary text-secondary px-4 py-2 rounded-full text-center transition-colors"
            >
              {t.nav.cta}
            </ContactButton>
          </div>
        </div>
      )}
    </nav>
  );
}

/* ───────────────────────── Hero ──────────────────────── */

function Hero() {
  const { t } = useLang();
  return (
    <section className="relative min-h-dvh flex items-center justify-center pt-16 pb-24 overflow-hidden">
      {/* soft warm tint behind the headline */}
      <div
        aria-hidden="true"
        className="absolute left-1/2 top-[40%] w-[1000px] h-[620px] -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        style={{
          background:
            "radial-gradient(50% 50% at 50% 50%, rgba(240,131,0,.03), rgba(240,131,0,0) 70%)",
        }}
      />
      <HeroWave />

      <Reveal className="relative max-w-6xl mx-auto px-6 text-center">
        <Image
          src="/logo-icon.svg"
          alt=""
          width={52}
          height={52}
          className="h-13 w-13 mx-auto"
          priority
        />
        <h1 className="mt-6 text-[42px] sm:text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.16] mb-6">
          Make change in
          <br />
          the music industry.
        </h1>

        <p className="text-lg md:text-xl text-muted font-medium max-w-2xl mx-auto mb-10 leading-relaxed">
          {t.hero.sub1}
          <br />
          <Image
            src="/logo-word-h.svg"
            alt="Transient Lab"
            width={1328}
            height={138}
            className="inline-block h-[0.82em] w-auto align-baseline mr-1"
          />
          {t.hero.sub2}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="#products"
            className="action-link inline-flex items-center justify-center gap-2 bg-primary text-secondary px-8 py-4 rounded-full text-base font-bold hover:bg-orange"
          >
            {t.hero.ctaPrimary}
            <ArrowRightIcon />
          </a>
          <a
            href="#about"
            className="action-link inline-flex items-center justify-center gap-2 border border-primary px-8 py-4 rounded-full text-base font-bold hover:border-orange hover:text-orange"
          >
            {t.hero.ctaSecondary}
          </a>
        </div>
      </Reveal>

      <div
        aria-hidden="true"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[10px] tracking-[.34em] font-semibold text-muted/70"
      >
        SCROLL
        <i className="scroll-drip block w-px h-6 bg-muted/70" />
      </div>
    </section>
  );
}

/* ───────────────────────── Vision ─────────────────────── */

function Vision() {
  const { t } = useLang();
  const wrapRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [cinema, setCinema] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCinema(false);
      return;
    }
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const wrap = wrapRef.current;
        const content = contentRef.current;
        if (!wrap || !content) return;
        const vh = window.innerHeight;
        const r = wrap.getBoundingClientRect();
        const p = Math.min(1, Math.max(0, -r.top / (r.height - vh)));
        const pre = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.9)));
        const q = r.top <= 0 ? Math.max(pre, Math.min(1, 0.4 + (p / 0.45) * 0.6)) : pre * 0.4;
        content.style.opacity = String(q);
        content.style.transform = `translateY(${(1 - q) * 56}px)`;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section id="vision" ref={wrapRef} className={cinema ? "h-[220vh]" : "min-h-dvh flex items-center py-24"}>
      <div className={cinema ? "sticky top-0 h-dvh flex items-center overflow-hidden" : "w-full"}>
        <div ref={contentRef} className="w-full max-w-6xl mx-auto px-6 text-center will-change-transform" style={cinema ? { opacity: 0 } : undefined}>
          <p className="text-xs font-semibold tracking-widest text-muted uppercase mb-6">Our Vision</p>
          <h2 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-[1.3]">
            {t.vision.pre}
            <MorphWord words={t.vision.words} />
            {t.vision.post}
          </h2>
          <p className="mt-7 text-lg md:text-xl text-muted font-medium leading-relaxed whitespace-pre-line">
            {t.vision.sub}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── About ─────────────────────── */

function About() {
  const { t } = useLang();
  return (
    <section id="about" className="min-h-dvh flex items-center py-20 md:py-24 border-t border-border">
      <div className="w-full max-w-6xl mx-auto px-6">
        {/* Section header */}
        <Reveal className="grid lg:grid-cols-[1.15fr_1fr] gap-6 lg:gap-16 mb-12 md:mb-16 items-end">
          <div>
          <p className="text-xs font-semibold tracking-widest text-muted uppercase mb-4">About Us</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight leading-snug">
            <Lines lines={t.about.headline} />
          </h2>
          </div>
          <p className="text-muted leading-relaxed">{t.about.body}</p>
        </Reveal>

        {/* Category precedents — every craft has its standard; music gets ours */}
        <Reveal stagger className="mb-14 md:mb-20 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-8 border-y border-border py-8">
          {t.about.precedents.map((p) => (
            <div
              key={p.field}
              className="flex min-w-0 flex-col items-start gap-5"
            >
              <span className="text-xs font-semibold text-muted">
                {p.field}
              </span>
              <span className="flex h-9 items-center">
                {p.logo && (
                  // referential use: each field's standard, shown by its own mark
                  <Image
                    src={p.logo}
                    alt={p.name || "MixLab"}
                    width={292}
                    height={70}
                    className="w-auto max-w-full h-7 md:h-8 object-contain object-left"
                  />
                )}
              </span>
              <span
                className="text-xs font-medium tracking-wider text-muted"
              >
                {p.meta}
              </span>
            </div>
          ))}
        </Reveal>

        {/* A shared creative direction, not three disconnected feature cards. */}
        <Reveal className="grid lg:grid-cols-[1fr_1.12fr] gap-10 lg:gap-16 items-stretch">
          <figure className="min-w-0">
            <div className="relative aspect-[4/3] lg:aspect-auto lg:h-full min-h-64 overflow-hidden rounded-sm">
              <Image src="/business/mixlab-mixer.jpg" alt={t.about.imageAlt} fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover object-center" />
            </div>
          </figure>
          <div id="principles" className="scroll-mt-24">
            <p className="text-xs font-semibold tracking-widest text-muted uppercase mb-7">Our Approach</p>
            {t.about.pillars.map((pillar) => (
              <article key={pillar.num} className="grid grid-cols-[2rem_1fr] gap-4 border-t border-border py-6 first-of-type:border-primary last:pb-0">
                <span className="pt-1.5 text-xs tabular-nums text-muted">{pillar.num}</span>
                <div>
                  <h3 className="text-2xl md:text-3xl font-semibold tracking-tight">{pillar.title}</h3>
                  <p className="mt-3 max-w-md text-base text-muted leading-relaxed">{pillar.description}</p>
                </div>
              </article>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ──────────────────────── Products ────────────────────── */

function Products() {
  const { t } = useLang();
  return (
    <section id="products" className="min-h-dvh flex items-center py-20 md:py-24 border-t border-border">
      <div className="w-full max-w-6xl mx-auto px-6">
        <Reveal className="max-w-2xl mb-12">
          <p className="text-xs font-semibold tracking-widest text-muted uppercase mb-3">Products</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            <Lines lines={t.products.headline} />
          </h2>
          <p className="mt-4 text-[15px] text-muted font-medium leading-relaxed max-w-xl whitespace-pre-line">
            {t.products.sub}
          </p>
        </Reveal>

        {/* MixLab — copy on the left, live product on the right, in one dark card */}
        <Reveal delay={120} className="relative px-8 md:px-10 pt-6 md:pt-7 pb-8 md:pb-10 rounded-2xl bg-bg-dark text-white">
          <span className="inline-block text-xs font-medium px-3 py-1 rounded-full mb-6 bg-white/10 text-white/70">
            {t.products.badge}
          </span>

          <div className="grid lg:grid-cols-[1fr_2fr] gap-8 lg:gap-12 items-center">
            <div>
              <h3 className="mb-3">
                <Image
                  src="/brands/mixlab-white.svg"
                  alt="MixLab"
                  width={292}
                  height={70}
                  className="h-9 md:h-10 w-auto"
                />
              </h3>
              <p className="text-sm text-white/60 mb-5">{t.products.tagline}</p>
              <p className="text-sm text-white/80 leading-relaxed mb-8">{t.products.description}</p>

              <a
                href={MIXLAB_LINK}
                target="_blank"
                rel="noopener noreferrer"
                className="action-link inline-flex items-center gap-2 text-sm font-medium bg-white text-black px-5 py-2.5 rounded-full hover:bg-orange focus-visible:bg-orange focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange"
              >
                {t.products.cta}
                <ArrowRightIcon />
              </a>
              <a
                href="/api/downloads/mixlab"
                className="mt-4 flex w-fit items-center gap-2 text-sm text-white/75 hover:text-orange focus-visible:text-orange underline underline-offset-4"
              >
                {t.products.brochure}
                <span aria-hidden="true">↓</span>
              </a>
            </div>

            {/* product screenshot in a slim browser frame */}
            <div className="rounded-xl overflow-hidden border border-white/12">
              <div className="flex items-center gap-2.5 px-4 py-2.5 bg-white/6">
                <div className="flex gap-1.5" aria-hidden="true">
                  <i className="w-2 h-2 rounded-full bg-white/20" />
                  <i className="w-2 h-2 rounded-full bg-white/20" />
                  <i className="w-2 h-2 rounded-full bg-white/20" />
                </div>
                <span className="mx-auto font-mono text-[10.5px] tracking-wider text-white/45">
                  mixlab.co.kr / Demo Project / Mix A
                </span>
                <div className="flex" aria-hidden="true">
                  {[
                    ["SJ", "#8B95C9"],
                    ["HJ", "#6E7BA8"],
                    ["WJ", "#F08300"],
                  ].map(([ini, color]) => (
                    <i
                      key={ini}
                      className="w-4.5 h-4.5 rounded-full border-2 border-[#111] -ml-1.5 first:ml-0 flex items-center justify-center text-[7px] font-bold not-italic text-[#111]"
                      style={{ background: color }}
                    >
                      {ini}
                    </i>
                  ))}
                </div>
              </div>
              <Image
                src="/mixlab-workspace-five-track-20261031.jpg"
                alt={t.products.screenshotAlt}
                width={1232}
                height={693}
                sizes="(min-width: 1024px) 680px, 100vw"
                className="w-full h-auto block"
              />
            </div>
          </div>

          {/* key features */}
          <div className="grid sm:grid-cols-3 gap-6 mt-10 pt-8 border-t border-white/10">
            {t.products.feats.map((f) => (
              <div key={f.title}>
                <p className="text-sm font-bold text-white">{f.title}</p>
                <p className="mt-2 text-sm text-white/65 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ────────────────────────── Team ──────────────────────── */

function Team() {
  const { t } = useLang();
  return (
    <div className="min-w-0">
        <Reveal className="mb-5">
          <h3 className="text-sm font-medium text-muted">{t.team.headline}</h3>
        </Reveal>
        <Reveal stagger className="space-y-6">
          {t.team.members.map((member) => (
            <article
              key={member.name}
              className="flex min-w-0 items-center gap-4"
            >
                <div className="relative w-12 h-15 shrink-0 overflow-hidden bg-bg-alt rounded-sm">
                  <Image
                    src={member.photo}
                    alt={member.name}
                    fill
                    sizes={member.photo === "/team/jeong-2026.jpeg" ? "160px" : "48px"}
                    className={member.photo === "/team/jeong-2026.jpeg" ? "object-cover" : "object-cover object-top grayscale"}
                    style={member.photo === "/team/jeong-2026.jpeg" ? {
                      objectPosition: "53% 65%",
                      transform: "translateX(-3%) scale(1.7)",
                      transformOrigin: "53% 65%",
                    } : undefined}
                  />
                </div>
                <div>
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <h4 className="text-base font-semibold">{member.name}</h4>
                    <p className="text-xs text-muted">{member.role}</p>
                  </div>
                  <p className="mt-1.5 text-[13px] text-muted leading-relaxed">
                    {member.credentials[0]}
                  </p>
                  <p className="mt-0.5 text-[13px] text-muted leading-relaxed">
                    {member.credentials[member.role === "Tech Lead" ? 1 : 2]}
                  </p>
                </div>
            </article>
          ))}
        </Reveal>
    </div>
  );
}

function TrackRecord() {
  const { t } = useLang();
  return (
    <div aria-label="Track Record" className="min-w-0">
        <Reveal className="space-y-5 text-left">
          <h3 className="text-sm font-medium text-muted">Track Record</h3>
          <div className="space-y-5">
            {t.team.trackRecord.map((row) => (
              <div key={row.year} className="grid grid-cols-[3rem_minmax(0,1fr)] sm:grid-cols-[4rem_minmax(0,1fr)] gap-4 sm:gap-6">
                <p className="text-sm font-medium text-muted tabular-nums leading-relaxed">{row.year}</p>
                <ul className="space-y-1">
                  {row.items.map((item) => (
                    <li key={item} className="text-sm text-muted leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Reveal>
    </div>
  );
}

/* ──────────────────────── Contact ─────────────────────── */

function Contact() {
  const { t } = useLang();
  return (
    <section id="contact" className="scroll-mt-16 py-20 md:py-24 border-t border-border">
      <Reveal className="w-full max-w-6xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-xs font-semibold tracking-widest text-muted uppercase mb-3">Contact</p>
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-6">
            <Lines lines={t.contact.headline} />
          </h2>
          <p className="text-muted leading-relaxed mb-12">{t.contact.body}</p>

          <ContactButton className="inline-flex items-center justify-center gap-3 rounded-full bg-primary px-7 py-3.5 text-sm font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-4">
            {t.nav.cta}<span aria-hidden="true">↗</span>
          </ContactButton>

          <div className="flex items-center justify-center gap-2 mt-8 text-sm text-muted">
            <MapPinIcon />
            <span>{t.contact.address}</span>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

/* ───────────────────────── Footer ─────────────────────── */

function Footer() {
  const { t } = useLang();

  return (
    <footer className="border-t border-border py-10 text-xs text-muted">
      <div className="max-w-6xl mx-auto px-6 flex flex-col gap-8">
          <div className="flex flex-col gap-2">
            <a href="#" aria-label="Transient Lab" className="flex w-fit items-center gap-2 transition-opacity hover:opacity-80">
              <Image src="/logo-icon.svg" alt="" width={28} height={28} className="h-7 w-7" />
              <Image src="/logo-word.svg" alt="Transient Lab" width={55} height={21} className="h-[21px] w-auto" />
            </a>
            <p>&copy; {new Date().getFullYear()} Transient Lab. All rights reserved.</p>
          </div>

          <div className="flex flex-col items-start gap-4 md:flex-row md:gap-16">
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 leading-relaxed">
              <dt>{t.footer.labels.company}</dt><dd>{t.footer.company}</dd>
              <dt>{t.footer.labels.ceo}</dt><dd>{t.footer.ceo}</dd>
              <dt>{t.footer.labels.address}</dt><dd><address className="not-italic">{t.footer.address}</address></dd>
              <dt>{t.footer.labels.bizNumber}</dt><dd>{t.footer.bizNumber}</dd>
            </dl>
            <dl className="grid shrink-0 grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 leading-relaxed">
              <dt>{t.footer.labels.phone}</dt><dd><a href={`tel:${t.footer.phone}`} className="hover:text-primary transition-colors">{t.footer.phone}</a></dd>
              <dt>{t.footer.labels.email}</dt><dd><a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-primary transition-colors">{CONTACT_EMAIL}</a></dd>
            </dl>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-xs text-muted hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
      </div>
    </footer>
  );
}

/* ────────────────────────── Page ──────────────────────── */

export default function Home() {
  return (
    <LanguageProvider>
      <ContactModalProvider>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Vision />
        <Products />
        <BusinessServices />
        <section id="team" className="scroll-mt-24 border-t border-border py-10 md:py-14">
          <div className="max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-10 lg:gap-16">
            <Team />
            <TrackRecord />
          </div>
        </section>
        <Contact />
      </main>
      <Footer />
      </ContactModalProvider>
    </LanguageProvider>
  );
}
