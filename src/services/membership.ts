import * as bitcoin from '@btc-vision/bitcoin'
import { Address } from '@btc-vision/transaction'

const CONTRACT_ADDRESS = 'opt1sqpqe40h0vnfhf9fra2yefwe2yua4r8euhqe39nu0'
const RPC_URL = import.meta.env.VITE_RPC_URL || 'https://testnet.opnet.org'
const NETWORK = bitcoin.networks.opnetTestnet

export interface MembershipState {
  tier: number
  votingWeight: number
  stake: bigint
  totalStaked: bigint
  isMember: boolean
}

const MEMBERSHIP_ABI = [
  { name: 'stake', type: 'function', inputs: [{ name: 'amount', type: 'uint256' }, { name: 'period', type: 'uint64' }], outputs: [{ name: 'success', type: 'bool' }] },
  { name: 'unstake', type: 'function', inputs: [], outputs: [{ name: 'success', type: 'bool' }] },
  { name: 'getTier', type: 'function', inputs: [], outputs: [{ name: 'tier', type: 'uint8' }] },
  { name: 'getVotingWeight', type: 'function', inputs: [], outputs: [{ name: 'weight', type: 'uint8' }] },
  { name: 'getStake', type: 'function', inputs: [], outputs: [{ name: 'amount', type: 'uint256' }] },
  { name: 'getTotalStaked', type: 'function', inputs: [], outputs: [{ name: 'total', type: 'uint256' }] },
  { name: 'isMember', type: 'function', inputs: [], outputs: [{ name: 'isMember', type: 'bool' }] },
]

function normalizeAbiType(type: string | unknown, ABIDataTypes: any): any {
  if (typeof type !== 'string') return type;
  const key = type.toUpperCase();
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

let sdkPromise: Promise<any> | null = null;
let providerPromise: Promise<any> | null = null;

async function getSDKExports() {
  if (!sdkPromise) {
    sdkPromise = import('opnet');
  }
  const sdk = await sdkPromise;
  return {
    getContract: sdk.getContract,
    JSONRpcProvider: sdk.JSONRpcProvider,
    ABIDataTypes: sdk.ABIDataTypes,
    BitcoinAbiTypes: sdk.BitcoinAbiTypes,
  };
}

async function getProvider() {
  if (!providerPromise) {
    providerPromise = (async () => {
      const { JSONRpcProvider } = await getSDKExports();
      return new JSONRpcProvider({
        url: RPC_URL,
        network: NETWORK,
      });
    })();
  }
  return providerPromise;
}

export async function getMembershipContract(contractAddress: string, abi: any[]): Promise<any> {
  if (!contractAddress) {
    throw new Error('Contract address not provided');
  }

  const { getContract, ABIDataTypes, BitcoinAbiTypes } = await getSDKExports();
  const provider = await getProvider();
  const typedAbi = normalizeAbi(abi, ABIDataTypes, BitcoinAbiTypes);

  console.log(`[EliteClub] Loading membership contract at: ${contractAddress}`);
  return getContract(contractAddress, typedAbi, provider, NETWORK);
}

export async function readMembership(walletAddress?: string): Promise<MembershipState> {
  console.log('[Membership] Starting readMembership...')
  const contract = await getMembershipContract(CONTRACT_ADDRESS, MEMBERSHIP_ABI)
  console.log('[Membership] Contract created, calling methods...')

  // Use the provided wallet address, or try to get it from the hook if not provided
  let address = walletAddress
  if (!address) {
    try {
      const { refreshWallet } = await import('../services/opnetWallet')
      const state = await refreshWallet()
      address = state.address || undefined
    } catch (error) {
      console.warn('[Membership] Could not get wallet address:', error)
    }
  }

  if (!address) {
    console.warn('[Membership] No wallet address available for membership query')
    return {
      tier: 0,
      votingWeight: 0,
      stake: 0n,
      totalStaked: 0n,
      isMember: false,
    }
  }

  const [tierRes, weightRes, stakeRes, totalRes, memberRes] = await Promise.all([
    contract.getTier(address),
    contract.getVotingWeight(address),
    contract.getStake(address),
    contract.getTotalStaked(),
    contract.isMember(address),
  ])

  console.log('[Membership] Method results:', {
    tierRes,
    weightRes,
    stakeRes,
    totalRes,
    memberRes,
  })

  const result = {
    tier: tierRes.properties?.tier ?? 0,
    votingWeight: weightRes.properties?.weight ?? 0,
    stake: stakeRes.properties?.amount ?? 0n,
    totalStaked: totalRes.properties?.total ?? 0n,
    isMember: memberRes.properties?.isMember ?? false,
  }

  console.log('[Membership] Final result:', result)
  return result
}

export async function stakeMembership(address: string, amountSats: bigint, periodBlocks: bigint) {
  if (!address) throw new Error('Wallet address is required');

  const contract = await getMembershipContract(CONTRACT_ADDRESS, MEMBERSHIP_ABI);
  if (typeof contract.stake !== 'function') {
    throw new Error('Method stake not found on contract');
  }

  console.log(`[EliteClub] Calling stake with args:`, [amountSats, periodBlocks]);

  const simulation = await contract.stake(amountSats, periodBlocks);
  if (simulation?.revert) {
    throw new Error(`Contract revert: ${simulation.revert}`);
  }

  const receipt = await simulation.sendTransaction({
    refundTo: address,
    feeRate: 5,
    maximumAllowedSatToSpend: 50000n,
    network: NETWORK,
  });

  const txid = receipt?.transactionId || receipt?.txid || String(receipt);
  console.log(`[EliteClub] Stake transaction completed:`, txid);

  return txid;
}

export async function unstakeMembership(address: string) {
  if (!address) throw new Error('Wallet address is required');

  const contract = await getMembershipContract(CONTRACT_ADDRESS, MEMBERSHIP_ABI);
  if (typeof contract.unstake !== 'function') {
    throw new Error('Method unstake not found on contract');
  }

  console.log(`[EliteClub] Calling unstake`);

  const simulation = await contract.unstake();
  if (simulation?.revert) {
    throw new Error(`Contract revert: ${simulation.revert}`);
  }

  const receipt = await simulation.sendTransaction({
    refundTo: address,
    feeRate: 5,
    maximumAllowedSatToSpend: 50000n,
    network: NETWORK,
  });

  const txid = receipt?.transactionId || receipt?.txid || String(receipt);
  console.log(`[EliteClub] Unstake transaction completed:`, txid);

  return txid;
}
