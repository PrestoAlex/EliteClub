import { useState, useEffect } from 'react'
import { Vote, Clock, ChevronUp, ChevronDown, Crown, Plus } from 'lucide-react'
import { useOPNetWallet } from '../../hooks/useOPNetWallet'
import {
  createProposal,
  voteOnProposal,
  executeProposal,
  getAllProposals,
  Proposal,
} from '../../services/governance'
import { readMembership } from '../../services/membership'

const PROPOSALS = [
  {
    id: 1,
    title: 'Allocate 5% of treasury to OP_NET liquidity bootstrapping',
    desc: 'Proposal to seed initial liquidity on the OP_NET DEX to drive adoption of Bitcoin-native DeFi.',
    yes: 1847,
    no: 342,
    abstain: 89,
    deadline: '3 days',
    status: 'active',
    myVote: null as string | null,
  },
  {
    id: 2,
    title: 'Increase minimum lock to 0.05 BTC for Bronze tier',
    desc: 'Raise the entry threshold to further filter for committed members and strengthen signal quality.',
    yes: 2104,
    no: 891,
    abstain: 203,
    deadline: '7 days',
    status: 'active',
    myVote: null as string | null,
  },
  {
    id: 3,
    title: 'Launch quarterly NFT drop for long-term lockers (>6 months)',
    desc: 'Create a quarterly NFT reward system for members who have maintained locks over 6 months.',
    yes: 2891,
    no: 201,
    abstain: 54,
    deadline: '12 days',
    status: 'active',
    myVote: null as string | null,
  },
  {
    id: 4,
    title: 'Partner with Bitcoin Magazine for exclusive member content',
    desc: 'Establish a content partnership to give EliteClub members early access to research and analysis.',
    yes: 3102,
    no: 178,
    abstain: 94,
    deadline: 'Ended',
    status: 'passed',
    myVote: 'yes',
  },
]

export default function DAOVoting() {
  const { wallet } = useOPNetWallet()
  const [proposals, setProposals] = useState<Proposal[]>([])
  const [membership, setMembership] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [creatingProposal, setCreatingProposal] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newProposalTitle, setNewProposalTitle] = useState('')
  const [newProposalDesc, setNewProposalDesc] = useState('')
  const [newProposalDuration, setNewProposalDuration] = useState(90) // 90 blocks default

  // Load proposals and membership data
  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setLoading(true)
    try {
      const [proposalsData, membershipData] = await Promise.all([
        getAllProposals(),
        readMembership(wallet.address || undefined).catch(() => null)
      ])
      setProposals(proposalsData)
      setMembership(membershipData)
    } catch (error) {
      console.error('Failed to load governance data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async (proposalId: string, voteOption: number) => {
    if (!wallet.address) return

    try {
      await voteOnProposal(wallet.address, BigInt(proposalId), voteOption)
      await loadData() // Reload to show updated vote counts
    } catch (error: any) {
      console.error('Failed to vote:', error)
      alert(`Failed to cast vote: ${error.message}`)
    }
  }

  const handleCreateProposal = async () => {
    if (!wallet.address || !newProposalTitle.trim() || !newProposalDesc.trim()) return

    setCreatingProposal(true)
    try {
      await createProposal(wallet.address, newProposalTitle.trim(), newProposalDesc.trim(), newProposalDuration)
      setShowCreateForm(false)
      setNewProposalTitle('')
      setNewProposalDesc('')
      await loadData() // Reload to show new proposal
    } catch (error: any) {
      console.error('Failed to create proposal:', error)
      alert(`Failed to create proposal: ${error.message}`)
    } finally {
      setCreatingProposal(false)
    }
  }

  const handleExecuteProposal = async (proposalId: string) => {
    if (!wallet.address) return

    try {
      await executeProposal(wallet.address, BigInt(proposalId))
      await loadData() // Reload to show updated status
    } catch (error: any) {
      console.error('Failed to execute proposal:', error)
      alert(`Failed to execute proposal: ${error.message}`)
    }
  }

  const getVoteWeightText = () => {
    if (!membership) return 'Vote weight: N/A'
    const weight = membership.votingWeight || 1
    return `Vote weight: ${weight}× · ${['Bronze', 'Silver', 'Gold', 'Platinum'][membership.tier - 1] || 'Bronze'} Tier`
  }

  const getTimeRemaining = (endTime: number) => {
    const currentBlock = Math.floor(Date.now() / 1000 / 600) // Rough block estimation
    const remaining = endTime - currentBlock
    if (remaining <= 0) return 'Ended'
    const days = Math.floor(remaining / 144) // ~144 blocks per day
    if (days > 0) return `${days} days`
    const hours = Math.floor(remaining / 6) // ~6 blocks per hour
    if (hours > 0) return `${hours} hours`
    return `${remaining * 10} min` // ~10 minutes per block
  }

  const getProposalStatus = (state: number, endTime: number) => {
    const currentBlock = Math.floor(Date.now() / 1000 / 600)
    if (state === 0 && currentBlock > endTime) return 'ended'
    if (state === 1) return 'passed'
    if (state === 2) return 'rejected'
    if (state === 3) return 'executed'
    return 'active'
  }

  if (loading) {
    return (
      <div className="flex flex-col h-full items-center justify-center">
        <div className="text-white/40 text-sm">Loading proposals...</div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-6 py-4 border-b border-[rgba(201,168,76,0.1)] flex items-center justify-between">
        <div>
          <h2 className="text-white font-medium text-sm flex items-center gap-2">
            <Vote className="w-3.5 h-3.5 text-[#C9A84C]" />
            DAO Voting
          </h2>
          <p className="text-white/30 text-xs mt-0.5">{getVoteWeightText()}</p>
        </div>
        <button
          onClick={() => setShowCreateForm(true)}
          className="btn-gold py-1.5 px-4 text-xs flex items-center gap-1"
        >
          <Plus className="w-3 h-3" />
          New Proposal
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
        {proposals.map((p) => {
          const total = Number(p.votesFor + p.votesAgainst + p.votesAbstain)
          const yesPct = total > 0 ? Math.round((Number(p.votesFor) / total) * 100) : 0
          const noPct = total > 0 ? Math.round((Number(p.votesAgainst) / total) * 100) : 0
          const status = getProposalStatus(p.state, p.endTime)
          const passed = status === 'passed' || status === 'executed'
          const ended = status === 'ended' || status === 'passed' || status === 'rejected' || status === 'executed'
          const canExecute = status === 'ended' && wallet.address === p.creator

          return (
            <div key={p.id} className="elite-card relative overflow-hidden">
              {passed && (
                <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#C9A84C] to-transparent" />
              )}

              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {passed ? (
                      <span className="text-[10px] text-[#C9A84C] border border-[rgba(201,168,76,0.3)] rounded-full px-2 py-0.5 tracking-wider capitalize">
                        ◆ {status}
                      </span>
                    ) : ended ? (
                      <span className="text-[10px] text-red-400/70 border border-red-400/20 rounded-full px-2 py-0.5 tracking-wider">
                        Ended
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[10px] text-green-400/70 border border-green-400/20 rounded-full px-2 py-0.5">
                        <span className="relative flex h-1.5 w-1.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-green-500" />
                        </span>
                        Active
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-[10px] text-white/25">
                      <Clock className="w-2.5 h-2.5" /> {getTimeRemaining(p.endTime)}
                    </span>
                  </div>
                  <h3 className="text-white text-sm font-medium leading-snug">{p.title || `Proposal #${p.id}`}</h3>
                  <p className="text-white/35 text-xs mt-1.5 leading-relaxed">{p.description || 'No description available'}</p>
                  <p className="text-white/20 text-[10px] mt-1">Creator: {p.creator?.slice(0, 8)}...{p.creator?.slice(-6)}</p>
                </div>
              </div>

              {/* Progress bars */}
              {total > 0 && (
                <div className="space-y-2 mb-4">
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-green-400/70">For</span>
                      <span className="text-white/30">{yesPct}% · {p.votesFor.toLocaleString()} votes</span>
                    </div>
                    <div className="h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-green-500/60 to-green-400/80 rounded-full transition-all duration-500"
                        style={{ width: `${yesPct}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[10px] mb-1">
                      <span className="text-red-400/70">Against</span>
                      <span className="text-white/30">{noPct}% · {p.votesAgainst.toLocaleString()} votes</span>
                    </div>
                    <div className="h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-red-500/60 to-red-400/80 rounded-full transition-all duration-500"
                        style={{ width: `${noPct}%` }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Vote buttons */}
              {!ended && membership?.isMember && (
                <div className="flex gap-2">
                  {[
                    { label: 'For', value: 1, icon: ChevronUp, color: 'green' },
                    { label: 'Against', value: 2, icon: ChevronDown, color: 'red' },
                    { label: 'Abstain', value: 3, icon: null, color: 'gray' },
                  ].map(({ label, value, icon: Icon, color }) => (
                    <button
                      key={value}
                      onClick={() => handleVote(p.id, value)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all duration-200 flex items-center justify-center gap-1 ${
                        color === 'green'
                          ? 'bg-green-500/8 text-green-400/60 border border-green-400/15 hover:bg-green-500/15 hover:text-green-400'
                          : color === 'red'
                          ? 'bg-red-500/8 text-red-400/60 border border-red-400/15 hover:bg-red-500/15 hover:text-red-400'
                          : 'bg-white/3 text-white/30 border border-white/8 hover:bg-white/8'
                      }`}
                    >
                      {Icon && <Icon className="w-3 h-3" />}
                      {label}
                    </button>
                  ))}
                </div>
              )}

              {/* Execute button for proposal creator */}
              {canExecute && (
                <button
                  onClick={() => handleExecuteProposal(p.id)}
                  className="w-full mt-3 py-2 rounded-lg text-xs font-medium bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20 hover:bg-[#C9A84C]/20 transition-all duration-200"
                >
                  Execute Proposal
                </button>
              )}

              {!membership?.isMember && (
                <p className="text-white/20 text-xs mt-2">Must be a member to vote</p>
              )}
            </div>
          )
        })}

        {proposals.length === 0 && (
          <div className="text-center py-8">
            <Vote className="w-8 h-8 text-white/20 mx-auto mb-3" />
            <p className="text-white/40 text-sm">No proposals yet</p>
            <p className="text-white/20 text-xs mt-1">Create the first proposal to start governance</p>
          </div>
        )}
      </div>

      {/* Create Proposal Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
          <div className="bg-[#0A0A0A] border border-[rgba(201,168,76,0.1)] rounded-xl p-6 w-full max-w-md">
            <h3 className="text-white font-medium text-lg mb-4">Create New Proposal</h3>

            <div className="space-y-4">
              <div>
                <label className="text-white/70 text-xs block mb-2">Title</label>
                <input
                  type="text"
                  value={newProposalTitle}
                  onChange={(e) => setNewProposalTitle(e.target.value)}
                  placeholder="Proposal title"
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-[#C9A84C]/50 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-white/70 text-xs block mb-2">Description</label>
                <textarea
                  value={newProposalDesc}
                  onChange={(e) => setNewProposalDesc(e.target.value)}
                  placeholder="Detailed proposal description"
                  rows={4}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-[#C9A84C]/50 focus:outline-none resize-none"
                />
              </div>

              <div>
                <label className="text-white/70 text-xs block mb-2">Duration (blocks)</label>
                <select
                  value={newProposalDuration}
                  onChange={(e) => setNewProposalDuration(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm focus:border-[#C9A84C]/50 focus:outline-none"
                >
                  <option value={30}>1 Month (~30 blocks)</option>
                  <option value={90}>3 Months (~90 blocks)</option>
                  <option value={180}>6 Months (~180 blocks)</option>
                  <option value={365}>1 Year (~365 blocks)</option>
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCreateForm(false)}
                className="flex-1 py-2 rounded-lg text-sm font-medium border border-white/10 text-white/70 hover:bg-white/5 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateProposal}
                disabled={creatingProposal || !newProposalTitle.trim() || !newProposalDesc.trim()}
                className="flex-1 py-2 rounded-lg text-sm font-medium btn-gold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {creatingProposal ? 'Creating...' : 'Create Proposal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
