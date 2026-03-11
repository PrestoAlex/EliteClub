import { u256 } from '@btc-vision/as-bignum/assembly';
import {
  Blockchain,
  BytesWriter,
  Calldata,
  OP_NET,
  Revert,
  StoredU256,
  U256_BYTE_LENGTH,
  AddressMemoryMap,
  Address,
  SafeMath,
  EMPTY_POINTER,
} from '@btc-vision/btc-runtime/runtime';

const BRONZE_MIN: u256 = u256.fromU64(100_000);    // 0.001 BTC
const SILVER_MIN: u256 = u256.fromU64(1_000_000);   // 0.01 BTC
const GOLD_MIN: u256 = u256.fromU64(5_000_000);     // 0.05 BTC
const PLATINUM_MIN: u256 = u256.fromU64(20_000_000); // 0.2 BTC

@final
export class MembershipContract extends OP_NET {
  private totalStakedPointer: u16 = Blockchain.nextPointer;
  private stakesPointer: u16 = Blockchain.nextPointer;
  private startBlocksPointer: u16 = Blockchain.nextPointer;
  private lockPeriodsPointer: u16 = Blockchain.nextPointer;

  private totalStaked!: StoredU256;
  private stakes!: AddressMemoryMap;
  private startBlocks!: AddressMemoryMap;
  private lockPeriods!: AddressMemoryMap;

  public constructor() {
    super();
    this.totalStaked = new StoredU256(this.totalStakedPointer, EMPTY_POINTER);
    this.stakes = new AddressMemoryMap(this.stakesPointer);
    this.startBlocks = new AddressMemoryMap(this.startBlocksPointer);
    this.lockPeriods = new AddressMemoryMap(this.lockPeriodsPointer);
  }

  public override onDeployment(_calldata: Calldata): void {
    super.onDeployment(_calldata);
    this.totalStaked.set(u256.Zero);
  }

  private currentAddress(): Address {
    return Address.fromUint8Array(Blockchain.tx.sender);
  }

  private tierOf(amount: u256): u8 {
    if (u256.ge(amount, PLATINUM_MIN)) return 4;
    if (u256.ge(amount, GOLD_MIN)) return 3;
    if (u256.ge(amount, SILVER_MIN)) return 2;
    if (u256.ge(amount, BRONZE_MIN)) return 1;
    return 0;
  }

  private votingWeightOf(tier: u8): u8 {
    if (tier == 4) return 10;
    if (tier == 3) return 3;
    if (tier == 2) return 2;
    if (tier == 1) return 1;
    return 0;
  }

  @method(
    { name: 'amount', type: ABIDataTypes.UINT256 },
    { name: 'period', type: ABIDataTypes.UINT64 }
  )
  @returns({ name: 'success', type: ABIDataTypes.BOOL })
  public stake(calldata: Calldata): BytesWriter {
    const amount = calldata.readU256();
    const period = calldata.readU64();
    const senderAddress = this.currentAddress();

    if (u256.lt(amount, BRONZE_MIN)) {
      throw new Revert('Minimum stake is 0.001 BTC');
    }

    const existingStake = this.stakes.get(senderAddress);
    if (u256.ne(existingStake, u256.Zero)) {
      throw new Revert('Existing stake must be withdrawn first');
    }

    this.stakes.set(senderAddress, amount);
    this.startBlocks.set(senderAddress, u256.fromU64(Blockchain.block.number));
    this.lockPeriods.set(senderAddress, u256.fromU64(period));
    this.totalStaked.set(SafeMath.add(this.totalStaked.value, amount));

    const writer = new BytesWriter(1);
    writer.writeU8(1);
    return writer;
  }

  @method()
  @returns({ name: 'success', type: ABIDataTypes.BOOL })
  public unstake(_calldata: Calldata): BytesWriter {
    const senderAddress = this.currentAddress();
    const stakeAmount = this.stakes.get(senderAddress);

    if (u256.eq(stakeAmount, u256.Zero)) {
      throw new Revert('No active stake to withdraw');
    }

    const startBlock = this.startBlocks.get(senderAddress).toU64();
    const lockPeriod = this.lockPeriods.get(senderAddress).toU64();
    const unlockAt = startBlock + lockPeriod;
    if (Blockchain.block.number < unlockAt) {
      throw new Revert('Stake is still locked');
    }

    this.stakes.set(senderAddress, u256.Zero);
    this.startBlocks.set(senderAddress, u256.Zero);
    this.lockPeriods.set(senderAddress, u256.Zero);

    const remainingTotal = SafeMath.sub(this.totalStaked.value, stakeAmount);
    this.totalStaked.set(remainingTotal);

    const writer = new BytesWriter(1);
    writer.writeU8(1);
    return writer;
  }

  @view()
  @method({ name: 'address', type: ABIDataTypes.ADDRESS })
  @returns({ name: 'tier', type: ABIDataTypes.UINT8 })
  public getTier(calldata: Calldata): BytesWriter {
    const address = calldata.readAddress();
    let tier: u8 = 0;
    const stake = this.stakes.get(address);
    tier = this.tierOf(stake);

    const writer = new BytesWriter(1);
    writer.writeU8(tier);
    return writer;
  }

  @view()
  @method({ name: 'address', type: ABIDataTypes.ADDRESS })
  @returns({ name: 'weight', type: ABIDataTypes.UINT8 })
  public getVotingWeight(calldata: Calldata): BytesWriter {
    const address = calldata.readAddress();
    let weight: u8 = 0;
    const stake = this.stakes.get(address);
    weight = this.votingWeightOf(this.tierOf(stake));

    const writer = new BytesWriter(1);
    writer.writeU8(weight);
    return writer;
  }

  @view()
  @method({ name: 'address', type: ABIDataTypes.ADDRESS })
  @returns({ name: 'amount', type: ABIDataTypes.UINT256 })
  public getStake(calldata: Calldata): BytesWriter {
    const address = calldata.readAddress();
    const writer = new BytesWriter(U256_BYTE_LENGTH);
    const stake = this.stakes.get(address);
    writer.writeU256(stake);
    return writer;
  }

  @view()
  @method()
  @returns({ name: 'total', type: ABIDataTypes.UINT256 })
  public getTotalStaked(_calldata: Calldata): BytesWriter {
    const writer = new BytesWriter(U256_BYTE_LENGTH);
    writer.writeU256(this.totalStaked.value);
    return writer;
  }

  @view()
  @method({ name: 'address', type: ABIDataTypes.ADDRESS })
  @returns({ name: 'isMember', type: ABIDataTypes.BOOL })
  public isMember(calldata: Calldata): BytesWriter {
    const address = calldata.readAddress();
    const writer = new BytesWriter(1);
    const active = u256.ne(this.stakes.get(address), u256.Zero);
    writer.writeU8(active ? 1 : 0);
    return writer;
  }
}
