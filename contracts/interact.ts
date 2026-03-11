import * as bitcoin from '@btc-vision/bitcoin';
import * as dotenv from 'dotenv';
import { getContract, JSONRpcProvider, TransactionParameters } from 'opnet';
import { AddressTypes, Mnemonic, MLDSASecurityLevel } from '@btc-vision/transaction';
import type { BitcoinInterfaceAbi } from 'opnet';
import type { IMembershipContract } from './abis/MembershipContract.d.ts';
import MembershipContractABI from './abis/MembershipContract.abi.json';

dotenv.config({ path: '.env' });

const rpcUrl = process.env.RPC_URL || 'https://testnet-rpc.opnet.org';
const network = bitcoin.networks.opnetTestnet;
const provider = new JSONRpcProvider({ url: rpcUrl, network });

const membershipContractAddress = process.env.MEMBERSHIP_CONTRACT || '';
const mnemonic = process.env.MNEMONIC || '';
const action = process.argv[2] || 'read';
const amountArg = process.argv[3] || '0.01';
const periodArg = process.argv[4] || '144';

if (!membershipContractAddress) {
  throw new Error('MEMBERSHIP_CONTRACT is not set in .env');
}

if (!mnemonic) {
  throw new Error('MNEMONIC is not set in .env');
}

function btcToSats(amount: string): bigint {
  return BigInt(Math.floor(parseFloat(amount) * 1e8));
}

function formatTier(tier: number): string {
  if (tier === 4) return 'Platinum';
  if (tier === 3) return 'Gold';
  if (tier === 2) return 'Silver';
  if (tier === 1) return 'Bronze';
  return 'None';
}

async function createWallet() {
  return new Mnemonic(
    mnemonic,
    '',
    network,
    MLDSASecurityLevel.LEVEL2,
  ).deriveOPWallet(AddressTypes.P2TR, 0);
}

async function createContract() {
  const wallet = await createWallet();
  const signerAddress = await provider.getPublicKeyInfo(wallet.p2tr, false);
  const contractAddress = await provider.getPublicKeyInfo(membershipContractAddress, true);

  if (!signerAddress) {
    throw new Error(`Could not resolve signer address: ${wallet.p2tr}`);
  }

  if (!contractAddress) {
    throw new Error(`Could not resolve contract address: ${membershipContractAddress}`);
  }

  const contract = getContract<IMembershipContract>(
    contractAddress,
    MembershipContractABI.functions as unknown as BitcoinInterfaceAbi,
    provider,
    network,
    signerAddress,
  );

  return { wallet, contract };
}

async function readState() {
  const { wallet, contract } = await createContract();

  console.log('Wallet taproot:', wallet.p2tr);
  console.log('Membership contract:', membershipContractAddress);

  const [tier, weight, stake, total, isMember] = await Promise.all([
    contract.getTier(),
    contract.getVotingWeight(),
    contract.getStake(),
    contract.getTotalStaked(),
    contract.isMember(),
  ]);

  console.log('Tier:', formatTier(Number(tier.properties?.tier ?? 0)));
  console.log('Voting weight:', Number(weight.properties?.weight ?? 0));
  console.log('Your stake:', String(stake.properties?.amount ?? 0n), 'sats');
  console.log('Total staked:', String(total.properties?.total ?? 0n), 'sats');
  console.log('Is member:', Boolean(isMember.properties?.isMember ?? false));
}

async function sendStake() {
  const { wallet, contract } = await createContract();
  const amount = btcToSats(amountArg);
  const period = BigInt(periodArg);

  console.log('Staking amount:', amount.toString(), 'sats');
  console.log('Lock period:', period.toString(), 'blocks');

  const call = await contract.stake(amount, period);

  const params: TransactionParameters = {
    signer: wallet.keypair,
    mldsaSigner: wallet.mldsaKeypair,
    refundTo: wallet.p2tr,
    maximumAllowedSatToSpend: 30000n,
    feeRate: 5,
    network,
  };

  const tx = await call.sendTransaction(params);
  console.log('Stake transaction:', tx);
}

async function sendUnstake() {
  const { wallet, contract } = await createContract();
  const call = await contract.unstake();

  const params: TransactionParameters = {
    signer: wallet.keypair,
    mldsaSigner: wallet.mldsaKeypair,
    refundTo: wallet.p2tr,
    maximumAllowedSatToSpend: 30000n,
    feeRate: 5,
    network,
  };

  const tx = await call.sendTransaction(params);
  console.log('Unstake transaction:', tx);
}

async function main() {
  if (action === 'stake') {
    await sendStake();
    return;
  }

  if (action === 'unstake') {
    await sendUnstake();
    return;
  }

  await readState();
}

await main();
