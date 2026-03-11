import { ABIDataTypes, BitcoinAbiTypes, OP_NET_ABI } from 'opnet';

export const PredictionMarketsContractEvents = [];

export const PredictionMarketsContractAbi = [
    {
        name: 'createPrediction',
        inputs: [
            { name: 'title', type: ABIDataTypes.STRING },
            { name: 'description', type: ABIDataTypes.STRING },
            { name: 'deadline', type: ABIDataTypes.UINT64 },
            { name: 'resolutionSource', type: ABIDataTypes.STRING },
        ],
        outputs: [{ name: 'predictionId', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'placeBet',
        inputs: [
            { name: 'predictionId', type: ABIDataTypes.UINT256 },
            { name: 'outcome', type: ABIDataTypes.UINT8 },
            { name: 'amount', type: ABIDataTypes.UINT256 },
        ],
        outputs: [{ name: 'positionId', type: ABIDataTypes.STRING }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'resolvePrediction',
        inputs: [
            { name: 'predictionId', type: ABIDataTypes.UINT256 },
            { name: 'outcome', type: ABIDataTypes.UINT8 },
            { name: 'proof', type: ABIDataTypes.STRING },
        ],
        outputs: [{ name: 'success', type: ABIDataTypes.BOOLEAN }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'claimWinnings',
        inputs: [
            { name: 'predictionId', type: ABIDataTypes.UINT256 },
            { name: 'outcome', type: ABIDataTypes.UINT8 },
        ],
        outputs: [{ name: 'winnings', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getPredictionCount',
        constant: true,
        inputs: [],
        outputs: [{ name: 'count', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getPrediction',
        constant: true,
        inputs: [],
        outputs: [{ name: 'prediction', type: ABIDataTypes.STRING }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getUserPosition',
        constant: true,
        inputs: [],
        outputs: [{ name: 'position', type: ABIDataTypes.STRING }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getAllPredictions',
        constant: true,
        inputs: [],
        outputs: [{ name: 'predictions', type: ABIDataTypes.STRING }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'name',
        constant: true,
        inputs: [],
        outputs: [{ name: 'name', type: ABIDataTypes.STRING }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'symbol',
        constant: true,
        inputs: [],
        outputs: [{ name: 'symbol', type: ABIDataTypes.STRING }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'decimals',
        constant: true,
        inputs: [],
        outputs: [{ name: 'decimals', type: ABIDataTypes.UINT8 }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'logo',
        constant: true,
        inputs: [],
        outputs: [{ name: 'logo', type: ABIDataTypes.STRING }],
        type: BitcoinAbiTypes.Function,
    },
    ...PredictionMarketsContractEvents,
    ...OP_NET_ABI,
];

export default PredictionMarketsContractAbi;
