import { ABIDataTypes, BitcoinAbiTypes, OP_NET_ABI } from 'opnet';

export const SimpleGovernanceContractEvents = [];

export const SimpleGovernanceContractAbi = [
    {
        name: 'createProposal',
        inputs: [
            { name: 'title', type: ABIDataTypes.STRING },
            { name: 'description', type: ABIDataTypes.STRING },
            { name: 'duration', type: ABIDataTypes.UINT64 },
        ],
        outputs: [{ name: 'proposalId', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getProposalCount',
        constant: true,
        inputs: [],
        outputs: [{ name: 'count', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getProposal',
        constant: true,
        inputs: [],
        outputs: [{ name: 'proposal', type: ABIDataTypes.STRING }],
        type: BitcoinAbiTypes.Function,
    },
    ...SimpleGovernanceContractEvents,
    ...OP_NET_ABI,
];

export default SimpleGovernanceContractAbi;
