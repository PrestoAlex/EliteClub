import { useState, useEffect } from 'react'
import { TrendingUp, Clock, Plus, Users, RefreshCw, AlertCircle } from 'lucide-react'
import { getAllPredictions, createPrediction, placeBet, type Prediction } from '../../services/prediction'
import { useOPNetWallet } from '../../hooks/useOPNetWallet'

export default function PredictionMarkets() {
  const { wallet } = useOPNetWallet()
  const [predictions, setPredictions] = useState<Prediction[]>([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newDeadline, setNewDeadline] = useState('')
  const [newSource, setNewSource] = useState('')
  const [betting, setBetting] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const loadData = async () => {
    setLoading(true)
    setError(null)
    try {
      console.log('[PredictionMarkets] Loading predictions...')
      const data = await getAllPredictions()
      console.log('[PredictionMarkets] Loaded predictions:', data)
      setPredictions(data)
    } catch (error: any) {
      console.error('[PredictionMarkets] Failed to load predictions:', error)
      setError(error.message || 'Failed to load predictions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreatePrediction = async () => {
    if (!wallet.address || !newTitle.trim() || !newDescription.trim() || !newDeadline.trim()) return

    setCreating(true)
    setError(null)
    try {
      // Calculate deadline in blocks (assuming 10 minutes per block)
      const deadlineDate = new Date(newDeadline)
      const now = new Date()
      const blocksUntilDeadline = Math.floor((deadlineDate.getTime() - now.getTime()) / (10 * 60 * 1000))
      
      if (blocksUntilDeadline <= 0) {
        setError('Deadline must be in the future')
        return
      }

      console.log('[PredictionMarkets] Creating prediction:', {
        title: newTitle.trim(),
        description: newDescription.trim(),
        deadline: blocksUntilDeadline,
        resolutionSource: newSource.trim() || 'Manual resolution'
      })

      const receipt = await createPrediction(
        newTitle.trim(),
        newDescription.trim(),
        BigInt(blocksUntilDeadline),
        newSource.trim() || 'Manual resolution',
        wallet.address
      )

      console.log('[PredictionMarkets] Prediction created:', receipt)

      // Reset form
      setShowCreateForm(false)
      setNewTitle('')
      setNewDescription('')
      setNewDeadline('')
      setNewSource('')

      // Reload data
      await loadData()
    } catch (error: any) {
      console.error('[PredictionMarkets] Failed to create prediction:', error)
      setError(error.message || 'Failed to create prediction')
    } finally {
      setCreating(false)
    }
  }

  const handlePlaceBet = async (predictionId: string, outcome: number, amount: number) => {
    if (!wallet.address) return

    setBetting(`${predictionId}-${outcome}`)
    setError(null)
    try {
      console.log('[PredictionMarkets] Placing bet:', {
        predictionId,
        outcome,
        amount: amount * 1000000 // Convert to satoshis
      })

      const receipt = await placeBet(
        BigInt(predictionId),
        outcome,
        BigInt(amount * 1000000) // Convert BTC to satoshis
      )

      console.log('[PredictionMarkets] Bet placed:', receipt)

      // Reload data
      await loadData()
    } catch (error: any) {
      console.error('[PredictionMarkets] Failed to place bet:', error)
      setError(error.message || 'Failed to place bet')
    } finally {
      setBetting(null)
    }
  }

  const formatDeadline = (deadline: string) => {
    const date = new Date(parseInt(deadline))
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    })
  }

  const formatAmount = (amount: string) => {
    const sats = parseInt(amount)
    return (sats / 1000000).toFixed(4) // Convert from satoshis to BTC
  }

  const calculateConfidence = (yesPool: string, noPool: string) => {
    const yes = parseInt(yesPool)
    const no = parseInt(noPool)
    const total = yes + no
    if (total === 0) return 50
    return Math.round((yes / total) * 100)
  }

  const totalParticipants = (yesPool: string, noPool: string) => {
    // This is a mock calculation - in real implementation, track actual participants
    const yes = parseInt(yesPool)
    const no = parseInt(noPool)
    return Math.floor((yes + no) / 1000000) // Rough estimate
  }

  if (loading) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        <div className="px-6 py-4 border-b border-[rgba(201,168,76,0.1)]">
          <h2 className="text-white font-medium text-sm flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-[#C9A84C]" />
            Prediction Markets
          </h2>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <RefreshCw className="w-6 h-6 text-[#C9A84C] animate-spin" />
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <div className="px-6 py-4 border-b border-[rgba(201,168,76,0.1)] flex items-center justify-between">
        <div>
          <h2 className="text-white font-medium text-sm flex items-center gap-2">
            <TrendingUp className="w-3.5 h-3.5 text-[#C9A84C]" />
            Prediction Markets
          </h2>
          <p className="text-white/40 text-xs mt-0.5">BTC price & market predictions</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={loadData}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
            title="Refresh"
          >
            <RefreshCw className="w-3.5 h-3.5 text-white/60" />
          </button>
          {wallet.address && (
            <button
              onClick={() => setShowCreateForm(true)}
              className="px-3 py-1.5 rounded-lg bg-[#C9A84C] text-black text-xs font-medium hover:bg-[#D4AF37] transition-colors flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              Create
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="px-6 py-3 bg-red-500/10 border border-red-500/20 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-400" />
          <span className="text-red-400 text-xs">{error}</span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {predictions.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <TrendingUp className="w-8 h-8 text-white/20 mb-3" />
            <p className="text-white/40 text-sm mb-1">No predictions yet</p>
            <p className="text-white/20 text-xs">Create the first prediction to get started</p>
          </div>
        ) : (
          <div className="space-y-3">
            {predictions.map((p) => {
              const confidence = calculateConfidence(p.yesPool, p.noPool)
              const participants = totalParticipants(p.yesPool, p.noPool)
              const isActive = p.state === '0'
              const isResolved = p.state === '1'
              const deadline = formatDeadline(p.deadline)

              return (
                <div key={p.id} className="bg-[#0A0A0A] border border-[rgba(201,168,76,0.1)] rounded-xl p-4 hover:border-[#C9A84C]/30 transition-colors">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <h3 className="text-white text-sm font-medium leading-snug mb-1">{p.title}</h3>
                      <p className="text-white/40 text-xs leading-relaxed mb-2">{p.description}</p>
                      <div className="flex items-center gap-3 text-[10px] text-white/20">
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {participants}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {deadline}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs font-medium mb-1">
                        <span className="text-green-400">{confidence}%</span>
                        <span className="text-white/40 ml-1">Yes</span>
                      </div>
                      <div className={`text-[10px] px-2 py-1 rounded-full ${
                        isActive ? 'bg-green-400/20 text-green-400 border border-green-400/20' :
                        isResolved ? 'bg-blue-400/20 text-blue-400 border border-blue-400/20' :
                        'bg-red-400/20 text-red-400 border border-red-400/20'
                      }`}>
                        {isActive ? 'Active' : isResolved ? 'Resolved' : 'Cancelled'}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-green-400/10 border border-green-400/20 rounded-lg p-2">
                      <div className="text-[10px] text-green-400 mb-1">Yes Pool</div>
                      <div className="text-sm font-medium text-green-400">
                        {formatAmount(p.yesPool)} BTC
                      </div>
                    </div>
                    <div className="bg-red-400/10 border border-red-400/20 rounded-lg p-2">
                      <div className="text-[10px] text-red-400 mb-1">No Pool</div>
                      <div className="text-sm font-medium text-red-400">
                        {formatAmount(p.noPool)} BTC
                      </div>
                    </div>
                  </div>

                  {wallet.address && isActive && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handlePlaceBet(p.id, 1, 0.01)}
                        disabled={betting === `${p.id}-1`}
                        className="flex-1 px-3 py-1.5 bg-green-400/20 text-green-400 text-xs font-medium rounded-lg hover:bg-green-400/30 transition-colors disabled:opacity-50"
                      >
                        {betting === `${p.id}-1` ? 'Betting...' : 'Bet Yes 0.01 BTC'}
                      </button>
                      <button
                        onClick={() => handlePlaceBet(p.id, 2, 0.01)}
                        disabled={betting === `${p.id}-2`}
                        className="flex-1 px-3 py-1.5 bg-red-400/20 text-red-400 text-xs font-medium rounded-lg hover:bg-red-400/30 transition-colors disabled:opacity-50"
                      >
                        {betting === `${p.id}-2` ? 'Betting...' : 'Bet No 0.01 BTC'}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Create Prediction Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="bg-[#0A0A0A] border border-[rgba(201,168,76,0.2)] rounded-xl p-6 w-full max-w-md">
            <h3 className="text-white font-medium mb-4">Create New Prediction</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-white/40 text-xs block mb-1">Title</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#C9A84C]"
                  placeholder="e.g., BTC will reach $100k by end of 2025"
                />
              </div>

              <div>
                <label className="text-white/40 text-xs block mb-1">Description</label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#C9A84C] h-20 resize-none"
                  placeholder="Detailed description of the prediction criteria..."
                />
              </div>

              <div>
                <label className="text-white/40 text-xs block mb-1">Deadline</label>
                <input
                  type="datetime-local"
                  value={newDeadline}
                  onChange={(e) => setNewDeadline(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#C9A84C]"
                />
              </div>

              <div>
                <label className="text-white/40 text-xs block mb-1">Resolution Source (optional)</label>
                <input
                  type="text"
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-white text-sm focus:outline-none focus:border-[#C9A84C]"
                  placeholder="e.g., CoinGecko API, Bloomberg, etc."
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowCreateForm(false)}
                className="flex-1 px-4 py-2 bg-white/10 text-white text-sm font-medium rounded-lg hover:bg-white/20 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePrediction}
                disabled={creating || !newTitle.trim() || !newDescription.trim() || !newDeadline.trim()}
                className="flex-1 px-4 py-2 bg-[#C9A84C] text-black text-sm font-medium rounded-lg hover:bg-[#D4AF37] transition-colors disabled:opacity-50"
              >
                {creating ? 'Creating...' : 'Create Prediction'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
