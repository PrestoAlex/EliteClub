import { useState, useRef, useEffect } from 'react'
import { Send, Crown, Lock } from 'lucide-react'

const MOCK_MESSAGES = [
  { id: 1, user: 'satoshi_v',   tier: 'Platinum', btc: '5.2',  time: '14:02', text: 'BTC breaking ATH before EOY is my base case. The macro setup is too aligned.' },
  { id: 2, user: 'hodlr_rex',   tier: 'Gold',     btc: '0.8',  time: '14:05', text: 'Agreed. ETF inflows haven\'t slowed. Institutional demand is structural now.' },
  { id: 3, user: 'cipher_ada',  tier: 'Gold',     btc: '1.1',  time: '14:07', text: 'What\'s everyone\'s take on the halving cycle compression? Are we entering a new regime?' },
  { id: 4, user: 'vaultmax',    tier: 'Silver',   btc: '0.25', time: '14:09', text: 'OP_NET contracts on L1 changes everything for Bitcoin DeFi. This is early.' },
  { id: 5, user: 'nakamoto_k',  tier: 'Platinum', btc: '12.0', time: '14:11', text: 'Been accumulating sub-60k. The signal from long-term holder activity is extremely bullish.' },
  { id: 6, user: 'btc_pilgrim', tier: 'Bronze',   btc: '0.05', time: '14:14', text: 'First time posting here. This is a completely different quality of discussion.' },
  { id: 7, user: 'satoshi_v',   tier: 'Platinum', btc: '5.2',  time: '14:16', text: 'Welcome. Signal-to-noise here is the highest I\'ve seen in any community. Exactly why I locked.' },
]

const TIER_COLORS: Record<string, string> = {
  Platinum: '#E5E4E2',
  Gold:     '#C9A84C',
  Silver:   '#C0C0C0',
  Bronze:   '#CD7F32',
}

export default function AlphaChat() {
  const [messages, setMessages] = useState(MOCK_MESSAGES)
  const [input, setInput]       = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const send = () => {
    const text = input.trim()
    if (!text) return
    setMessages((prev) => [
      ...prev,
      {
        id:   prev.length + 1,
        user: 'you',
        tier: 'Gold',
        btc:  '0.5',
        time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }),
        text,
      },
    ])
    setInput('')
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(201,168,76,0.1)]">
        <div>
          <h2 className="text-white font-medium text-sm flex items-center gap-2">
            <Lock className="w-3.5 h-3.5 text-[#C9A84C]" />
            Alpha Chat
          </h2>
          <p className="text-white/30 text-xs mt-0.5">Members only · {messages.length} messages today</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
          </span>
          <span className="text-white/30 text-xs">47 online</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {messages.map((msg) => {
          const isMe = msg.user === 'you'
          const color = TIER_COLORS[msg.tier] ?? '#C9A84C'
          return (
            <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
              {/* Avatar */}
              <div
                className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold"
                style={{ background: `${color}20`, border: `1px solid ${color}40`, color }}
              >
                {msg.user === 'you' ? <Crown className="w-3.5 h-3.5" /> : msg.user[0].toUpperCase()}
              </div>

              {/* Bubble */}
              <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                {!isMe && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium" style={{ color }}>
                      {msg.user}
                    </span>
                    <span
                      className="text-[9px] px-1.5 py-0.5 rounded-full tracking-wider"
                      style={{ color, background: `${color}15`, border: `1px solid ${color}25` }}
                    >
                      {msg.tier}
                    </span>
                    <span className="text-white/20 text-[10px]">{msg.btc} BTC</span>
                  </div>
                )}
                <div
                  className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    isMe
                      ? 'bg-[rgba(201,168,76,0.15)] border border-[rgba(201,168,76,0.3)] text-white'
                      : 'bg-[#1A1A1A] border border-[rgba(255,255,255,0.05)] text-white/80'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="text-white/20 text-[10px] px-1">{msg.time}</span>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-6 py-4 border-t border-[rgba(201,168,76,0.1)]">
        <div className="flex items-center gap-3 bg-[#141414] border border-[rgba(201,168,76,0.15)] rounded-2xl px-4 py-3 focus-within:border-[rgba(201,168,76,0.35)] transition-colors">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder="Share your alpha..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-white/20 outline-none"
          />
          <button
            onClick={send}
            disabled={!input.trim()}
            className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
              input.trim()
                ? 'bg-gradient-to-br from-[#C9A84C] to-[#B8860B] text-black shadow-gold'
                : 'bg-white/5 text-white/20'
            }`}
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
