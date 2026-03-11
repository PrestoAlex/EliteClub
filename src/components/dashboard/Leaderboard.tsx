import { Trophy, Crown, TrendingUp, Lock } from 'lucide-react'

const MEMBERS = [
  { rank: 1,  user: 'nakamoto_k',  tier: 'Platinum', btc: '12.0', predictions: 94, votes: 847, joined: 'Jan 2024' },
  { rank: 2,  user: 'satoshi_v',   tier: 'Platinum', btc: '5.2',  predictions: 87, votes: 612, joined: 'Feb 2024' },
  { rank: 3,  user: 'cipher_ada',  tier: 'Gold',     btc: '1.1',  predictions: 76, votes: 401, joined: 'Mar 2024' },
  { rank: 4,  user: 'hodlr_rex',   tier: 'Gold',     btc: '0.8',  predictions: 71, votes: 388, joined: 'Mar 2024' },
  { rank: 5,  user: 'vaultmax',    tier: 'Silver',   btc: '0.25', predictions: 58, votes: 210, joined: 'Apr 2024' },
  { rank: 6,  user: 'btc_pilgrim', tier: 'Bronze',   btc: '0.05', predictions: 31, votes: 87,  joined: 'May 2024' },
  { rank: 7,  user: 'you',         tier: 'Gold',     btc: '0.5',  predictions: 44, votes: 156, joined: 'Jun 2024' },
  { rank: 8,  user: 'apex_signal', tier: 'Gold',     btc: '0.7',  predictions: 39, votes: 142, joined: 'Jun 2024' },
  { rank: 9,  user: 'block_monk',  tier: 'Silver',   btc: '0.15', predictions: 27, votes: 98,  joined: 'Jul 2024' },
  { rank: 10, user: 'crypt_iris',  tier: 'Bronze',   btc: '0.03', predictions: 18, votes: 43,  joined: 'Jul 2024' },
]

const TIER_COLORS: Record<string, string> = {
  Platinum: '#E5E4E2',
  Gold:     '#C9A84C',
  Silver:   '#C0C0C0',
  Bronze:   '#CD7F32',
}

const RANK_GLYPHS: Record<number, string> = {
  1: '🥇',
  2: '🥈',
  3: '🥉',
}

export default function Leaderboard() {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-6 py-4 border-b border-[rgba(201,168,76,0.1)] flex items-center justify-between">
        <div>
          <h2 className="text-white font-medium text-sm flex items-center gap-2">
            <Trophy className="w-3.5 h-3.5 text-[#C9A84C]" />
            Leaderboard
          </h2>
          <p className="text-white/30 text-xs mt-0.5">Ranked by conviction · Updated daily</p>
        </div>
      </div>

      {/* Top 3 podium */}
      <div className="px-6 py-5 flex items-end justify-center gap-3 border-b border-[rgba(201,168,76,0.06)]">
        {[MEMBERS[1], MEMBERS[0], MEMBERS[2]].map((m, i) => {
          const isCenter = i === 1
          const podiumHeight = isCenter ? 'h-24' : 'h-16'
          const color = TIER_COLORS[m.tier] ?? '#C9A84C'
          return (
            <div key={m.rank} className={`flex flex-col items-center ${isCenter ? 'order-2' : i === 0 ? 'order-1' : 'order-3'}`}>
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center mb-2 text-sm font-semibold"
                style={{ background: `${color}20`, border: `2px solid ${color}50`, color }}
              >
                {isCenter ? <Crown className="w-4 h-4" /> : m.rank}
              </div>
              <p className="text-white/60 text-[10px] mb-2 truncate max-w-[5rem] text-center">{m.user}</p>
              <div
                className={`w-20 ${podiumHeight} rounded-t-lg flex flex-col items-center justify-end pb-2`}
                style={{ background: `${color}12`, border: `1px solid ${color}30`, borderBottom: 'none' }}
              >
                <span className="text-lg">{RANK_GLYPHS[m.rank]}</span>
                <p className="text-[9px] text-white/30 mt-1">{m.btc} BTC</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Full list */}
      <div className="flex-1 overflow-y-auto">
        <table className="w-full">
          <thead>
            <tr className="text-white/25 text-[10px] tracking-widest uppercase">
              <th className="text-left px-6 py-3">#</th>
              <th className="text-left px-2 py-3">Member</th>
              <th className="text-right px-2 py-3 hidden sm:table-cell">
                <span className="flex items-center justify-end gap-1"><Lock className="w-2.5 h-2.5" /> BTC</span>
              </th>
              <th className="text-right px-2 py-3 hidden md:table-cell">
                <span className="flex items-center justify-end gap-1"><TrendingUp className="w-2.5 h-2.5" /> Accuracy</span>
              </th>
              <th className="text-right px-6 py-3">Votes</th>
            </tr>
          </thead>
          <tbody>
            {MEMBERS.map((m) => {
              const isMe = m.user === 'you'
              const color = TIER_COLORS[m.tier] ?? '#C9A84C'
              return (
                <tr
                  key={m.rank}
                  className={`border-b border-[rgba(255,255,255,0.03)] transition-colors ${
                    isMe
                      ? 'bg-[rgba(201,168,76,0.06)]'
                      : 'hover:bg-white/2'
                  }`}
                >
                  <td className="px-6 py-3.5">
                    <span className="text-sm">
                      {RANK_GLYPHS[m.rank] ?? (
                        <span className="text-white/30 font-mono text-xs">{m.rank}</span>
                      )}
                    </span>
                  </td>
                  <td className="px-2 py-3.5">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0"
                        style={{ background: `${color}18`, border: `1px solid ${color}35`, color }}
                      >
                        {isMe ? <Crown className="w-3 h-3" /> : m.user[0].toUpperCase()}
                      </div>
                      <div>
                        <p className={`text-xs font-medium ${isMe ? 'text-[#C9A84C]' : 'text-white/70'}`}>
                          {isMe ? 'You' : m.user}
                        </p>
                        <p className="text-[9px]" style={{ color: `${color}80` }}>{m.tier}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-2 py-3.5 text-right hidden sm:table-cell">
                    <span className="text-xs text-white/50 font-mono">{m.btc}</span>
                  </td>
                  <td className="px-2 py-3.5 text-right hidden md:table-cell">
                    <span className={`text-xs font-mono ${m.predictions >= 80 ? 'text-green-400/70' : 'text-white/40'}`}>
                      {m.predictions}%
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right">
                    <span className="text-xs text-white/40 font-mono">{m.votes.toLocaleString()}</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
