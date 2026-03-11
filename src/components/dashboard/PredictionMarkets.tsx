import { useState } from 'react'
import { TrendingUp, Clock, Plus, Users } from 'lucide-react'

const PREDICTIONS = [
  {
    id: 1,
    title: 'BTC will reach $150k before end of 2025',
    creator: 'satoshi_v',
    tier: 'Platinum',
    yesStake: 12.4,
    noStake: 3.1,
    participants: 847,
    deadline: 'Dec 31, 2025',
    confidence: 80,
    myPosition: 'yes' as string | null,
  },
  {
    id: 2,
    title: 'Bitcoin ETF daily inflows will exceed $1B before Q2 2025',
    creator: 'hodlr_rex',
    tier: 'Gold',
    yesStake: 8.2,
    noStake: 5.7,
    participants: 512,
    deadline: 'Apr 30, 2025',
    confidence: 59,
    myPosition: null,
  },
  {
    id: 3,
    title: 'OP_NET will process 1M transactions in its first 6 months',
    creator: 'vaultmax',
    tier: 'Silver',
    yesStake: 4.1,
    noStake: 2.8,
    participants: 203,
    deadline: 'Jun 01, 2025',
    confidence: 59,
    myPosition: null,
  },
  {
    id: 4,
    title: 'Bitcoin dominance will exceed 60% by mid-2025',
    creator: 'nakamoto_k',
    tier: 'Platinum',
    yesStake: 18.7,
    noStake: 6.2,
    participants: 1204,
    deadline: 'Jul 01, 2025',
    confidence: 75,
    myPosition: 'yes',
  },
]

export default function PredictionMarkets() {
  const [predictions, setPredictions] = useState(PREDICTIONS)
  const [showCreate, setShowCreate] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDeadline, setNewDeadline] = useState('')

  const takePosition = (id: number, position: 'yes' | 'no') => {
    setPredictions((prev) =>
      prev.map((p) =>
        p.id === id && !p.myPosition
          ? {
              ...p,
              myPosition: position,
              participants: p.participants + 1,
              yesStake: position === 'yes' ? p.yesStake + 0.1 : p.yesStake,
              noStake:  position === 'no'  ? p.noStake  + 0.1 : p.noStake,
            }
          : p
      )
    )
  }

  const createPrediction = () => {
    if (!newTitle.trim()) return
    setPredictions((prev) => [
      {
        id: prev.length + 1,
        title: newTitle,
        creator: 'you',
        tier: 'Gold',
        yesStake: 0,
        noStake: 0,
        participants: 0,
        deadline: newDeadline || 'TBD',
        confidence: 50,
        myPosition: null,
      },
      ...prev,
    ])
    setNewTitle('')
    setNewDeadline('')
    setShowCreate(false)
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-6 py-4 border-b border-[rgba(201,168,76,0.1)] flex items-center justify-between">
        <div>
          <h2 className="text-white font-medium text-sm flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-[#C9A84C]" />
            Prediction Markets
          </h2>
          <p className="text-white/30 text-xs mt-0.5">Member-created · Bitcoin-native forecasting</p>
        </div>
        <button onClick={() => setShowCreate(!showCreate)} className="btn-gold py-1.5 px-4 text-xs flex items-center gap-1.5">
          <Plus className="w-3 h-3" /> Create
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {/* Create form */}
        {showCreate && (
          <div className="elite-card border-[rgba(201,168,76,0.35)]">
            <p className="text-xs text-[#C9A84C] tracking-widest uppercase mb-4">New Prediction</p>
            <textarea
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. BTC will reach $200k before 2026..."
              className="w-full bg-[#0A0A0A] border border-[rgba(201,168,76,0.2)] rounded-xl p-3 text-white/80 text-sm placeholder:text-white/20 outline-none resize-none h-20 focus:border-[rgba(201,168,76,0.4)] transition-colors"
            />
            <input
              type="text"
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              placeholder="Deadline (e.g. Dec 31, 2025)"
              className="w-full bg-[#0A0A0A] border border-[rgba(201,168,76,0.2)] rounded-xl p-3 text-white/80 text-sm placeholder:text-white/20 outline-none focus:border-[rgba(201,168,76,0.4)] transition-colors mt-2"
            />
            <div className="flex gap-2 mt-3">
              <button onClick={createPrediction} className="btn-gold flex-1 py-2 text-xs">
                Publish Prediction
              </button>
              <button
                onClick={() => setShowCreate(false)}
                className="flex-1 py-2 text-xs text-white/30 border border-white/10 rounded-xl hover:text-white/50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* Prediction cards */}
        {predictions.map((p) => {
          const total = p.yesStake + p.noStake || 1
          const yesPct = Math.round((p.yesStake / total) * 100)
          return (
            <div key={p.id} className="elite-card">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="text-white text-sm font-medium leading-snug flex-1">{p.title}</h3>
                <div className="flex-shrink-0 text-right">
                  <p
                    className="text-2xl font-serif font-light"
                    style={{ color: yesPct >= 50 ? '#4ade80' : '#f87171' }}
                  >
                    {yesPct}%
                  </p>
                  <p className="text-[9px] text-white/25">YES probability</p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden mb-3">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${yesPct}%`,
                    background: 'linear-gradient(90deg, #4ade80, #22c55e)',
                  }}
                />
              </div>

              <div className="flex items-center justify-between text-xs text-white/30 mb-4">
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {p.participants.toLocaleString()} members
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {p.deadline}
                  </span>
                </div>
                <span className="text-[10px]">
                  ↑ {p.yesStake.toFixed(1)} BTC · ↓ {p.noStake.toFixed(1)} BTC
                </span>
              </div>

              {!p.myPosition ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => takePosition(p.id, 'yes')}
                    className="flex-1 py-2 rounded-lg text-xs font-medium bg-green-500/8 text-green-400/70 border border-green-400/15 hover:bg-green-500/15 hover:text-green-400 transition-all"
                  >
                    ↑ Bet YES
                  </button>
                  <button
                    onClick={() => takePosition(p.id, 'no')}
                    className="flex-1 py-2 rounded-lg text-xs font-medium bg-red-500/8 text-red-400/70 border border-red-400/15 hover:bg-red-500/15 hover:text-red-400 transition-all"
                  >
                    ↓ Bet NO
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={`px-3 py-1.5 rounded-lg border font-medium ${
                      p.myPosition === 'yes'
                        ? 'bg-green-500/10 text-green-400 border-green-400/25'
                        : 'bg-red-500/10 text-red-400 border-red-400/25'
                    }`}
                  >
                    Your position: {p.myPosition === 'yes' ? '↑ YES' : '↓ NO'}
                  </span>
                  <span className="text-white/25">
                    by {p.creator === 'you' ? 'you' : p.creator}
                  </span>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
