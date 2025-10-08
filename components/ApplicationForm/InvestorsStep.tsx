'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Plus, Trash2 } from 'lucide-react'
import { Investor } from '@/types'

const investorSchema = z.object({
  investor_type: z.enum(['angel', 'vc', 'institutional', 'other']),
  investor_name: z.string().min(1, 'Investor name is required'),
  investor_address: z.string().optional(),
  investment_amount: z.number().min(1, 'Investment amount must be greater than 0'),
})

type InvestorData = z.infer<typeof investorSchema>

interface InvestorsStepProps {
  data: Partial<any>
  applicationId: string
  onNext: (data: any) => void
  onBack: () => void
}

export default function InvestorsStep({ 
  data, 
  applicationId,
  onNext, 
  onBack 
}: InvestorsStepProps) {
  const [investors, setInvestors] = useState<Partial<Investor>[]>(
    data.investors && data.investors.length > 0 ? data.investors : [{}]
  )
  
  const fundingAmount = data.funding_amount || 100000
  const hasReceivedSeisEis = data.received_seis_investment || data.received_eis_investment

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    getValues,
  } = useForm<{ investors: InvestorData[] }>({
    resolver: zodResolver(z.object({
      investors: z.array(investorSchema).min(1, 'At least one investor is required')
    })),
    defaultValues: {
      investors: investors as InvestorData[]
    }
  })

  const addInvestor = () => {
    setInvestors([...investors, {}])
  }

  const removeInvestor = (index: number) => {
    if (investors.length > 1) {
      const newInvestors = investors.filter((_, i) => i !== index)
      setInvestors(newInvestors)
    }
  }

  const onSubmit = (formData: { investors: InvestorData[] }) => {
    const investorData = formData.investors.map(investor => ({
      ...investor,
      id: crypto.randomUUID(),
      application_id: '', // Will be set when saving
      engagement_letter_url: null,
      created_at: new Date().toISOString(),
    })) as Investor[]

    onNext(investorData)
  }

  const totalInvestmentAmount = investors.reduce((sum, investor) => {
    return sum + (investor.investment_amount || 0)
  }, 0)

  const minimumRequired = Math.ceil(fundingAmount * 0.25) // 25% minimum

  if (hasReceivedSeisEis) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Proposed Investors</h2>
          <p className="text-gray-600">
            Since you've received SEIS or EIS investment before, you don't need to provide investor details.
          </p>
        </div>

        <div className="bg-green-50 border border-green-200 rounded-lg p-6 text-center">
          <h3 className="text-lg font-medium text-green-900 mb-2">No Investor Details Required</h3>
          <p className="text-green-800">
            Companies that have previously received SEIS or EIS investment are exempt from 
            providing proposed investor information.
          </p>
        </div>

        <div className="flex justify-between pt-6">
          <button type="button" onClick={onBack} className="btn-outline">
            Back
          </button>
          <button type="button" onClick={() => onNext([])} className="btn-primary">
            Continue
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Proposed Investors</h2>
        <p className="text-gray-600">
          Add details of your potential investors. You need at least one investor covering 25% of your funding amount.
        </p>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <h3 className="text-lg font-medium text-blue-900 mb-2">Investment Requirements</h3>
        <div className="text-blue-800 text-sm space-y-1">
          <p>Total funding amount: £{fundingAmount.toLocaleString()}</p>
          <p>Minimum required coverage: £{minimumRequired.toLocaleString()} (25%)</p>
          <p>Current coverage: £{totalInvestmentAmount.toLocaleString()}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {investors.map((investor, index) => (
          <div key={index} className="border border-gray-200 rounded-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">
                Investor {index + 1}
              </h3>
              {investors.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeInvestor(index)}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Investor Type *</label>
                <select
                  {...register(`investors.${index}.investor_type`)}
                  className="input-field"
                >
                  <option value="">Select investor type</option>
                  <option value="angel">Angel Investor</option>
                  <option value="vc">Venture Capital</option>
                  <option value="institutional">Institutional Investor</option>
                  <option value="other">Other</option>
                </select>
                {errors.investors?.[index]?.investor_type && (
                  <p className="text-red-600 text-sm mt-1">
                    {errors.investors[index]?.investor_type?.message}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Investor Name *</label>
                <input
                  {...register(`investors.${index}.investor_name`)}
                  className="input-field"
                  placeholder="Enter investor name"
                />
                {errors.investors?.[index]?.investor_name && (
                  <p className="text-red-600 text-sm mt-1">
                    {errors.investors[index]?.investor_name?.message}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="label">Investor Address</label>
                <textarea
                  {...register(`investors.${index}.investor_address`)}
                  rows={2}
                  className="input-field"
                  placeholder="Enter investor address (required for angel investors)"
                />
                <p className="text-sm text-gray-500 mt-1">
                  Required for angel investors. For VCs and institutions, provide a letter of engagement instead.
                </p>
              </div>

              <div>
                <label className="label">Investment Amount (£) *</label>
                <input
                  type="number"
                  {...register(`investors.${index}.investment_amount`, { 
                    setValueAs: (value) => parseFloat(value) || 0 
                  })}
                  className="input-field"
                  placeholder="e.g., 50000"
                  min="1"
                  step="1"
                />
                {errors.investors?.[index]?.investment_amount && (
                  <p className="text-red-600 text-sm mt-1">
                    {errors.investors[index]?.investment_amount?.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addInvestor}
          className="btn-outline flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add Another Investor
        </button>

        {totalInvestmentAmount < minimumRequired && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <p className="text-yellow-800 text-sm">
              <strong>Warning:</strong> Your current investor coverage (£{totalInvestmentAmount.toLocaleString()}) 
              is below the minimum required (£{minimumRequired.toLocaleString()}). 
              Please add more investors or increase investment amounts.
            </p>
          </div>
        )}

        <div className="flex justify-between pt-6">
          <button type="button" onClick={onBack} className="btn-outline">
            Back
          </button>
          <button 
            type="submit" 
            className="btn-primary"
            disabled={totalInvestmentAmount < minimumRequired}
          >
            Continue
          </button>
        </div>
      </form>
    </div>
  )
}
