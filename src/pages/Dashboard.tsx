import { useState, type ReactNode } from 'react'
import { Routes, Route, useNavigate, useLocation, Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  MessageSquare, Vote, Image, TrendingUp,
  Trophy, Lock, LogOut, ChevronRight, Menu, X
} from 'lucide-react'
import AlphaChat from '../components/dashboard/AlphaChat'
import DAOVoting from '../components/dashboard/DAOVoting'
import NFTVault from '../components/dashboard/NFTVault'
import PredictionMarkets from '../components/dashboard/PredictionMarkets'
import Leaderboard from '../components/dashboard/Leaderboard'
import { useOPNetWallet } from '../hooks/useOPNetWallet'
import logoImage from '../assets/branding/logo.png'
import backgroundImage from '../assets/branding/background.png'

const NAV = [
  { id: 'alpha',       label: 'Alpha Chat',   icon: MessageSquare, path: '/dashboard/alpha' },
  { id: 'dao',         label: 'DAO Voting',   icon: Vote,          path: '/dashboard/dao' },
  { id: 'nft',         label: 'NFT Vault',    icon: Image,         path: '/dashboard/nft' },
  { id: 'predictions', label: 'Predictions',  icon: TrendingUp,    path: '/dashboard/predictions' },
  { id: 'leaderboard', label: 'Leaderboard',  icon: Trophy,        path: '/dashboard/leaderboard' },
]

const SectionWrapper = ({ children }: { children: ReactNode }) => (
  <motion.div
    className="h-full"
    initial={{ opacity: 0, y: 18 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -18 }}
    transition={{ duration: 0.35, ease: 'easeOut' }}
  >
    {children}
  </motion.div>
)

export default function Dashboard() {
  const navigate  = useNavigate()
  const location  = useLocation()
  const { wallet, disconnect } = useOPNetWallet()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLeaveClub = async () => {
    await disconnect()
    navigate('/')
  }

  const handleBackToHome = () => {
    navigate('/')
  }

  const isActive = (path: string) =>
    location.pathname === path ||
    (location.pathname === '/dashboard' && path === '/dashboard/alpha')

  const pageBackgroundStyle = {
    backgroundImage: `linear-gradient(135deg, rgba(8,8,8,0.46), rgba(5,5,5,0.56)), radial-gradient(circle at 18% 28%, rgba(201,168,76,0.08), transparent 52%), radial-gradient(circle at 82% 72%, rgba(185,134,11,0.06), transparent 42%), url(${backgroundImage})`,
    backgroundSize: 'cover, 80% 80%, 70% 70%, cover',
    backgroundPosition: 'center, 18% 28%, 82% 72%, center',
    backgroundAttachment: 'fixed, fixed, fixed, fixed',
    backgroundRepeat: 'no-repeat',
  }

  return (
    <div className="flex h-screen bg-black/15 backdrop-blur-[1px] overflow-hidden" style={pageBackgroundStyle}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── SIDEBAR ── */}
      <aside
        className={`
          fixed md:relative z-50 md:z-auto inset-y-0 left-0
          flex flex-col w-64 h-full border-r border-[rgba(201,168,76,0.1)] bg-black/30 backdrop-blur-sm
          transition-transform duration-300
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className="flex items-center justify-between gap-3 p-5 border-b border-[rgba(201,168,76,0.1)]">
          <Link to="/" className="flex items-center gap-3">
            <div className="relative w-8 h-8 overflow-visible">
            <img src={logoImage} alt="EliteClub" className="w-24 h-24 object-contain absolute -top-8 -left-8 animate-pulse" style={{ animationDuration: '3s' }} />
          </div>
            <span className="font-serif text-sm font-semibold tracking-widest text-gradient-gold">ELITECLUB</span>
          </Link>
          <button className="md:hidden text-white/40 hover:text-white" onClick={() => setSidebarOpen(false)}>
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Member card */}
        <div className="mx-4 mt-4 p-3 rounded-xl bg-[rgba(201,168,76,0.06)] border border-[rgba(201,168,76,0.15)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[rgba(201,168,76,0.2)] flex items-center justify-center">
              <Lock className="w-3.5 h-3.5 text-[#C9A84C]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-[#C9A84C] font-medium truncate">
                {wallet.address ? `${wallet.address.slice(0,6)}...${wallet.address.slice(-4)}` : 'Not connected'}
              </p>
              <p className="text-white text-sm font-semibold">
                {wallet.balance && wallet.balance > 0 
                  ? `${(wallet.balance / 1e8).toFixed(4)} BTC` 
                  : wallet.balance === 0 
                    ? '0.0000 BTC' 
                    : '0.5000 BTC (demo)'
                }
              </p>
            </div>
            <span className="text-[10px] text-[#C9A84C]/70 bg-[rgba(201,168,76,0.1)] rounded-full px-2 py-0.5 border border-[rgba(201,168,76,0.2)] flex-shrink-0">
              Gold
            </span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV.map(({ id, label, icon: Icon, path }) => {
            const active = isActive(path)
            return (
              <button
                key={id}
                onClick={() => { navigate(path); setSidebarOpen(false) }}
                className={`w-full group flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200 text-left ${
                  active
                    ? 'bg-[rgba(201,168,76,0.12)] text-[#C9A84C] border border-[rgba(201,168,76,0.25)]'
                    : 'text-white/40 hover:text-white/80 hover:bg-white/4 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-[#C9A84C]' : 'text-white/30 group-hover:text-white/60'}`} />
                <span className="text-sm font-medium flex-1">{label}</span>
                {active && <ChevronRight className="w-3 h-3 text-[#C9A84C]/60" />}
              </button>
            )
          })}
        </nav>

        {/* Leave */}
        <div className="p-3 border-t border-[rgba(201,168,76,0.1)]">
          <button
            onClick={handleLeaveClub}
            className="w-full flex items-center gap-3 rounded-xl px-3 py-3 text-white/25 hover:text-red-400/60 hover:bg-red-500/5 transition-all duration-200"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            <span className="text-sm font-medium">Leave Club</span>
          </button>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-[rgba(201,168,76,0.08)] flex-shrink-0">
          <button
            className="md:hidden text-white/40 hover:text-[#C9A84C] transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-xs text-white/45 uppercase tracking-[0.3em]">
            <span className="hidden sm:inline">EliteClub</span>
            <span className="text-white/20">/</span>
            <h1 className="text-white/70 tracking-[0.2em]">
              {NAV.find((n) => isActive(n.path))?.label ?? 'Dashboard'}
            </h1>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <button
              onClick={handleBackToHome}
              className="text-white/40 hover:text-white/60 text-xs transition-colors"
            >
              ← Home
            </button>
            <div className="flex items-center gap-2 text-xs text-[#C9A84C]/70 border border-[rgba(201,168,76,0.2)] rounded-full px-3 py-1.5">
              <div className={`w-1.5 h-1.5 rounded-full ${wallet.connected ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`} />
              {wallet.connected ? 'Connected' : 'Disconnected'}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-hidden">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route index              element={<SectionWrapper><AlphaChat /></SectionWrapper>} />
              <Route path="alpha"       element={<SectionWrapper><AlphaChat /></SectionWrapper>} />
              <Route path="dao"         element={<SectionWrapper><DAOVoting /></SectionWrapper>} />
              <Route path="nft"         element={<SectionWrapper><NFTVault /></SectionWrapper>} />
              <Route path="predictions" element={<SectionWrapper><PredictionMarkets /></SectionWrapper>} />
              <Route path="leaderboard" element={<SectionWrapper><Leaderboard /></SectionWrapper>} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
