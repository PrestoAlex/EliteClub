import { ABIDataTypes, BitcoinAbiTypes, OP_NET_ABI } from 'opnet';

export const GovernanceContractEvents = [];

export const GovernanceContractAbi = [
    {
        name: 'testMethod',
        inputs: [],
        outputs: [{ name: 'proposalId', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'vote',
        inputs: [
            { name: 'proposalId', type: ABIDataTypes.UINT256 },
            { name: 'voteOption', type: ABIDataTypes.UINT8 },
        ],
        outputs: [{ name: 'success', type: ABIDataTypes.BOOL }],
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
        name: 'getTotalVotes',
        constant: true,
        inputs: [],
        outputs: [{ name: 'total', type: ABIDataTypes.UINT256 }],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'getProposal',
        constant: true,
        inputs: [{ name: 'proposalId', type: ABIDataTypes.UINT256 }],
        outputs: [
            { name: 'creator', type: ABIDataTypes.ADDRESS },
            { name: 'createdAt', type: ABIDataTypes.UINT256 },
            { name: 'endTime', type: ABIDataTypes.UINT256 },
            { name: 'state', type: ABIDataTypes.UINT8 },
            { name: 'votesFor', type: ABIDataTypes.UINT256 },
            { name: 'votesAgainst', type: ABIDataTypes.UINT256 },
            { name: 'votesAbstain', type: ABIDataTypes.UINT256 },
        ],
        type: BitcoinAbiTypes.Function,
    },
    {
        name: 'executeProposal',
        inputs: [{ name: 'proposalId', type: ABIDataTypes.UINT256 }],
        outputs: [{ name: 'success', type: ABIDataTypes.BOOL }],
        type: BitcoinAbiTypes.Function,
    },
    ...GovernanceContractEvents,
    ...OP_NET_ABI,
];

export default GovernanceContractAbi;
