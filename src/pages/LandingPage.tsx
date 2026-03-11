import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Lock, Shield, Users, Zap, ChevronDown, Crown, Star } from 'lucide-react'
import Navbar from '../components/layout/Navbar'

const PHILOSOPHY_ITEMS = [
  {
    icon: Shield,
    title: 'Signal over Noise',
    body: 'Proof-of-lock instantly silences the noise. When capital is staked, every insight is deliberate and accountable.',
  },
  {
    icon: Lock,
    title: 'Skin in the Game',
    body: 'Members stake native BTC through OP_NET contracts. There are no spectators — only aligned counterparties.',
  },
  {
    icon: Users,
    title: 'Curated Access',
    body: 'Admission cannot be bought. It is unlocked by commitment, filtering for strategic operators and long-term thinkers.',
  },
  {
    icon: Zap,
    title: 'Conviction Capital',
    body: 'Your locked balance amplifies your influence across chat, votes and markets. More conviction, more weight.',
  },
]

const BENEFITS = [
  { label: 'Alpha Council',       desc: 'Concierge intel stream moderated by Platinum analysts.',                       glyph: '◈' },
  { label: 'Weighted Governance', desc: 'On-chain policy shaped by BTC-weighted conviction and tenure.',                glyph: '◉' },
  { label: 'Heritage Drops',      desc: 'Limited NFTs that become proof of legacy, access, and future allocations.',    glyph: '◇' },
  { label: 'Prediction Loom',     desc: 'Invitation-only forecasting rails for macro, Bitcoin and institutional flows.', glyph: '◎' },
]

const TIERS = [
  { name: 'Bronze',   min: '0.01', max: '0.1',  color: '#CD7F32', perks: ['Alpha Salon', 'Standard Vote', 'Weekly briefings'] },
  { name: 'Silver',   min: '0.1',  max: '0.5',  color: '#C0C0C0', perks: ['Council Readouts', 'Priority Drops', '2× Influence'] },
  { name: 'Gold',     min: '0.5',  max: '2.0',  color: '#C9A84C', perks: ['Full Suite', '3× Influence', 'Concierge Access'] },
  { name: 'Platinum', min: '2.0',  max: '∞',    color: '#E5E4E2', perks: ['Executive Council', '10× Influence', 'Legacy Vault'] },
]

const STEPS = [
  { num: '01', title: 'Signal Interest',   desc: 'Connect a Bitcoin-native wallet. The Club verifies lineage, not email addresses.' },
  { num: '02', title: 'Lock Capital',      desc: 'Commit BTC for a chosen term. Smart contracts notarize your conviction on Layer 1.' },
  { num: '03', title: 'Enter the Vault',   desc: 'Receive your membership credential and unlock every private chamber instantly.' },
]

const HERO_STATS = [
  { value: '3,012', label: 'Vetted Members', hint: 'Global macro operators and Bitcoin strategists.' },
  { value: '1,318 BTC', label: 'Locked Capital', hint: 'Fully custodial-free OP_NET contracts.' },
  { value: '$162M+', label: 'Collective AUM', hint: 'Tracked across member-declared wallets.' },
]

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = heroRef.current
    if (!el) return
    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect()
      const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20
      const y = ((e.clientY - rect.top) / rect.height - 0.5) * 20
      el.style.setProperty('--rx', `${-y}deg`)
      el.style.setProperty('--ry', `${x}deg`)
    }
    el.addEventListener('mousemove', onMove)
    return () => el.removeEventListener('mousemove', onMove)
  }, [])

  return (
    <div className="min-h-screen overflow-x-hidden">
      <Navbar />

      {/* ── HERO ─────────────────────────────────────────────── */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex flex-col items-center justify-center text-center px-6 overflow-hidden pt-28 md:pt-0 text-[#E0E0E0]"
        style={{ perspective: '1200px' }}
      >
        {/* Background glows */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#C9A84C]/6 blur-[120px]" />
          <div className="absolute bottom-0 left-1/4 w-[300px] h-[300px] rounded-full bg-[#C9A84C]/4 blur-[80px]" />
          {/* grid lines */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(201,168,76,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.5) 1px, transparent 1px)',
              backgroundSize: '80px 80px',
            }}
          />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto">
          <div className="inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-[rgba(201,168,76,0.35)] bg-[rgba(201,168,76,0.08)] px-5 py-2 mb-8 text-[10px] uppercase tracking-[0.5em] text-[#F5F5F5]/70 font-semibold">
            <span>Bitcoin Layer 1</span>
            <span className="text-[#F5F5F5]/30">·</span>
            <span>Token-Gated Society</span>
          </div>

          <h1
            className="font-serif text-[clamp(4rem,12vw,9rem)] font-semibold leading-none tracking-tight mb-4 text-[#E5E5E5]"
            style={{ letterSpacing: '-0.02em' }}
          >
            <span className="text-gradient-gold">Elite</span>
            <span className="text-[#F0F0F0]">Club</span>
          </h1>

          <p className="font-serif text-[clamp(1.1rem,3vw,1.75rem)] text-[#DADADA] italic font-medium max-w-xl mx-auto mb-4 leading-relaxed">
            A private Bitcoin order where capital commitment is the only credential.
          </p>

          <p className="text-xs sm:text-sm text-[#D2D2D2] tracking-[0.4em] uppercase mb-12 font-semibold">
            Access is not given — it is earned through demonstrable conviction
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/connect" className="btn-gold text-base py-4 px-10 inline-flex items-center gap-2 justify-center">
              Join the Club <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#how-it-works"
              className="btn-outline text-base py-4 px-10 inline-flex items-center gap-2 justify-center"
            >
              Learn More
            </a>
          </div>

          <div className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {HERO_STATS.map(({ value, label, hint }) => (
              <div key={label} className="text-center sm:text-left">
                <p className="text-gradient-gold text-3xl font-semibold font-serif">{value}</p>
                <p className="text-[#D3D3D3] text-xs tracking-[0.35em] uppercase mt-2 font-semibold">{label}</p>
                <p className="text-[#CFCFCF] text-[11px] mt-2 leading-relaxed max-w-xs mx-auto sm:mx-0 font-medium">{hint}</p>
              </div>
            ))}
          </div>
        </div>

        <a href="#philosophy" className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/20 hover:text-[#C9A84C] transition-colors animate-bounce">
          <ChevronDown className="w-5 h-5" />
        </a>
      </section>

      {/* ── PHILOSOPHY ───────────────────────────────────────── */}
      <section id="philosophy" className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-[#C9A84C] text-xs tracking-[0.3em] uppercase mb-4">The Foundation</p>
          <h2 className="font-serif text-4xl md:text-5xl text-white font-light">
            Built on <span className="text-gradient-gold italic">conviction</span>
          </h2>
          <p className="text-white/30 mt-4 max-w-lg mx-auto text-sm leading-relaxed">
            Most communities are full of noise. EliteClub filters people by skin in the game.
            The result: higher signal, stronger conviction, real community.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {PHILOSOPHY_ITEMS.map(({ icon: Icon, title, body }) => (
            <div key={title} className="elite-card group transition-transform duration-500 hover:-translate-y-1">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.2)] flex items-center justify-center flex-shrink-0 group-hover:bg-[rgba(201,168,76,0.15)] transition-colors">
                  <Icon className="w-4 h-4 text-[#C9A84C]" />
                </div>
                <div>
                  <h3 className="text-white font-medium text-base mb-2">{title}</h3>
                  <p className="text-white/40 text-sm leading-relaxed">{body}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── BENEFITS ─────────────────────────────────────────── */}
      <section id="benefits" className="py-24 px-6 bg-black/35 backdrop-blur-[2px] border-y border-[rgba(201,168,76,0.08)]">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[#C9A84C] text-xs tracking-[0.3em] uppercase mb-4">Member Privileges</p>
            <h2 className="font-serif text-4xl md:text-5xl text-white font-light">
              Inside the <span className="text-gradient-gold italic">vault</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {BENEFITS.map(({ label, desc, glyph }) => (
              <div
                key={label}
                className="elite-card text-center group cursor-pointer transition-transform duration-500 hover:-translate-y-1"
              >
                <div className="text-3xl text-[#C9A84C]/60 mb-4 group-hover:text-[#C9A84C] transition-colors font-serif">
                  {glyph}
                </div>
                <h3 className="text-white font-medium text-sm mb-2 tracking-wide">{label}</h3>
                <p className="text-white/30 text-xs leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── MEMBERSHIP TIERS ─────────────────────────────────── */}
      <section className="py-32 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-[#C9A84C] text-xs tracking-[0.3em] uppercase mb-4">Tiers</p>
          <h2 className="font-serif text-4xl md:text-5xl text-white font-light">
            Your <span className="text-gradient-gold italic">rank</span> in the club
          </h2>
          <p className="text-white/30 mt-4 text-sm max-w-md mx-auto">
            The amount of BTC you lock determines your tier — and your influence.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {TIERS.map(({ name, min, max, color, perks }) => (
            <div
              key={name}
              className="elite-card relative overflow-hidden group"
              style={{ borderColor: `${color}30` }}
            >
              <div
                className="absolute top-0 left-0 right-0 h-0.5"
                style={{ background: `linear-gradient(90deg, transparent, ${color}, transparent)` }}
              />
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center mb-4"
                style={{ background: `${color}18`, border: `1px solid ${color}40` }}
              >
                <Star className="w-4 h-4" style={{ color }} />
              </div>
              <h3 className="font-serif text-lg font-medium mb-1" style={{ color }}>
                {name}
              </h3>
              <p className="text-white/30 text-xs mb-4 tracking-wide">
                {min} – {max} BTC
              </p>
              <ul className="space-y-1.5">
                {perks.map((perk) => (
                  <li key={perk} className="flex items-center gap-2 text-xs text-white/50">
                    <span style={{ color }} className="text-[8px]">◆</span>
                    {perk}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW TO JOIN ──────────────────────────────────────── */}
      <section id="how-it-works" className="py-24 px-6 bg-black/35 backdrop-blur-[2px] border-y border-[rgba(201,168,76,0.08)]">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-[#C9A84C] text-xs tracking-[0.3em] uppercase mb-4">The Process</p>
            <h2 className="font-serif text-4xl md:text-5xl text-white font-light">
              How to <span className="text-gradient-gold italic">join</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STEPS.map(({ num, title, desc }, i) => (
              <div key={num} className="text-center relative">
                {i < STEPS.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-[calc(50%+3rem)] right-[-3rem] h-px bg-gradient-to-r from-[rgba(201,168,76,0.3)] to-transparent" />
                )}
                <div className="w-16 h-16 rounded-full border border-[rgba(201,168,76,0.3)] bg-[rgba(201,168,76,0.06)] flex items-center justify-center mx-auto mb-6">
                  <span className="font-serif text-lg text-gradient-gold font-light">{num}</span>
                </div>
                <h3 className="text-white font-medium text-base mb-3">{title}</h3>
                <p className="text-white/35 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <section className="py-32 px-6 text-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full bg-[#C9A84C]/5 blur-[100px]" />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto">
          <Crown className="w-10 h-10 text-[#C9A84C] mx-auto mb-6 opacity-60" />
          <h2 className="font-serif text-4xl md:text-5xl text-white font-light mb-4">
            Ready to <span className="text-gradient-gold italic">commit</span>?
          </h2>
          <p className="text-white/30 text-sm mb-10 max-w-md mx-auto leading-relaxed">
            The door is open only to those who lock Bitcoin. Your conviction is your key.
          </p>
          <Link to="/connect" className="btn-gold text-base py-4 px-12 inline-flex items-center gap-3">
            Enter EliteClub <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── FOOTER ───────────────────────────────────────────── */}
      <footer className="border-t border-[rgba(201,168,76,0.08)] py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="font-serif text-sm text-gradient-gold tracking-widest">ELITECLUB</span>
          <p className="text-white/20 text-xs">Powered by Bitcoin. Built for conviction.</p>
          <p className="text-white/15 text-xs">© 2025 EliteClub. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
