import { Image, Lock, Star } from 'lucide-react'

const NFTS = [
  { id: 1, name: 'Genesis Member #0042',   tier: 'Platinum', rarity: 'Legendary', locked: '2.1 BTC', edition: '42 / 100',   bg: 'from-purple-900/40 to-[#0A0A0A]',   glow: '#9B59B6' },
  { id: 2, name: 'Alpha Founder #0217',    tier: 'Gold',     rarity: 'Epic',      locked: '0.8 BTC', edition: '217 / 500',  bg: 'from-[#C9A84C]/20 to-[#0A0A0A]',   glow: '#C9A84C' },
  { id: 3, name: 'Signal Bearer #1204',    tier: 'Gold',     rarity: 'Rare',      locked: '0.5 BTC', edition: '1204 / 2000', bg: 'from-blue-900/30 to-[#0A0A0A]',    glow: '#3B82F6' },
  { id: 4, name: 'Conviction Seal #0891',  tier: 'Silver',   rarity: 'Uncommon',  locked: '0.2 BTC', edition: '891 / 5000',  bg: 'from-gray-700/30 to-[#0A0A0A]',    glow: '#C0C0C0' },
]

const UPCOMING = [
  { name: 'Q1 2025 Drop',    desc: 'Reserved for 6+ month lockers',      date: 'Mar 15, 2025', eligibility: true },
  { name: 'Council Badge',   desc: 'Platinum members only',              date: 'Apr 01, 2025', eligibility: false },
  { name: 'Prediction Prophet', desc: 'Top 10 prediction accuracy holders', date: 'Apr 20, 2025', eligibility: true },
]

const RARITY_COLORS: Record<string, string> = {
  Legendary: '#9B59B6',
  Epic:      '#C9A84C',
  Rare:      '#3B82F6',
  Uncommon:  '#C0C0C0',
}

export default function NFTVault() {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-6 py-4 border-b border-[rgba(201,168,76,0.1)] flex items-center justify-between">
        <div>
          <h2 className="text-white font-medium text-sm flex items-center gap-2">
            <Image className="w-3.5 h-3.5 text-[#C9A84C]" />
            NFT Vault
          </h2>
          <p className="text-white/30 text-xs mt-0.5">{NFTS.length} items · Exclusive to members</p>
        </div>
        <span className="text-xs text-[#C9A84C] border border-[rgba(201,168,76,0.25)] rounded-full px-3 py-1">
          Gold Vault
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
        {/* Owned NFTs */}
        <div>
          <p className="text-white/30 text-[10px] tracking-widest uppercase mb-4">Your Collection</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {NFTS.map((nft) => {
              const rarityColor = RARITY_COLORS[nft.rarity] ?? '#C9A84C'
              return (
                <div
                  key={nft.id}
                  className="rounded-2xl overflow-hidden border cursor-pointer group transition-all duration-300 hover:scale-[1.02]"
                  style={{ borderColor: `${rarityColor}30` }}
                >
                  {/* NFT visual */}
                  <div
                    className={`relative h-40 bg-gradient-to-br ${nft.bg} flex items-center justify-center overflow-hidden`}
                  >
                    <div
                      className="absolute inset-0 opacity-20 group-hover:opacity-40 transition-opacity"
                      style={{ background: `radial-gradient(circle at center, ${rarityColor}40, transparent 70%)` }}
                    />
                    {/* Abstract NFT art */}
                    <div className="relative z-10 text-center">
                      <div
                        className="w-16 h-16 rounded-full border-2 flex items-center justify-center mx-auto mb-2"
                        style={{ borderColor: `${rarityColor}60`, background: `${rarityColor}15` }}
                      >
                        <Star className="w-7 h-7" style={{ color: rarityColor }} />
                      </div>
                      <div
                        className="text-[10px] tracking-widest px-2 py-0.5 rounded-full border"
                        style={{ color: rarityColor, borderColor: `${rarityColor}40`, background: `${rarityColor}15` }}
                      >
                        {nft.rarity}
                      </div>
                    </div>
                    {/* Top badge */}
                    <div className="absolute top-2 right-2 bg-black/60 backdrop-blur-sm rounded-full px-2 py-0.5">
                      <span className="text-[9px] text-white/50 tracking-wider">{nft.edition}</span>
                    </div>
                  </div>

                  {/* NFT info */}
                  <div className="p-3 bg-[#111]">
                    <p className="text-white text-xs font-medium mb-1.5">{nft.name}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[10px] text-white/30">
                        <Lock className="w-2.5 h-2.5" />
                        {nft.locked}
                      </div>
                      <span
                        className="text-[9px] px-1.5 py-0.5 rounded-full"
                        style={{ color: rarityColor, background: `${rarityColor}15` }}
                      >
                        {nft.tier}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Upcoming drops */}
        <div>
          <p className="text-white/30 text-[10px] tracking-widest uppercase mb-4">Upcoming Drops</p>
          <div className="space-y-3">
            {UPCOMING.map(({ name, desc, date, eligibility }) => (
              <div
                key={name}
                className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
                  eligibility
                    ? 'border-[rgba(201,168,76,0.2)] bg-[rgba(201,168,76,0.04)] hover:border-[rgba(201,168,76,0.35)]'
                    : 'border-white/5 bg-white/2 opacity-50'
                }`}
              >
                <div>
                  <p className="text-white text-sm font-medium mb-0.5">{name}</p>
                  <p className="text-white/30 text-xs">{desc}</p>
                </div>
                <div className="text-right flex-shrink-0 ml-4">
                  <p className="text-[10px] text-white/30 mb-1">{date}</p>
                  {eligibility ? (
                    <span className="text-[10px] text-green-400/70 border border-green-400/20 rounded-full px-2 py-0.5">
                      Eligible
                    </span>
                  ) : (
                    <span className="text-[10px] text-white/20 border border-white/10 rounded-full px-2 py-0.5">
                      Locked
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
