import { BaseContractProperties } from 'opnet'

export interface IMembershipContract extends BaseContractProperties {
  stake(amount: bigint, lockPeriod: bigint): Promise<any>
  unstake(): Promise<any>
  getTier(): Promise<any>
  getVotingWeight(): Promise<any>
  getStake(): Promise<any>
  getTotalStaked(): Promise<any>
  isMember(): Promise<any>
}
