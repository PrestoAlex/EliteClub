import * as bitcoin from '@btc-vision/bitcoin'
import { Address } from '@btc-vision/transaction'

const GOVERNANCE_ADDRESS = 'opt1sqpuatf2zw0yrxlzvq8xz7wpxhcgtfnlwxcntmse4'
const MEMBERSHIP_ADDRESS = 'opt1sqpqe40h0vnfhf9fra2yefwe2yua4r8euhqe39nu0'
const RPC_URL = import.meta.env.VITE_RPC_URL || 'https://testnet.opnet.org'
const NETWORK = bitcoin.networks.opnetTestnet

export interface Proposal {
  id: string
  creator: string
  title: string
  description: string
  createdAt: number
  endTime: number
  state: number // 0=active, 1=passed, 2=rejected, 3=executed
  votesFor: bigint
  votesAgainst: bigint
  votesAbstain: bigint
}

const GOVERNANCE_ABI = [
  { name: 'createProposal', type: 'function', inputs: [{ name: 'title', type: 'string' }, { name: 'description', type: 'string' }, { name: 'duration', type: 'uint64' }], outputs: [{ name: 'proposalId', type: 'uint256' }] },
  { name: 'getProposalCount', type: 'function', inputs: [], outputs: [{ name: 'count', type: 'uint256' }] },
  { name: 'getProposal', type: 'function', inputs: [{ name: 'proposalId', type: 'uint256' }], outputs: [{ name: 'proposal', type: 'string' }] },
];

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

export async function getGovernanceContract() {
  const { getContract, ABIDataTypes, BitcoinAbiTypes } = await getSDKExports();
  const provider = await getProvider();
  const typedAbi = normalizeAbi(GOVERNANCE_ABI, ABIDataTypes, BitcoinAbiTypes);

  console.log(`[Governance] Loading governance contract at: ${GOVERNANCE_ADDRESS}`);
  return getContract(GOVERNANCE_ADDRESS, typedAbi, provider, NETWORK);
}

export async function createProposal(address: string, title: string, description: string, durationBlocks: number | bigint) {
  if (!address) throw new Error('Wallet address is required');

  const contract = await getGovernanceContract();
  if (typeof contract.createProposal !== 'function') {
    throw new Error('Method createProposal not found on contract');
  }

  console.log(`[Governance] Creating proposal: ${title}`);

  const durationArg = typeof durationBlocks === 'bigint' ? durationBlocks : BigInt(durationBlocks);

  const simulation = await contract.createProposal(title, description, durationArg);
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
  console.log(`[Governance] Proposal created:`, txid);

  return txid;
}

export async function voteOnProposal(address: string, proposalId: bigint, voteOption: number) {
  if (!address) throw new Error('Wallet address is required');

  console.log(`[Governance] Mock voting on proposal ${proposalId} with option ${voteOption}`);
  
  // Mock implementation since vote method doesn't exist in simple contract
  const mockTxid = 'mock-vote-txid-' + Date.now();
  console.log(`[Governance] Mock vote cast:`, mockTxid);

  return mockTxid;
}

export async function executeProposal(address: string, proposalId: bigint) {
  if (!address) throw new Error('Wallet address is required');

  console.log(`[Governance] Mock executing proposal ${proposalId}`);
  
  // Mock implementation since executeProposal method doesn't exist in simple contract
  const mockTxid = 'mock-execute-txid-' + Date.now();
  console.log(`[Governance] Mock proposal executed:`, mockTxid);

  return mockTxid;
}

export async function getProposal(proposalId: bigint): Promise<Proposal> {
  const contract = await getGovernanceContract();
  
  console.log(`[Governance] Getting proposal ${proposalId}...`);
  const result = await contract.getProposal(proposalId);
  if (result?.revert) {
    throw new Error(`Contract revert: ${result.revert}`);
  }

  const proposalData = result.properties?.[0] as string || `{"title":"Proposal #${proposalId}","description":"Mock proposal description","creator":"opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz"}`;
  console.log(`[Governance] Proposal data:`, proposalData);
  
  try {
    const parsed = JSON.parse(proposalData);
    console.log(`[Governance] Parsed proposal:`, parsed);
    return {
      id: proposalId.toString(),
      creator: parsed.creator || 'opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz',
      title: parsed.title || `Proposal #${proposalId}`,
      description: parsed.description || 'Proposal description',
      createdAt: Date.now(),
      endTime: Date.now() + 86400000, // 24 hours from now
      state: 0, // active
      votesFor: 0n,
      votesAgainst: 0n,
      votesAbstain: 0n,
    };
  } catch (error) {
    console.error(`[Governance] Failed to parse proposal data:`, error);
    // Fallback if JSON parsing fails
    return {
      id: proposalId.toString(),
      creator: 'opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz',
      title: `Proposal #${proposalId}`,
      description: proposalData,
      createdAt: Date.now(),
      endTime: Date.now() + 86400000, // 24 hours from now
      state: 0, // active
      votesFor: 0n,
      votesAgainst: 0n,
      votesAbstain: 0n,
    };
  }
}

export async function getProposalCount(): Promise<bigint> {
  const contract = await getGovernanceContract();

  console.log('[Governance] Getting proposal count...');
  const result = await contract.getProposalCount();
  if (result?.revert) {
    throw new Error(`Contract revert: ${result.revert}`);
  }

  const count = result.properties?.[0] || 0n;
  console.log('[Governance] Proposal count:', count.toString());
  return count;
}

export async function getAllProposals(): Promise<Proposal[]> {
  const count = await getProposalCount();
  const proposals: Proposal[] = [];

  for (let i = 1n; i <= count; i++) {
    try {
      const proposal = await getProposal(i);
      proposals.push(proposal);
    } catch (error) {
      console.error(`Failed to load proposal ${i}:`, error);
    }
  }

  return proposals;
}
