import { Address, AddressMap, ExtendedAddressMap, SchnorrSignature } from '@btc-vision/transaction';
import { CallResult, OPNetEvent, IOP_NETContract } from 'opnet';

// ------------------------------------------------------------------
// Event Definitions
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Call Results
// ------------------------------------------------------------------

/**
 * @description Represents the result of the createProposal function call.
 */
export type CreateProposal = CallResult<
    {
        proposalId: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getProposalCount function call.
 */
export type GetProposalCount = CallResult<
    {
        count: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getProposal function call.
 */
export type GetProposal = CallResult<
    {
        proposal: string;
    },
    OPNetEvent<never>[]
>;

// ------------------------------------------------------------------
// ISimpleGovernanceContract
// ------------------------------------------------------------------
export interface ISimpleGovernanceContract extends IOP_NETContract {
    createProposal(title: string, description: string, duration: bigint): Promise<CreateProposal>;
    getProposalCount(): Promise<GetProposalCount>;
    getProposal(): Promise<GetProposal>;
}
