import { u256 } from '@btc-vision/as-bignum/assembly';
import {
  Blockchain,
  BytesWriter,
  Calldata,
  EMPTY_POINTER,
  OP_NET,
  StoredU256,
  U256_BYTE_LENGTH,
} from '@btc-vision/btc-runtime/runtime';

declare function method(...args: any[]): any;
declare function returns(...args: any[]): any;
declare function view(...args: any[]): any;
declare const ABIDataTypes: any;

const PROPOSAL_COUNT_POINTER: u16 = Blockchain.nextPointer;

export class SimpleGovernanceContract extends OP_NET {
  private proposalCount: StoredU256;

  constructor() {
    super();
    this.proposalCount = new StoredU256(PROPOSAL_COUNT_POINTER, EMPTY_POINTER);
  }

  public override onDeployment(_calldata: Calldata): void {
    super.onDeployment(_calldata);
    this.proposalCount.set(u256.Zero);
  }

  @method(
    { name: 'title', type: ABIDataTypes.STRING },
    { name: 'description', type: ABIDataTypes.STRING },
    { name: 'duration', type: ABIDataTypes.UINT64 },
  )
  @returns({ name: 'proposalId', type: ABIDataTypes.UINT256 })
  public createProposal(calldata: Calldata): BytesWriter {
    // Read and ignore parameters
    calldata.readStringWithLength();
    calldata.readStringWithLength();
    calldata.readU64();

    const newCount = u256.add(this.proposalCount.value, u256.One);
    this.proposalCount.set(newCount);

    const response = new BytesWriter(U256_BYTE_LENGTH);
    response.writeU256(newCount);
    return response;
  }

  @view()
  @method('getProposalCount')
  @returns({ name: 'count', type: ABIDataTypes.UINT256 })
  public getProposalCount(_calldata: Calldata): BytesWriter {
    const response = new BytesWriter(U256_BYTE_LENGTH);
    response.writeU256(this.proposalCount.value);
    return response;
  }
}
