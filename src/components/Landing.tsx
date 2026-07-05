"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ScanSearch,
  Brain,
  Network,
  FileText,
  ShieldCheck,
  Fingerprint,
  Camera,
  MessageSquareText,
  GitBranch,
  Clock,
  Sparkles,
  ArrowRight,
  Cpu,
  Database,
  Cloud,
  Lock,
} from "lucide-react";

const FEATURES = [
  { icon: Brain, title: "Agentic Reasoning", desc: "Not a chatbot. The agent plans, selects tools, correlates evidence, and explains its conclusions." },
  { icon: ScanSearch, title: "Multi-Tool Analysis", desc: "OCR, EXIF metadata, vision, document parsing and entity extraction working in concert." },
  { icon: Network, title: "Evidence Correlation", desc: "Automatically links images, chats, phones, bank accounts, invoices and locations." },
  { icon: GitBranch, title: "Interactive Graph", desc: "A live relationship graph reveals how every piece of evidence connects." },
  { icon: Clock, title: "Auto Timeline", desc: "Reconstructs a chronological narrative of the incident from extracted dates." },
  { icon: FileText, title: "Court-Ready Reports", desc: "Executive summary, risk score, confidence, reasoning and recommendations — exportable." },
];

const TOOLS = [
  { icon: Camera, label: "OCR (EasyOCR)" },
  { icon: Fingerprint, label: "EXIF Metadata" },
  { icon: ScanSearch, label: "Gemini Vision" },
  { icon: FileText, label: "Document Analysis" },
  { icon: Network, label: "Correlation" },
  { icon: Clock, label: "Timeline Builder" },
];

const STACK = [
  { icon: Sparkles, label: "Gemini 2.5 Flash" },
  { icon: Cpu, label: "Google ADK / MCP" },
  { icon: Database, label: "Local Storage" },
  { icon: Cloud, label: "Next.js" },
  { icon: Lock, label: "Demo Login" },
  { icon: Brain, label: "Agentic AI" },
];

const STEPS = [
  { n: "01", t: "Create Investigation", d: "Open a case with priority, officer and context." },
  { n: "02", t: "Upload Evidence", d: "Images, PDFs, docs, chats, archives and video." },
  { n: "03", t: "AI Investigates", d: "The agent runs tools, correlates and reasons." },
  { n: "04", t: "Report & Chat", d: "Graph, timeline, report and an investigative chat." },
];

export default function Landing() {
  return (
    <div className="relative">
      {/* NAV */}
      <nav className="sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl btn-primary">
              <ScanSearch size={22} />
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-white">Forensic Lens AI</p>
              <p className="text-[10px] font-medium tracking-widest text-[var(--accent2)]">DIGITAL INVESTIGATION</p>
            </div>
          </div>
          <div className="hidden items-center gap-8 text-sm text-[var(--muted)] md:flex">
            <a href="#features" className="transition hover:text-white">Features</a>
            <a href="#workflow" className="transition hover:text-white">Workflow</a>
            <a href="#tech" className="transition hover:text-white">Technology</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-[var(--muted)] transition hover:text-white">Sign in</Link>
            <Link href="/login?mode=register" className="btn-primary rounded-xl px-4 py-2 text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section className="relative mx-auto max-w-7xl px-5 pt-16 pb-24 text-center sm:pt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium text-[var(--accent2)]"
        >
          <Sparkles size={14} /> Powered by Gemini 2.5 Flash · Google ADK · MCP
        </motion.div>
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mx-auto max-w-4xl text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-7xl"
        >
          The AI Agent for <span className="gradient-text glow-text">Digital Investigation</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-[var(--muted)]"
        >
          Forensic Lens AI analyzes digital evidence, reasons across multiple sources, correlates the case, and
          generates investigation-ready reports. <span className="text-white">Smarter Investigations. Faster Justice.</span>
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-9 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link href="/login?mode=register" className="btn-primary flex items-center gap-2 rounded-xl px-6 py-3 text-sm">
            Launch the Agent <ArrowRight size={16} />
          </Link>
          <a href="#features" className="glass glass-hover rounded-xl px-6 py-3 text-sm font-medium text-white">
            Explore Features
          </a>
        </motion.div>

        {/* Floating holographic cards */}
        <div className="pointer-events-none absolute inset-0 -z-10 hidden lg:block">
          <div className="float absolute left-4 top-40 w-56 rotate-[-6deg]">
            <div className="glass rounded-2xl p-4 text-left">
              <div className="mb-2 flex items-center gap-2 text-[var(--accent2)]"><Fingerprint size={16} /> <span className="text-xs font-semibold">EXIF Metadata</span></div>
              <p className="text-xs text-[var(--muted)]">Camera: iPhone 13 · Software: Photoshop 24.1 <span className="text-red-400">⚠ possible edit</span></p>
            </div>
          </div>
          <div className="float-delay absolute right-4 top-52 w-60 rotate-[6deg]">
            <div className="glass rounded-2xl p-4 text-left">
              <div className="mb-2 flex items-center gap-2 text-[var(--accent2)]"><Network size={16} /> <span className="text-xs font-semibold">Correlation</span></div>
              <p className="text-xs text-[var(--muted)]">UPI fraud@ybl links Invoice #442 → Chat → Bank A/C</p>
            </div>
          </div>
          <div className="float absolute left-16 bottom-4 w-52 rotate-[4deg]">
            <div className="glass rounded-2xl p-4 text-left">
              <div className="mb-2 flex items-center gap-2 text-emerald-400"><ShieldCheck size={16} /> <span className="text-xs font-semibold">Risk Score</span></div>
              <p className="text-xs text-[var(--muted)]">78 / 100 · Confidence 91%</p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="mx-auto max-w-6xl px-5">
        <div className="glass grid grid-cols-2 gap-4 rounded-2xl p-6 sm:grid-cols-4">
          {[
            ["7+", "AI Forensic Tools"],
            ["6", "Evidence Types"],
            ["100%", "Explainable AI"],
            ["<60s", "To Full Report"],
          ].map(([n, l]) => (
            <div key={l} className="text-center">
              <p className="text-3xl font-extrabold gradient-text">{n}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">{l}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-24">
        <SectionTitle kicker="Capabilities" title="An investigator that actually reasons" sub="Every finding is explained, correlated and backed by evidence." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="glass glass-hover rounded-2xl p-6"
            >
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#4f7cff33] to-[#22d3ee22] text-[var(--accent)]">
                <f.icon size={24} />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-white">{f.title}</h3>
              <p className="text-sm leading-relaxed text-[var(--muted)]">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* WORKFLOW */}
      <section id="workflow" className="mx-auto max-w-7xl px-5 py-16">
        <SectionTitle kicker="Workflow" title="From evidence to justice in four steps" />
        <div className="grid gap-5 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="glass relative rounded-2xl p-6"
            >
              <span className="text-4xl font-extrabold gradient-text">{s.n}</span>
              <h3 className="mt-3 font-semibold text-white">{s.t}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TOOLS */}
      <section className="mx-auto max-w-7xl px-5 py-16">
        <SectionTitle kicker="Agentic Toolbox" title="Seven specialized forensic tools" sub="The agent decides which tools to call for each artifact." />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {TOOLS.map((t, i) => (
            <motion.div
              key={t.label}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.05 }}
              className="glass glass-hover flex flex-col items-center gap-3 rounded-2xl p-6 text-center"
            >
              <t.icon size={26} className="text-[var(--accent2)]" />
              <span className="text-xs font-medium text-white">{t.label}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TECH */}
      <section id="tech" className="mx-auto max-w-7xl px-5 py-16">
        <SectionTitle kicker="Technology" title="Built on a modern AI stack" />
        <div className="glass flex flex-wrap items-center justify-center gap-4 rounded-2xl p-8">
          {STACK.map((s) => (
            <div key={s.label} className="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2 text-sm text-white">
              <s.icon size={16} className="text-[var(--accent)]" /> {s.label}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-5xl px-5 py-20">
        <div className="glass relative overflow-hidden rounded-3xl p-10 text-center sm:p-16">
          <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--accent)] opacity-20 blur-3xl" />
          <MessageSquareText className="mx-auto mb-4 text-[var(--accent2)]" size={32} />
          <h2 className="text-3xl font-bold text-white sm:text-4xl">Start your first AI investigation</h2>
          <p className="mx-auto mt-3 max-w-xl text-[var(--muted)]">
            Create a case, upload evidence, and let the agent do the reasoning — then chat with your case.
          </p>
          <Link href="/login?mode=register" className="btn-primary mt-8 inline-flex items-center gap-2 rounded-xl px-7 py-3 text-sm">
            Get Started Free <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-[var(--muted)] sm:flex-row">
          <div className="flex items-center gap-2">
            <ScanSearch size={18} className="text-[var(--accent)]" />
            <span className="font-semibold text-white">Forensic Lens AI</span>
            <span>· Smarter Investigations. Faster Justice.</span>
          </div>
          <p>© {new Date().getFullYear()} Forensic Lens AI. Built for the Google AI Agent competition.</p>
        </div>
      </footer>
    </div>
  );
}

function SectionTitle({ kicker, title, sub }: { kicker: string; title: string; sub?: string }) {
  return (
    <div className="mb-10 text-center">
      <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--accent2)]">{kicker}</p>
      <h2 className="mx-auto max-w-2xl text-3xl font-bold text-white sm:text-4xl">{title}</h2>
      {sub && <p className="mx-auto mt-3 max-w-xl text-[var(--muted)]">{sub}</p>}
    </div>
  );
}
