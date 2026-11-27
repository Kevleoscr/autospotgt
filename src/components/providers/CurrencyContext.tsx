'use client'

import React, { createContext, useContext, useEffect, useState } from 'react'
import type { CurrencyDisplayMode } from '@/lib/currency'

interface CurrencyContextValue {
  currencyMode: CurrencyDisplayMode
  setCurrencyMode: (mode: CurrencyDisplayMode) => void
  usdToGtqRate: number
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currencyMode: 'original',
  setCurrencyMode: () => {},
  usdToGtqRate: 7.75,
})

const STORAGE_KEY = 'autospot_currency_mode'

export function CurrencyProvider({
  children,
  initialRate,
  initialMode,
}: {
  children: React.ReactNode
  initialRate: number
  initialMode: CurrencyDisplayMode
}) {
  const [currencyMode, setCurrencyModeState] = useState<CurrencyDisplayMode>(initialMode)

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved === 'original' || saved === 'USD' || saved === 'GTQ') {
        setCurrencyModeState(saved)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  const setCurrencyMode = (mode: CurrencyDisplayMode) => {
    setCurrencyModeState(mode)
    try {
      window.localStorage.setItem(STORAGE_KEY, mode)
    } catch {
      // ignore
    }
  }

  return (
    <CurrencyContext.Provider
      value={{
        currencyMode,
        setCurrencyMode,
        usdToGtqRate: initialRate > 0 ? initialRate : 7.75,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  return useContext(CurrencyContext)
}
