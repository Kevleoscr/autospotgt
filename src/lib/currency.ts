export type CurrencyCode = 'USD' | 'GTQ'
export type CurrencyDisplayMode = 'original' | 'USD' | 'GTQ'

export function formatCurrency(amount: number, currency: CurrencyCode): string {
  const rounded = Math.round(amount)
  if (currency === 'USD') {
    return `$${rounded.toLocaleString('en-US')}`
  }
  return `Q${rounded.toLocaleString('en-US')}`
}

export function convertPrice(
  amount: number,
  from: CurrencyCode,
  to: CurrencyCode,
  usdToGtqRate: number,
): number {
  const rate = usdToGtqRate > 0 ? usdToGtqRate : 7.75
  if (from === to) return amount
  if (from === 'USD' && to === 'GTQ') return amount * rate
  return amount / rate
}

export function getVehicleDisplayPrices(
  priceAmount: number,
  baseCurrency: CurrencyCode,
  displayMode: CurrencyDisplayMode,
  usdToGtqRate: number,
) {
  const targetCurrency: CurrencyCode =
    displayMode === 'original' ? baseCurrency : displayMode
  const otherCurrency: CurrencyCode = targetCurrency === 'USD' ? 'GTQ' : 'USD'

  const numericInMode = convertPrice(priceAmount, baseCurrency, targetCurrency, usdToGtqRate)
  const secondaryNumeric = convertPrice(priceAmount, baseCurrency, otherCurrency, usdToGtqRate)

  return {
    primary: formatCurrency(numericInMode, targetCurrency),
    secondary: `Aprox. ${formatCurrency(secondaryNumeric, otherCurrency)}`,
    numericInMode: Math.round(numericInMode),
    currencyInMode: targetCurrency,
  }
}

export interface InstallmentInput {
  price: number
  downPaymentPercent: number
  annualRatePercent: number
  termMonths: number
}

export interface InstallmentResult {
  downPaymentAmount: number
  principal: number
  monthlyPayment: number
  totalInterest: number
  totalPayable: number
}

export function calculateMonthlyPayment(input: InstallmentInput): InstallmentResult {
  const price = Math.max(0, input.price)
  const downPct = Math.min(90, Math.max(0, input.downPaymentPercent))
  const annualRate = Math.max(0, input.annualRatePercent)
  const months = Math.max(1, Math.round(input.termMonths))

  const downPaymentAmount = price * (downPct / 100)
  const principal = Math.max(0, price - downPaymentAmount)

  if (principal === 0) {
    return {
      downPaymentAmount,
      principal: 0,
      monthlyPayment: 0,
      totalInterest: 0,
      totalPayable: 0,
    }
  }

  const monthlyRate = annualRate / 100 / 12
  let monthlyPayment: number

  if (monthlyRate === 0) {
    monthlyPayment = principal / months
  } else {
    const factor = Math.pow(1 + monthlyRate, months)
    monthlyPayment = (principal * (monthlyRate * factor)) / (factor - 1)
  }

  const totalPayable = monthlyPayment * months
  const totalInterest = Math.max(0, totalPayable - principal)

  return {
    downPaymentAmount,
    principal,
    monthlyPayment,
    totalInterest,
    totalPayable,
  }
}
