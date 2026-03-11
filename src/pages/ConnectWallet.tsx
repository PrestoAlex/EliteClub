import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Crown, Wallet, ArrowRight, Shield, ChevronLeft } from 'lucide-react'
import { useOPNetWallet } from '../hooks/useOPNetWallet'
import { disconnectWallet } from '../services/opnetWallet'

const WALLETS = [
  { id: 'opnet', name: 'OP_NET Wallet', desc: 'Native Bitcoin Layer 1 wallet with OP_NET contract support.', icon: '⚡' },
]

export default function ConnectWallet() {
  const [selected, setSelected] = useState<string | null>(null)
  const navigate = useNavigate()
  const { wallet, loading, connect } = useOPNetWallet()

  const handleConnect = async () => {
    if (!selected) return
    // Check if OP_NET extension is installed
    if (!window.opnet) {
      alert('OP_NET Wallet extension not detected. Please install it first.')
      return
    }
    
    // Clear any existing state first
    await disconnectWallet()
    
    const result = await connect()
    if (result.ok) {
      navigate('/lock')
    } else {
      console.error('Wallet connection failed:', result.error)
      alert(`Connection failed: ${result.error}`)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-[#C9A84C]/5 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(201,168,76,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(201,168,76,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Header */}
        <Link to="/" className="flex items-center gap-2 text-white/30 hover:text-[#C9A84C] transition-colors mb-10 text-sm">
          <ChevronLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#C9A84C] to-[#B8860B] flex items-center justify-center mx-auto mb-5 shadow-gold-lg">
            <Crown className="w-7 h-7 text-black" strokeWidth={2} />
          </div>
          <h1 className="font-serif text-3xl text-white font-light mb-2">
            Connect Your <span className="text-gradient-gold">OP_NET Vault</span>
          </h1>
          <p className="text-white/30 text-sm">
            EliteClub operates exclusively on Bitcoin Layer 1 via OP_NET contracts. Click below to request wallet connection.
          </p>
        </div>

        {/* Wallet list */}
        <div className="space-y-3 mb-6">
          {WALLETS.map(({ id, name, desc, icon }) => (
            <button
              key={id}
              onClick={() => setSelected(id)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${
                selected === id
                  ? 'border-[rgba(201,168,76,0.5)] bg-[rgba(201,168,76,0.08)]'
                  : 'border-[rgba(255,255,255,0.06)] bg-[#111] hover:border-[rgba(201,168,76,0.25)] hover:bg-[rgba(201,168,76,0.04)]'
              }`}
            >
              <span className="text-2xl flex-shrink-0">{icon}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${selected === id ? 'text-[#C9A84C]' : 'text-white/80'}`}>
                  {name}
                </p>
                <p className="text-white/30 text-xs mt-0.5">{desc}</p>
              </div>
              {selected === id && (
                <div className="w-5 h-5 rounded-full bg-[#C9A84C] flex items-center justify-center flex-shrink-0">
                  <svg className="w-3 h-3 text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Connect button */}
        <button
          onClick={handleConnect}
          disabled={!selected || loading}
          className={`w-full py-4 rounded-xl font-semibold text-sm transition-all duration-300 flex items-center justify-center gap-2 ${
            selected && !loading
              ? 'btn-gold'
              : 'bg-white/5 text-white/20 cursor-not-allowed border border-white/5'
          }`}
        >
          {loading ? (
            <>
              <div className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" />
              Connecting...
            </>
          ) : (
            <>
              <Wallet className="w-4 h-4" />
              Connect Wallet
              {selected && <ArrowRight className="w-4 h-4" />}
            </>
          )}
        </button>

        <div className="mt-6 flex items-start gap-3 p-4 rounded-xl bg-[rgba(201,168,76,0.04)] border border-[rgba(201,168,76,0.1)]">
          <Shield className="w-4 h-4 text-[#C9A84C]/60 flex-shrink-0 mt-0.5" />
          <p className="text-white/25 text-xs leading-relaxed">
            EliteClub never touches custody. Keys remain on your hardware, signals settle directly on Bitcoin Layer 1.
          </p>
        </div>
      </div>
    </div>
  )
}
