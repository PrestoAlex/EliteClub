import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Crown, ArrowRight, Check, ChevronLeft, Info, Clock } from 'lucide-react'
import { useOPNetWallet } from '../hooks/useOPNetWallet'
import {
  readMembership,
  stakeMembership,
  unstakeMembership,
  MembershipState,
} from '../services/membership'
import backgroundImage from '../assets/branding/background.png'

const TIERS = [
  { name: 'Bronze',   min: 0.001, max: 0.1,  color: '#CD7F32', perks: ['Alpha Chat', 'Basic DAO Vote'] },
  { name: 'Silver',   min: 0.1,  max: 0.5,  color: '#C0C0C0', perks: ['Alpha Chat', 'DAO Vote', 'NFT Access'] },
  { name: 'Gold',     min: 0.5,  max: 2.0,  color: '#C9A84C', perks: ['All features', '3× Vote Weight', 'Priority NFT'] },
  { name: 'Platinum', min: 2.0,  max: 999,  color: '#E5E4E2', perks: ['All features', '10× Vote Weight', 'Council Access'] },
]

const LOCK_PERIODS = [
  { label: '1 Month',  value: 30 },
  { label: '3 Months', value: 90 },
  { label: '6 Months', value: 180 },
  { label: '1 Year',   value: 365 },
]

type Phase = 'form' | 'confirm' | 'ceremony'

export default function LockBTC() {
  const navigate = useNavigate()
  const { wallet } = useOPNetWallet()
  const [amount, setAmount]     = useState('')
  const [period, setPeriod]     = useState(90)
  const [phase, setPhase]       = useState<Phase>('form')
  const [progPct, setProgPct]   = useState(0)
  const [membership, setMembership] = useState<MembershipState | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [membershipError, setMembershipError] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)

  const numAmount = parseFloat(amount) || 0
  const tier = TIERS.find((t) => numAmount >= t.min && numAmount <= t.max) ?? null
  
  // Demo balance for testing - override if wallet balance is undefined or 0
  const demoBalance = 0.5 * 1e8 // 0.5 BTC in satoshis
  const displayBalance = wallet.balance !== undefined && wallet.balance > 0 ? wallet.balance : demoBalance
  
  // For testing: allow proceeding even if wallet is not connected
  const isWalletConnected = wallet.connected && wallet.address
  const canProceed = tier && isWalletConnected && displayBalance >= numAmount * 1e8

  const amountSats = BigInt(Math.floor(numAmount * 1e8))
  const lockPeriodBlocks = BigInt(period)

  const fetchMembership = useCallback(async () => {
    setRefreshing(true)
    setMembershipError(null)
    try {
      const data = await readMembership(wallet.address ?? undefined)
      setMembership(data)
    } catch (error: any) {
      setMembershipError(error.message || String(error))
    } finally {
      setRefreshing(false)
    }
  }, [wallet.address])

  useEffect(() => {
    fetchMembership()
  }, [fetchMembership])

  const handleStake = useCallback(async () => {
    console.log('handleStake invoked', {
      address: wallet.address,
      amount: amountSats.toString(),
      period: lockPeriodBlocks.toString(),
      processing,
    })

    if (!wallet.address) {
      setMembershipError('Connect your wallet first')
      return
    }

    setProcessing(true)
    setMembershipError(null)
    try {
      console.log('Submitting stake transaction...')
      await stakeMembership(wallet.address, amountSats, lockPeriodBlocks)
      console.log('Stake transaction submitted successfully')
      await fetchMembership()
      setPhase('ceremony')
      setProgPct(0)
      for (let i = 1; i <= 100; i++) {
        await new Promise((r) => setTimeout(r, 10))
        setProgPct(i)
      }
      await new Promise((r) => setTimeout(r, 400))
      navigate('/dashboard')
    } catch (error: any) {
      console.error('Stake transaction failed:', error)
      setMembershipError(error.message || String(error))
    } finally {
      setProcessing(false)
    }
  }, [wallet.address, amountSats, lockPeriodBlocks, fetchMembership, navigate])

  const handleUnstake = useCallback(async () => {
    if (!wallet.address) {
      setMembershipError('Connect your wallet first')
      return
    }

    setProcessing(true)
    setMembershipError(null)
    try {
      await unstakeMembership(wallet.address)
      await fetchMembership()
    } catch (error: any) {
      setMembershipError(error.message || String(error))
    } finally {
      setProcessing(false)
    }
  }, [wallet.address, fetchMembership])

  const pageBackgroundStyle = {
    backgroundImage: `linear-gradient(135deg, rgba(8,8,8,0.58), rgba(5,5,5,0.68)), radial-gradient(circle at 20% 30%, rgba(201,168,76,0.1), transparent 50%), radial-gradient(circle at 80% 70%, rgba(185,134,11,0.07), transparent 40%), url(${backgroundImage})`,
    backgroundSize: 'cover, 80% 80%, 70% 70%, cover',
    backgroundPosition: 'center, 20% 30%, 80% 70%, center',
    backgroundAttachment: 'fixed, fixed, fixed, fixed',
    backgroundRepeat: 'no-repeat',
  }


  if (phase === 'ceremony') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6" style={pageBackgroundStyle}>
        <div className="text-center max-w-sm">
          {/* Pulse ring */}
          <div className="relative w-32 h-32 mx-auto mb-10">
            <div
              className="absolute inset-0 rounded-full border-2 border-[#C9A84C] animate-ping opacity-30"
              style={{ animationDuration: '1.5s' }}
            />
            <div
              className="absolute inset-4 rounded-full border border-[#C9A84C]/60 animate-ping opacity-20"
              style={{ animationDuration: '1.5s', animationDelay: '0.3s' }}
            />
            <div className="absolute inset-0 rounded-full bg-gradient-to-br from-[#C9A84C]/20 to-transparent flex items-center justify-center">
              {progPct < 100 ? (
                <Lock className="w-10 h-10 text-[#C9A84C]" />
              ) : (
                <Crown className="w-10 h-10 text-[#C9A84C]" />
              )}
            </div>
          </div>

          {progPct < 100 ? (
            <>
              <p className="text-white/40 text-xs tracking-widest uppercase mb-3">Committing Bitcoin</p>
              <p className="font-serif text-2xl text-white font-light mb-6">
                Locking <span className="text-gradient-gold">{amount} BTC</span>
              </p>
              <div className="w-full bg-[#1A1A1A] rounded-full h-1 mb-2 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-75"
                  style={{
                    width: `${progPct}%`,
                    background: 'linear-gradient(90deg, #C9A84C, #FFD700)',
                  }}
                />
              </div>
              <p className="text-white/20 text-xs">{progPct}%</p>
            </>
          ) : (
            <>
              <p className="text-[#C9A84C] text-xs tracking-widest uppercase mb-3 animate-pulse">
                ◆ Membership Granted ◆
              </p>
              <p className="font-serif text-3xl text-white font-light mb-2">
                Welcome to <span className="text-gradient-gold italic">EliteClub</span>
              </p>
              <p className="text-white/30 text-sm mb-8">
                Your conviction has unlocked the vault.
              </p>
              <div
                className="inline-block px-4 py-1.5 rounded-full text-xs font-medium tracking-wider border"
                style={{
                  color: tier?.color ?? '#C9A84C',
                  borderColor: `${tier?.color ?? '#C9A84C'}50`,
                  background: `${tier?.color ?? '#C9A84C'}12`,
                }}
              >
                {tier?.name ?? 'Bronze'} Member
              </div>
            </>
          )}
        </div>
      </div>
    )
  }

  if (phase === 'confirm') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6" style={pageBackgroundStyle}>
        <div className="w-full max-w-md">
          <button
            onClick={() => setPhase('form')}
            className="flex items-center gap-2 text-white/30 hover:text-[#C9A84C] transition-colors mb-10 text-sm"
          >
            <ChevronLeft className="w-4 h-4" /> Back
          </button>

          <div className="elite-card mb-6">
            <p className="text-xs text-white/30 tracking-widest uppercase mb-6">Confirm Lock</p>
            <div className="space-y-4">
              {[
                { label: 'Amount',          val: `${amount} BTC` },
                { label: 'Lock Period',     val: LOCK_PERIODS.find(p => p.value === period)?.label || '—' },
                { label: 'Membership Tier', val: tier?.name ?? '—' },
                { label: 'Vote Weight',     val: tier?.name === 'Platinum' ? '10×' : tier?.name === 'Gold' ? '3×' : '1×' },
              ].map(({ label, val }) => (
                <div key={label} className="flex justify-between items-center py-3 border-b border-[rgba(255,255,255,0.04)]">
                  <span className="text-white/40 text-sm">{label}</span>
                  <span className="text-white text-sm font-medium">{val}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-500/5 border border-amber-500/15 mb-6">
            <Info className="w-4 h-4 text-amber-400/60 flex-shrink-0 mt-0.5" />
            <p className="text-amber-400/50 text-xs leading-relaxed">
              BTC will be locked for the selected period. Early withdrawal may be subject to conditions defined in the smart contract.
            </p>
          </div>

          <button
            onClick={() => {
              console.log('Confirm & Lock button clicked')
              handleStake()
            }}
            disabled={processing}
            className="btn-gold w-full py-4 flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Lock className="w-4 h-4" /> {processing ? 'Submitting Transaction…' : 'Confirm & Lock Bitcoin'}
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden" style={pageBackgroundStyle}>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[400px] rounded-full bg-[#C9A84C]/5 blur-[100px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-white/30 hover:text-[#C9A84C] transition-colors mb-10 text-sm"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>

        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-full bg-[rgba(201,168,76,0.1)] border border-[rgba(201,168,76,0.3)] flex items-center justify-center mx-auto mb-4">
            <Lock className="w-6 h-6 text-[#C9A84C]" />
          </div>
          <h1 className="font-serif text-3xl text-white font-light mb-2">
            Lock <span className="text-gradient-gold">Bitcoin</span>
          </h1>
          <p className="text-white/30 text-sm">Your commitment determines your membership tier.</p>
        </div>

        {/* Amount input */}
        <div className="elite-card mb-4">
          <label className="text-xs text-white/30 tracking-widest uppercase block mb-3">Amount</label>
          <div className="relative">
            <input
              type="number"
              min="0.001"
              step="0.001"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full bg-transparent text-3xl font-serif text-white placeholder:text-white/10 outline-none pr-16"
            />
            <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[#C9A84C] font-medium text-sm tracking-wide">
              BTC
            </span>
          </div>
          <div className="mt-3 pt-3 border-t border-[rgba(255,255,255,0.04)]">
            {tier ? (
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs" style={{ color: tier.color }}>◆ {tier.name} Tier</span>
                  <span className="text-white/20 text-xs">·</span>
                  <span className="text-white/30 text-xs">{tier.perks.join(' · ')}</span>
                </div>
                {!wallet.connected && (
              <p className="text-blue-400/60 text-xs mt-2">
                Demo mode: Wallet not connected, using test balance
              </p>
            )}
            {wallet.balance === undefined || wallet.balance === 0 ? (
              <p className="text-yellow-400/60 text-xs mt-2">
                Using demo balance: 0.5 BTC (for testing)
              </p>
            ) : wallet.balance < numAmount * 1e8 ? (
              <p className="text-red-400/60 text-xs mt-2">
                Insufficient balance: {(wallet.balance / 1e8).toFixed(8)} BTC available
              </p>
            ) : (
              <p className="text-green-400/60 text-xs mt-2">
                Sufficient balance: {(wallet.balance / 1e8).toFixed(8)} BTC available
              </p>
            )}
              </div>
            ) : (
              <p className="text-white/20 text-xs">Enter amount ≥ 0.001 BTC to see your tier</p>
            )}
          </div>
        </div>

        {/* Lock period */}
        <div className="elite-card mb-6">
          <label className="text-xs text-white/30 tracking-widest uppercase block mb-3 flex items-center gap-2">
            <Clock className="w-3 h-3" /> Lock Period
          </label>
          <div className="grid grid-cols-4 gap-2">
            {LOCK_PERIODS.map(({ label, value }) => (
              <button
                key={value}
                onClick={() => setPeriod(value)}
                className={`py-2.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                  period === value
                    ? 'bg-[rgba(201,168,76,0.15)] text-[#C9A84C] border border-[rgba(201,168,76,0.4)]'
                    : 'bg-white/3 text-white/30 border border-white/5 hover:border-[rgba(201,168,76,0.2)] hover:text-white/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tier display */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {TIERS.map(({ name, min, max, color }) => (
            <div
              key={name}
              className={`p-2 rounded-lg text-center border transition-all duration-200 ${
                tier?.name === name
                  ? 'opacity-100'
                  : 'opacity-25'
              }`}
              style={{
                borderColor: `${color}40`,
                background: `${color}08`,
              }}
            >
              <p className="text-[10px] font-medium mb-1" style={{ color }}>{name}</p>
              <p className="text-[9px] text-white/30">{min}+</p>
            </div>
          ))}
        </div>

        <div className="elite-card mb-6">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-white/30 tracking-widest uppercase">Membership status</p>
            <button
              onClick={fetchMembership}
              disabled={refreshing}
              className="text-white/40 hover:text-white/70 text-xs"
            >
              {refreshing ? 'Refreshing…' : 'Refresh'}
            </button>
          </div>
          {membership ? (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-white/80">
                <span>Tier</span>
                <span className="font-medium">{TIERS[membership.tier - 1]?.name ?? 'Tier ' + membership.tier}</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Your stake</span>
                <span className="font-medium">{(Number(membership.stake) / 1e8).toFixed(8)} BTC</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Total staked</span>
                <span className="font-medium">{(Number(membership.totalStaked) / 1e8).toFixed(8)} BTC</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Membership</span>
                <span className={`font-semibold ${membership.isMember ? 'text-green-400' : 'text-yellow-400'}`}>
                  {membership.isMember ? 'Active' : 'Inactive'}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-white/40">Membership info is unavailable</p>
          )}
          {membershipError && <p className="text-xs text-red-400 mt-2">{membershipError}</p>}
          <div className="mt-4 flex gap-3">
            <button
              onClick={handleStake}
              disabled={!canProceed || processing}
              className={`flex-1 btn-gold py-3 text-sm font-semibold rounded-xl transition-all ${
                (!canProceed || processing) ? 'opacity-60 cursor-not-allowed' : ''
              }`}
            >
              {processing ? 'Processing…' : 'Stake now'}
            </button>
            <button
              onClick={handleUnstake}
              disabled={!membership?.isMember || processing}
              className="flex-1 py-3 text-sm font-semibold rounded-xl border border-white/10 text-white/70 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Unstake
            </button>
          </div>
        </div>

        <button
          onClick={() => {
            console.log('Review & Lock button clicked')
            console.log('Current state:', { tier, walletConnected: wallet.connected, displayBalance, numAmount })
            setPhase('confirm')
          }}
          disabled={!canProceed}
          className={`w-full py-4 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all ${
            canProceed 
              ? 'btn-gold' 
              : 'bg-white/5 text-white/20 cursor-not-allowed'
          }`}
        >
          <ArrowRight className="w-4 h-4" /> Review & Lock
        </button>
      </div>
    </div>
  )
}
