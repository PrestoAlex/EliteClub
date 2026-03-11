import { Address, AddressMap, ExtendedAddressMap, SchnorrSignature } from '@btc-vision/transaction';
import { CallResult, OPNetEvent, IOP_NETContract } from 'opnet';

// ------------------------------------------------------------------
// Event Definitions
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Call Results
// ------------------------------------------------------------------

/**
 * @description Represents the result of the stake function call.
 */
export type Stake = CallResult<
    {
        success: boolean;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the unstake function call.
 */
export type Unstake = CallResult<
    {
        success: boolean;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getTier function call.
 */
export type GetTier = CallResult<
    {
        tier: number;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getVotingWeight function call.
 */
export type GetVotingWeight = CallResult<
    {
        weight: number;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getStake function call.
 */
export type GetStake = CallResult<
    {
        amount: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getTotalStaked function call.
 */
export type GetTotalStaked = CallResult<
    {
        total: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the isMember function call.
 */
export type IsMember = CallResult<
    {
        isMember: boolean;
    },
    OPNetEvent<never>[]
>;

// ------------------------------------------------------------------
// IMembershipContract
// ------------------------------------------------------------------
export interface IMembershipContract extends IOP_NETContract {
    stake(amount: bigint, period: bigint): Promise<Stake>;
    unstake(): Promise<Unstake>;
    getTier(address: Address): Promise<GetTier>;
    getVotingWeight(address: Address): Promise<GetVotingWeight>;
    getStake(address: Address): Promise<GetStake>;
    getTotalStaked(): Promise<GetTotalStaked>;
    isMember(address: Address): Promise<IsMember>;
}
