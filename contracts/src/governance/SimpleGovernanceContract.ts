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

  @view()
  @method('getProposal')
  @returns({ name: 'proposal', type: ABIDataTypes.STRING })
  public getProposal(calldata: Calldata): BytesWriter {
    const proposalId = calldata.readU256();
    
    // Return mock data in better format - in real implementation, store proposal data
    const response = new BytesWriter(512);
    const mockData = `{"title":"Proposal #${proposalId.toString()}","description":"Mock proposal description","creator":"opt1ppthar8djynq4mjjqz62t48y9pgdskmt0mj5azcl5fna89rukrppsqa5ldz"}`;
    response.writeStringWithLength(mockData);
    return response;
  }

  // Add metadata methods for OP_NET compatibility
  @view()
  @method('name')
  @returns({ name: 'name', type: ABIDataTypes.STRING })
  public name(): BytesWriter {
    const response = new BytesWriter(64);
    response.writeStringWithLength("EliteClub Governance");
    return response;
  }

  @view()
  @method('symbol')
  @returns({ name: 'symbol', type: ABIDataTypes.STRING })
  public symbol(): BytesWriter {
    const response = new BytesWriter(16);
    response.writeStringWithLength("ELITE");
    return response;
  }

  @view()
  @method('decimals')
  @returns({ name: 'decimals', type: ABIDataTypes.UINT8 })
  public decimals(): BytesWriter {
    const response = new BytesWriter(1);
    response.writeU8(0);
    return response;
  }

  @view()
  @method('logo')
  @returns({ name: 'logo', type: ABIDataTypes.STRING })
  public logo(): BytesWriter {
    const response = new BytesWriter(256);
    response.writeStringWithLength("https://eliteclub.io/logo.png");
    return response;
  }
}
