import { Link, useLocation } from 'react-router-dom'
import {
  Crown, MessageSquare, Vote, Image, TrendingUp,
  Trophy, Lock, LogOut, ChevronRight
} from 'lucide-react'

const navItems = [
  { id: 'alpha',       label: 'Alpha Chat',        icon: MessageSquare, path: '/dashboard/alpha' },
  { id: 'dao',         label: 'DAO Voting',         icon: Vote,          path: '/dashboard/dao' },
  { id: 'nft',         label: 'NFT Vault',          icon: Image,         path: '/dashboard/nft' },
  { id: 'predictions', label: 'Predictions',        icon: TrendingUp,    path: '/dashboard/predictions' },
  { id: 'leaderboard', label: 'Leaderboard',        icon: Trophy,        path: '/dashboard/leaderboard' },
]

interface SidebarProps {
  collapsed?: boolean
}

export default function Sidebar({ collapsed = false }: SidebarProps) {
  const location = useLocation()

  return (
    <aside
      className={`flex flex-col h-screen sticky top-0 border-r border-[rgba(201,168,76,0.12)] bg-[#0A0A0A] transition-all duration-300 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className={`flex items-center gap-3 p-6 border-b border-[rgba(201,168,76,0.1)] ${collapsed ? 'justify-center px-3' : ''}`}>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C9A84C] to-[#B8860B] flex items-center justify-center shadow-gold flex-shrink-0">
          <Crown className="w-3.5 h-3.5 text-black" strokeWidth={2.5} />
        </div>
        {!collapsed && (
          <span className="font-serif text-base font-semibold tracking-widest text-gradient-gold">
            ELITECLUB
          </span>
        )}
      </div>

      {!collapsed && (
        <div className="mx-4 mt-4 p-3 rounded-xl bg-[rgba(201,168,76,0.06)] border border-[rgba(201,168,76,0.15)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C9A84C]/30 to-[#B8860B]/30 flex items-center justify-center">
              <Lock className="w-3.5 h-3.5 text-[#C9A84C]" />
            </div>
            <div>
              <p className="text-xs text-[#C9A84C] font-medium">Locked</p>
              <p className="text-sm text-white font-semibold">0.5 BTC</p>
            </div>
            <div className="ml-auto">
              <span className="text-[10px] text-[#C9A84C]/70 bg-[rgba(201,168,76,0.1)] rounded-full px-2 py-0.5 border border-[rgba(201,168,76,0.2)]">
                Gold Tier
              </span>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ id, label, icon: Icon, path }) => {
          const active = location.pathname === path || (location.pathname === '/dashboard' && id === 'alpha')
          return (
            <Link
              key={id}
              to={path}
              className={`group flex items-center gap-3 rounded-xl px-3 py-3 transition-all duration-200 ${
                active
                  ? 'bg-[rgba(201,168,76,0.12)] text-[#C9A84C] border border-[rgba(201,168,76,0.25)]'
                  : 'text-white/40 hover:text-white/80 hover:bg-white/4'
              } ${collapsed ? 'justify-center' : ''}`}
            >
              <Icon
                className={`w-4 h-4 flex-shrink-0 transition-colors ${
                  active ? 'text-[#C9A84C]' : 'text-white/30 group-hover:text-white/60'
                }`}
              />
              {!collapsed && (
                <>
                  <span className="text-sm font-medium flex-1">{label}</span>
                  {active && <ChevronRight className="w-3 h-3 text-[#C9A84C]/60" />}
                </>
              )}
            </Link>
          )
        })}
      </nav>

      <div className={`p-3 border-t border-[rgba(201,168,76,0.1)] ${collapsed ? '' : ''}`}>
        <Link
          to="/"
          className={`flex items-center gap-3 rounded-xl px-3 py-3 text-white/30 hover:text-red-400/70 hover:bg-red-500/5 transition-all duration-200 ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          {!collapsed && <span className="text-sm font-medium">Leave Club</span>}
        </Link>
      </div>
    </aside>
  )
}
