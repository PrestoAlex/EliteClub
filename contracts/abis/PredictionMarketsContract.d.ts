import { Address, AddressMap, ExtendedAddressMap, SchnorrSignature } from '@btc-vision/transaction';
import { CallResult, OPNetEvent, IOP_NETContract } from 'opnet';

// ------------------------------------------------------------------
// Event Definitions
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Call Results
// ------------------------------------------------------------------

/**
 * @description Represents the result of the createPrediction function call.
 */
export type CreatePrediction = CallResult<
    {
        predictionId: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the placeBet function call.
 */
export type PlaceBet = CallResult<
    {
        positionId: string;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the resolvePrediction function call.
 */
export type ResolvePrediction = CallResult<
    {
        success: unknown;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the claimWinnings function call.
 */
export type ClaimWinnings = CallResult<
    {
        winnings: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getPredictionCount function call.
 */
export type GetPredictionCount = CallResult<
    {
        count: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getPrediction function call.
 */
export type GetPrediction = CallResult<
    {
        prediction: string;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getUserPosition function call.
 */
export type GetUserPosition = CallResult<
    {
        position: string;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getAllPredictions function call.
 */
export type GetAllPredictions = CallResult<
    {
        predictions: string;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the name function call.
 */
export type Name = CallResult<
    {
        name: string;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the symbol function call.
 */
export type Symbol = CallResult<
    {
        symbol: string;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the decimals function call.
 */
export type Decimals = CallResult<
    {
        decimals: number;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the logo function call.
 */
export type Logo = CallResult<
    {
        logo: string;
    },
    OPNetEvent<never>[]
>;

// ------------------------------------------------------------------
// IPredictionMarketsContract
// ------------------------------------------------------------------
export interface IPredictionMarketsContract extends IOP_NETContract {
    createPrediction(
        title: string,
        description: string,
        deadline: bigint,
        resolutionSource: string,
    ): Promise<CreatePrediction>;
    placeBet(predictionId: bigint, outcome: number, amount: bigint): Promise<PlaceBet>;
    resolvePrediction(predictionId: bigint, outcome: number, proof: string): Promise<ResolvePrediction>;
    claimWinnings(predictionId: bigint, outcome: number): Promise<ClaimWinnings>;
    getPredictionCount(): Promise<GetPredictionCount>;
    getPrediction(): Promise<GetPrediction>;
    getUserPosition(): Promise<GetUserPosition>;
    getAllPredictions(): Promise<GetAllPredictions>;
    name(): Promise<Name>;
    symbol(): Promise<Symbol>;
    decimals(): Promise<Decimals>;
    logo(): Promise<Logo>;
}
