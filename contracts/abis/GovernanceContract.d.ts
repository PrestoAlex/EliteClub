import { Address, AddressMap, ExtendedAddressMap, SchnorrSignature } from '@btc-vision/transaction';
import { CallResult, OPNetEvent, IOP_NETContract } from 'opnet';

// ------------------------------------------------------------------
// Event Definitions
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Call Results
// ------------------------------------------------------------------

/**
 * @description Represents the result of the testMethod function call.
 */
export type TestMethod = CallResult<
    {
        proposalId: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the vote function call.
 */
export type Vote = CallResult<
    {
        success: boolean;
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
 * @description Represents the result of the getTotalVotes function call.
 */
export type GetTotalVotes = CallResult<
    {
        total: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getProposal function call.
 */
export type GetProposal = CallResult<
    {
        creator: Address;
        createdAt: bigint;
        endTime: bigint;
        state: number;
        votesFor: bigint;
        votesAgainst: bigint;
        votesAbstain: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the executeProposal function call.
 */
export type ExecuteProposal = CallResult<
    {
        success: boolean;
    },
    OPNetEvent<never>[]
>;

// ------------------------------------------------------------------
// IGovernanceContract
// ------------------------------------------------------------------
export interface IGovernanceContract extends IOP_NETContract {
    testMethod(): Promise<TestMethod>;
    vote(proposalId: bigint, voteOption: number): Promise<Vote>;
    getProposalCount(): Promise<GetProposalCount>;
    getTotalVotes(): Promise<GetTotalVotes>;
    getProposal(proposalId: bigint): Promise<GetProposal>;
    executeProposal(proposalId: bigint): Promise<ExecuteProposal>;
}
