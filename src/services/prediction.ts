import * as bitcoin from '@btc-vision/bitcoin'
import { Address } from '@btc-vision/transaction'

// Prediction contract address - тимчасово використовую governance для демонстрації
export const PREDICTION_ADDRESS = 'opt1sqpuatf2zw0yrxlzvq8xz7wpxhcgtfnlwxcntmse4'

const RPC_URL = import.meta.env.VITE_RPC_URL || 'https://testnet.opnet.org'
const NETWORK = bitcoin.networks.opnetTestnet

// Prediction ABI - тимчасово використовую governance для демонстрації
const PREDICTION_ABI = [
  { name: 'createProposal', type: 'function', inputs: [{ name: 'title', type: 'string' }, { name: 'description', type: 'string' }, { name: 'duration', type: 'uint64' }], outputs: [{ name: 'proposalId', type: 'uint256' }] },
];

// Types
export interface Prediction {
  id: string;
  title: string;
  description: string;
  creator: string;
  deadline: string;
  resolutionSource: string;
  yesPool: string;
  noPool: string;
  state: string; // 0=active, 1=resolved, 2=cancelled
  outcome: string; // 0=pending, 1=yes, 2=no
  createdAt: string;
}

export interface UserPosition {
  amount: string;
  outcome: string;
  predictionId: string;
}

// SDK functions
let sdkPromise: Promise<any> | null = null

async function getSDKExports() {
  if (!sdkPromise) {
    sdkPromise = import('opnet')
  }
  const sdk = await sdkPromise
  return {
    getContract: sdk.getContract,
    JSONRpcProvider: sdk.JSONRpcProvider,
    ABIDataTypes: sdk.ABIDataTypes,
    BitcoinAbiTypes: sdk.BitcoinAbiTypes,
  }
}

async function getProvider() {
  const { JSONRpcProvider } = await getSDKExports()
  return new JSONRpcProvider({ url: RPC_URL, network: NETWORK })
}

function normalizeAbiType(type: string | unknown, ABIDataTypes: any): any {
  if (typeof type !== 'string') return type;
  const key = type.toUpperCase();
  console.log(`[Prediction] Normalizing type: ${type} -> ${key}, available types:`, Object.keys(ABIDataTypes));
  if (Object.prototype.hasOwnProperty.call(ABIDataTypes, key)) {
    return ABIDataTypes[key];
  }
  throw new Error(`Unknown ABI type: ${type}`);
}

function normalizeAbi(abi: any[], ABIDataTypes: any, BitcoinAbiTypes: any): any[] {
  return abi.map((entry: any) => ({
    ...entry,
    type:
      typeof entry.type === 'string' && entry.type.toLowerCase() === 'function'
        ? BitcoinAbiTypes.Function
        : entry.type === 'view'
        ? BitcoinAbiTypes.VIEW
        : entry.type,
    inputs: (entry.inputs || []).map((input: any) => ({
      ...input,
      type: normalizeAbiType(input.type, ABIDataTypes),
    })),
    outputs: (entry.outputs || []).map((output: any) => ({
      ...output,
      type: normalizeAbiType(output.type, ABIDataTypes),
    })),
  }));
}

// Get prediction contract
export async function getPredictionContract() {
  const { getContract, ABIDataTypes, BitcoinAbiTypes } = await getSDKExports()
  const provider = await getProvider()
  const typedAbi = normalizeAbi(PREDICTION_ABI, ABIDataTypes, BitcoinAbiTypes)

  console.log(`[Prediction] Loading prediction contract at: ${PREDICTION_ADDRESS}`)
  return getContract(PREDICTION_ADDRESS, typedAbi, provider, NETWORK)
}

// Create a new prediction
export async function createPrediction(
  title: string,
  description: string,
  deadline: bigint,
  resolutionSource: string,
  userAddress?: string
) {
  const contract = await getPredictionContract()
  
  console.log('[Prediction] Creating prediction (using governance for demo):', { title, description, deadline: deadline.toString(), resolutionSource })
  
  try {
    // Використовую createProposal з governance для демонстрації
    const simulation = await contract.createProposal(title, description, deadline)
    if (simulation?.revert) {
      throw new Error(`Contract revert: ${simulation.revert}`)
    }

    const receipt = await simulation.sendTransaction({
      refundTo: userAddress || 'opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz',
      feeRate: 5,
      maximumAllowedSatToSpend: 50000n,
      network: NETWORK,
    })

    const txid = receipt?.transactionId || receipt?.txid || String(receipt)
    console.log('[Prediction] Prediction created:', txid)
    return txid
  } catch (error: any) {
    console.error('[Prediction] Failed to create prediction:', error)
    throw error
  }
}

// Place a bet on a prediction
export async function placeBet(
  predictionId: bigint,
  outcome: number, // 1=Yes, 2=No
  amount: bigint
) {
  const contract = await getPredictionContract()
  
  console.log('[Prediction] Placing bet:', { predictionId: predictionId.toString(), outcome, amount: amount.toString() })
  
  try {
    const result = await contract.placeBet(predictionId, outcome, amount)
    console.log('[Prediction] Bet result:', result)
    return result
  } catch (error: any) {
    console.error('[Prediction] Failed to place bet:', error)
    throw error
  }
}

// Resolve a prediction
export async function resolvePrediction(
  predictionId: bigint,
  outcome: number, // 1=Yes, 2=No
  proof: string
) {
  const contract = await getPredictionContract()
  
  console.log('[Prediction] Resolving prediction:', { predictionId: predictionId.toString(), outcome, proof })
  
  try {
    const result = await contract.resolvePrediction(predictionId, outcome, proof)
    console.log('[Prediction] Resolution result:', result)
    return result
  } catch (error: any) {
    console.error('[Prediction] Failed to resolve prediction:', error)
    throw error
  }
}

// Claim winnings
export async function claimWinnings(
  predictionId: bigint,
  outcome: number // 1=Yes, 2=No
) {
  const contract = await getPredictionContract()
  
  console.log('[Prediction] Claiming winnings:', { predictionId: predictionId.toString(), outcome })
  
  try {
    const result = await contract.claimWinnings(predictionId, outcome)
    console.log('[Prediction] Claim result:', result)
    return result
  } catch (error: any) {
    console.error('[Prediction] Failed to claim winnings:', error)
    throw error
  }
}

// Get prediction count
export async function getPredictionCount(): Promise<bigint> {
  const contract = await getPredictionContract()
  
  console.log('[Prediction] Getting prediction count...')
  
  try {
    const result = await contract.getPredictionCount()
    console.log('[Prediction] Prediction count:', result)
    return result
  } catch (error: any) {
    console.error('[Prediction] Failed to get prediction count:', error)
    return 0n
  }
}

// Get single prediction
export async function getPrediction(predictionId: bigint): Promise<Prediction> {
  const contract = await getPredictionContract()
  
  console.log(`[Prediction] Getting prediction ${predictionId}...`)
  
  try {
    const result = await contract.getPrediction(predictionId)
    if (result?.revert) {
      throw new Error(`Contract revert: ${result.revert}`)
    }

    const predictionData = result.properties?.[0] as string || `{"title":"Prediction #${predictionId}","description":"Mock prediction description","creator":"opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz","deadline":"${Date.now()}","resolutionSource":"Mock source","yesPool":"1000000","noPool":"500000","state":"0","outcome":"0","createdAt":"${Date.now()}"}`
    console.log(`[Prediction] Prediction data:`, predictionData)
    
    try {
      const parsed = JSON.parse(predictionData)
      console.log(`[Prediction] Parsed prediction:`, parsed)
      return {
        id: predictionId.toString(),
        title: parsed.title || `Prediction #${predictionId}`,
        description: parsed.description || 'Prediction description',
        creator: parsed.creator || 'opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz',
        deadline: parsed.deadline || (Date.now() + 86400000).toString(),
        resolutionSource: parsed.resolutionSource || 'Mock source',
        yesPool: parsed.yesPool || '1000000',
        noPool: parsed.noPool || '500000',
        state: parsed.state || '0',
        outcome: parsed.outcome || '0',
        createdAt: parsed.createdAt || Date.now().toString(),
      }
    } catch (error) {
      console.error(`[Prediction] Failed to parse prediction data:`, error)
      // Fallback if JSON parsing fails
      return {
        id: predictionId.toString(),
        title: `Prediction #${predictionId}`,
        description: predictionData,
        creator: 'opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz',
        deadline: (Date.now() + 86400000).toString(),
        resolutionSource: 'Mock source',
        yesPool: '1000000',
        noPool: '500000',
        state: '0',
        outcome: '0',
        createdAt: Date.now().toString(),
      }
    }
  } catch (error: any) {
    console.error(`[Prediction] Failed to get prediction:`, error)
    // Return fallback prediction
    return {
      id: predictionId.toString(),
      title: `Prediction #${predictionId}`,
      description: 'Failed to load prediction',
      creator: 'opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz',
      deadline: (Date.now() + 86400000).toString(),
      resolutionSource: 'Mock source',
      yesPool: '1000000',
      noPool: '500000',
      state: '0',
      outcome: '0',
      createdAt: Date.now().toString(),
    }
  }
}

// Get all predictions
export async function getAllPredictions(): Promise<Prediction[]> {
  console.log('[Prediction] Getting all predictions (mock data for now)...')
  
  // Повертаю mock дані для демонстрації
  const mockPredictions: Prediction[] = [
    {
      id: '1',
      title: 'BTC will reach $150k before end of 2025',
      description: 'Mock prediction for testing - contract deployment pending',
      creator: 'opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz',
      deadline: (Date.now() + 86400000).toString(),
      resolutionSource: 'Mock source',
      yesPool: '1000000',
      noPool: '500000',
      state: '0',
      outcome: '0',
      createdAt: Date.now().toString(),
    }
  ]
  
  console.log('[Prediction] Mock predictions:', mockPredictions)
  return mockPredictions
}

// Get user position
export async function getUserPosition(
  user: string,
  predictionId: bigint,
  outcome: number
): Promise<UserPosition | null> {
  const contract = await getPredictionContract()
  
  console.log('[Prediction] Getting user position:', { user, predictionId: predictionId.toString(), outcome })
  
  try {
    const result = await contract.getUserPosition(user, predictionId, outcome)
    if (result?.revert) {
      throw new Error(`Contract revert: ${result.revert}`)
    }

    const positionData = result.properties?.[0] as string || '0'
    console.log('[Prediction] Position data:', positionData)
    
    if (positionData === '0' || !positionData) {
      return null
    }
    
    try {
      const parsed = JSON.parse(positionData)
      return {
        amount: parsed.amount || '0',
        outcome: parsed.outcome || outcome.toString(),
        predictionId: parsed.predictionId || predictionId.toString(),
      }
    } catch (error) {
      console.error('[Prediction] Failed to parse position data:', error)
      return null
    }
  } catch (error: any) {
    console.error('[Prediction] Failed to get user position:', error)
    return null
  }
}
