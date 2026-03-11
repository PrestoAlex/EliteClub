const WalletState = {
  provider: null as any,
  address: null as string | null,
  balance: 0 as number,
  connected: false as boolean,
}

function getProvider() {
  if (typeof window === 'undefined') {
    return null
  }

  try {
    if (window.opnet) {
      return window.opnet
    }
  } catch (error) {
    console.warn('Error accessing opnet provider:', error)
  }

  return WalletState.provider ?? null
}

export { getProvider, callProvider }

async function callProvider(methods: string[], params: any[] = []) {
  const provider = getProvider()
  if (!provider) {
    throw new Error('OP_NET Wallet extension not detected')
  }

  if (typeof provider.request === 'function') {
    for (const method of methods) {
      try {
        return await provider.request({ method, params })
      } catch {
        // try next
      }
    }
  }

  for (const method of methods) {
    if (typeof provider[method] === 'function') {
      try {
        return await (provider as any)[method](...params)
      } catch {
        // try next
      }
    }
  }

  throw new Error('No compatible OP_NET wallet API method found')
}

export async function connectWallet() {
  const accounts = await callProvider(['request_accounts', 'requestAccounts'], [])
  if (!accounts || !accounts.length) {
    throw new Error('No wallet accounts returned')
  }

  WalletState.provider = getProvider()
  WalletState.address = accounts[0]
  WalletState.connected = true

  try {
    const bal = await callProvider(['get_balance', 'getBalance'], [])
    console.log('Balance response:', bal)
    const balanceValue = Number(bal?.total ?? bal?.confirmed ?? bal ?? 0)
    WalletState.balance = balanceValue
    console.log('Parsed balance:', balanceValue)
  } catch (error) {
    console.error('Failed to get balance:', error)
    WalletState.balance = 0
  }

  return { ...WalletState }
}

export async function disconnectWallet() {
  if (WalletState.provider && typeof WalletState.provider.disconnect === 'function') {
    try {
      await WalletState.provider.disconnect()
    } catch {
      // local cleanup still happens
    }
  }

  WalletState.provider = null
  WalletState.address = null
  WalletState.balance = 0
  WalletState.connected = false
  return { ...WalletState }
}

export async function refreshWallet() {
  const provider = getProvider()
  if (!provider) {
    if (WalletState.connected && WalletState.address) {
      return { ...WalletState }
    }

    return { ...WalletState, connected: false }
  }

  // Check if wallet is still connected and update state
  try {
    const accounts = await callProvider(['get_accounts', 'getAccounts'], [])
    if (accounts && accounts.length) {
      WalletState.provider = provider
      WalletState.address = accounts[0]
      WalletState.connected = true
      try {
        const bal = await callProvider(['get_balance', 'getBalance'], [])
        console.log('Balance response in refresh:', bal)
        const balanceValue = Number(bal?.total ?? bal?.confirmed ?? bal ?? 0)
        WalletState.balance = balanceValue
        console.log('Parsed balance in refresh:', balanceValue)
      } catch (error) {
        console.error('Failed to get balance in refresh:', error)
        WalletState.balance = 0
      }
    } else {
      WalletState.connected = false
      WalletState.address = null
      WalletState.balance = 0
    }
  } catch (error) {
    console.warn('Failed to refresh wallet state:', error)

    if (!WalletState.provider) {
      WalletState.connected = false
      WalletState.address = null
      WalletState.balance = 0
    }
  }

  return { ...WalletState }
}

// Types for global window extension
declare global {
  interface Window {
    opnet?: {
      request?(args: { method: string; params?: any[] }): Promise<any>
      requestAccounts?(): Promise<string[]>
      getAccounts?(): Promise<string[]>
      getBalance?(): Promise<{ total?: number; confirmed?: number } | number>
      disconnect?(): Promise<void>
      [key: string]: any
    }
  }
}
