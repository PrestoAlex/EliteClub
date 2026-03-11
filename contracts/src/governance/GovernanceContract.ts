import { u256 } from '@btc-vision/as-bignum/assembly';
import {
  Blockchain,
  BytesWriter,
  Calldata,
  OP_NET,
  Revert,
  StoredU256,
  U256_BYTE_LENGTH,
  SafeMath,
  EMPTY_POINTER,
} from '@btc-vision/btc-runtime/runtime';

export class GovernanceContract extends OP_NET {
  private proposalCountPointer: u16 = Blockchain.nextPointer;
  private totalVotesPointer: u16 = Blockchain.nextPointer;

  private proposalCount!: StoredU256;
  private totalVotes!: StoredU256;

  constructor() {
    super();
    this.proposalCount = new StoredU256(this.proposalCountPointer, EMPTY_POINTER);
    this.totalVotes = new StoredU256(this.totalVotesPointer, EMPTY_POINTER);
  }

  public override onDeployment(_calldata: Calldata): void {
    super.onDeployment(_calldata);
    this.proposalCount.set(u256.Zero);
    this.totalVotes.set(u256.Zero);
  }

  @method()
  @returns({ name: 'proposalId', type: ABIDataTypes.UINT256 })
  public testMethod(calldata: Calldata): BytesWriter {
    const newCount = SafeMath.add(this.proposalCount.value, u256.One);
    this.proposalCount.set(newCount);

    const response = new BytesWriter(U256_BYTE_LENGTH);
    response.writeU256(newCount);
    return response;
  }

  @method(
    { name: 'proposalId', type: ABIDataTypes.UINT256 },
    { name: 'voteOption', type: ABIDataTypes.UINT8 },
  )
  @returns({ name: 'success', type: ABIDataTypes.BOOL })
  public vote(calldata: Calldata): BytesWriter {
    calldata.readU256();
    calldata.readU8();

    const newTotal = SafeMath.add(this.totalVotes.value, u256.One);
    this.totalVotes.set(newTotal);

    const response = new BytesWriter(1);
    response.writeBoolean(true);
    return response;
  }

  @view()
  @method()
  @returns({ name: 'count', type: ABIDataTypes.UINT256 })
  public getProposalCount(_calldata: Calldata): BytesWriter {
    const response = new BytesWriter(U256_BYTE_LENGTH);
    response.writeU256(this.proposalCount.value);
    return response;
  }

  @view()
  @method()
  @returns({ name: 'total', type: ABIDataTypes.UINT256 })
  public getTotalVotes(_calldata: Calldata): BytesWriter {
    const response = new BytesWriter(U256_BYTE_LENGTH);
    response.writeU256(this.totalVotes.value);
    return response;
  }

  @view()
  @method(
    { name: 'proposalId', type: ABIDataTypes.UINT256 }
  )
  @returns({ name: 'creator', type: ABIDataTypes.ADDRESS }, { name: 'createdAt', type: ABIDataTypes.UINT256 }, { name: 'endTime', type: ABIDataTypes.UINT256 }, { name: 'state', type: ABIDataTypes.UINT8 }, { name: 'votesFor', type: ABIDataTypes.UINT256 }, { name: 'votesAgainst', type: ABIDataTypes.UINT256 }, { name: 'votesAbstain', type: ABIDataTypes.UINT256 })
  public getProposal(_calldata: Calldata): BytesWriter {
    const proposalId = _calldata.readU256();
    
    // For now, return mock data since we don't have full proposal storage
    const currentBlock = u256.fromU64(Blockchain.block.number);
    const response = new BytesWriter(32 + 32 + 32 + 1 + 32 + 32 + 32);
    
    // Creator (mock address)
    response.writeAddress(Blockchain.tx.sender);
    // Created at (current block)
    response.writeU256(currentBlock);
    // End time (current block + 1000)
    response.writeU256(SafeMath.add(currentBlock, u256.fromU64(1000)));
    // State (active)
    response.writeU8(0);
    // Votes (mock data)
    response.writeU256(u256.Zero);
    response.writeU256(u256.Zero);
    response.writeU256(u256.Zero);
    
    return response;
  }

  @method(
    { name: 'proposalId', type: ABIDataTypes.UINT256 }
  )
  @returns({ name: 'success', type: ABIDataTypes.BOOL })
  public executeProposal(_calldata: Calldata): BytesWriter {
    const proposalId = _calldata.readU256();
    
    // For now, just return true - in real implementation would check proposal state
    const response = new BytesWriter(1);
    response.writeBoolean(true);
    return response;
  }
}
