'use client'

import { useMemo, useState } from 'react'
import { Calculator } from 'lucide-react'
import { useCurrency } from '@/components/providers/CurrencyContext'
import {
  calculateMonthlyPayment,
  convertPrice,
  formatCurrency,
  type CurrencyCode,
} from '@/lib/currency'

interface FinancingCalculatorProps {
  initialPrice?: number
  initialCurrency?: CurrencyCode
  defaultRate?: number
  defaultDownPayment?: number
  title?: string
}

export function FinancingCalculator({
  initialPrice = 35000,
  initialCurrency = 'USD',
  defaultRate = 11.5,
  defaultDownPayment = 20,
  title = 'Calculadora de Cuotas',
}: FinancingCalculatorProps) {
  const { usdToGtqRate } = useCurrency()
  const [calcCurrency, setCalcCurrency] = useState<CurrencyCode>(initialCurrency)
  const [price, setPrice] = useState<number>(initialPrice)
  const [downPct, setDownPct] = useState<number>(defaultDownPayment)
  const [annualRate, setAnnualRate] = useState<number>(defaultRate)
  const [termMonths, setTermMonths] = useState<number>(60)

  const handleCurrencySwitch = (nextCur: CurrencyCode) => {
    if (nextCur === calcCurrency) return
    const converted = Math.round(convertPrice(price, calcCurrency, nextCur, usdToGtqRate))
    setPrice(converted)
    setCalcCurrency(nextCur)
  }

  const result = useMemo(
    () =>
      calculateMonthlyPayment({
        price,
        downPaymentPercent: downPct,
        annualRatePercent: annualRate,
        termMonths,
      }),
    [price, downPct, annualRate, termMonths],
  )

  return (
    <div className="bg-obsidian text-white rounded-2xl p-6 border border-white/10 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-autospot text-obsidian">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg">{title}</h3>
            <p className="text-xs text-zinc-400">Cálculo referencial en {calcCurrency}</p>
          </div>
        </div>

        <div className="inline-flex bg-white/10 rounded-lg p-1 text-xs font-semibold">
          {(['USD', 'GTQ'] as const).map((cur) => (
            <button
              key={cur}
              type="button"
              onClick={() => handleCurrencySwitch(cur)}
              className={`px-3 py-1 rounded-md transition-colors ${
                calcCurrency === cur ? 'bg-autospot text-obsidian' : 'text-zinc-300 hover:text-white'
              }`}
            >
              {cur}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Precio del vehículo ({calcCurrency})
          </label>
          <input
            type="number"
            min={1000}
            step={500}
            value={price}
            onChange={(e) => setPrice(Math.max(0, Number(e.target.value)))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-carbon border border-white/15 text-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-autospot"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Enganche ({downPct}% = {formatCurrency(result.downPaymentAmount, calcCurrency)})
          </label>
          <input
            type="range"
            min={10}
            max={60}
            step={5}
            value={downPct}
            onChange={(e) => setDownPct(Number(e.target.value))}
            className="w-full accent-[#FFCC00] mt-2"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Tasa de interés anual (%)
          </label>
          <input
            type="number"
            min={0}
            max={35}
            step={0.25}
            value={annualRate}
            onChange={(e) => setAnnualRate(Math.max(0, Number(e.target.value)))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-carbon border border-white/15 text-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-autospot"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">Plazo</label>
          <select
            value={termMonths}
            onChange={(e) => setTermMonths(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 rounded-xl bg-carbon border border-white/15 text-white text-sm focus:outline-none focus:ring-2 focus:ring-autospot"
          >
            <option value={12}>12 meses (1 año)</option>
            <option value={24}>24 meses (2 años)</option>
            <option value={36}>36 meses (3 años)</option>
            <option value={48}>48 meses (4 años)</option>
            <option value={60}>60 meses (5 años)</option>
            <option value={72}>72 meses (6 años)</option>
            <option value={84}>84 meses (7 años)</option>
          </select>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-wider text-zinc-400">Cuota mensual estimada</div>
          <div className="text-3xl font-display font-extrabold text-autospot tabular-nums mt-0.5">
            {formatCurrency(result.monthlyPayment, calcCurrency)}
            <span className="text-sm font-normal text-zinc-400"> / mes</span>
          </div>
        </div>

        <div className="text-xs text-zinc-300 space-y-1 tabular-nums">
          <div>Monto a financiar: <strong className="text-white">{formatCurrency(result.principal, calcCurrency)}</strong></div>
          <div>Interés total est.: <strong className="text-white">{formatCurrency(result.totalInterest, calcCurrency)}</strong></div>
        </div>
      </div>
    </div>
  )
}
