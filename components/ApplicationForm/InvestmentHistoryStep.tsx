'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const investmentHistorySchema = z.object({
  received_past_investment: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  received_seis_investment: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  received_eis_investment: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  received_state_aid: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  past_investment_details: z.string().optional(),
})

type InvestmentHistoryData = z.infer<typeof investmentHistorySchema>

interface InvestmentHistoryStepProps {
  data: Partial<any>
  onNext: (data: any) => void
  onBack: () => void
}

export default function InvestmentHistoryStep({ data, onNext, onBack }: InvestmentHistoryStepProps) {
  const handleFormSubmit = (formData: InvestmentHistoryData) => {
    // Convert strings back to booleans for database
    const processedData = {
      ...formData,
      received_past_investment: formData.received_past_investment === 'true',
      received_seis_investment: formData.received_seis_investment === 'true',
      received_eis_investment: formData.received_eis_investment === 'true',
      received_state_aid: formData.received_state_aid === 'true',
    }
    onNext(processedData)
  }
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<InvestmentHistoryData>({
    resolver: zodResolver(investmentHistorySchema),
    defaultValues: {
      received_past_investment: data.received_past_investment !== undefined ? String(data.received_past_investment) as 'true' | 'false' : undefined,
      received_seis_investment: data.received_seis_investment !== undefined ? String(data.received_seis_investment) as 'true' | 'false' : undefined,
      received_eis_investment: data.received_eis_investment !== undefined ? String(data.received_eis_investment) as 'true' | 'false' : undefined,
      received_state_aid: data.received_state_aid !== undefined ? String(data.received_state_aid) as 'true' | 'false' : undefined,
      past_investment_details: data.past_investment_details || '',
    },
  })

  const receivedPastInvestment = watch('received_past_investment')
  const receivedSeisInvestment = watch('received_seis_investment')
  const receivedEisInvestment = watch('received_eis_investment')
  const receivedStateAid = watch('received_state_aid')

  const hasAnyInvestment = receivedPastInvestment === 'true' || receivedSeisInvestment === 'true' || receivedEisInvestment === 'true' || receivedStateAid === 'true'

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Investment History</h2>
        <p className="text-gray-600">
          Please disclose any previous investments or state aid your company has received.
        </p>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="text-lg font-medium text-blue-900 mb-2">Important Disclosure</h3>
          <p className="text-blue-800 text-sm">
            It's crucial to disclose all previous investments and state aid. Any SEIS investment already received 
            will be deducted from your overall SEIS allowance. De Minimis Aid also counts towards the maximum 
            cap of £150,000 for SEIS.
          </p>
        </div>

        <div className="space-y-6">
          <div>
            <label className="label">Has your company received any external investment in the past?</label>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="radio"
                  value="true"
                  {...register('received_past_investment')}
                  className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
              </div>
              <div className="flex items-center">
                <input
                  type="radio"
                  value="false"
                  {...register('received_past_investment')}
                  className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">No</label>
              </div>
            </div>
            {errors.received_past_investment && (
              <p className="text-red-600 text-sm mt-1">{errors.received_past_investment.message}</p>
            )}
          </div>

          <div>
            <label className="label">Has your company received SEIS investment before?</label>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="radio"
                  value="true"
                  {...register('received_seis_investment')}
                  className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
              </div>
              <div className="flex items-center">
                <input
                  type="radio"
                  value="false"
                  {...register('received_seis_investment')}
                  className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">No</label>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Previous SEIS investment will be deducted from your £150,000 allowance.
            </p>
            {errors.received_seis_investment && (
              <p className="text-red-600 text-sm mt-1">{errors.received_seis_investment.message}</p>
            )}
          </div>

          <div>
            <label className="label">Has your company received EIS investment before?</label>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="radio"
                  value="true"
                  {...register('received_eis_investment')}
                  className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
              </div>
              <div className="flex items-center">
                <input
                  type="radio"
                  value="false"
                  {...register('received_eis_investment')}
                  className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">No</label>
              </div>
            </div>
            {errors.received_eis_investment && (
              <p className="text-red-600 text-sm mt-1">{errors.received_eis_investment.message}</p>
            )}
          </div>

          <div>
            <label className="label">Has your company received any State Aid or grants?</label>
            <div className="space-y-3">
              <div className="flex items-center">
                <input
                  type="radio"
                  value="true"
                  {...register('received_state_aid')}
                  className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
              </div>
              <div className="flex items-center">
                <input
                  type="radio"
                  value="false"
                  {...register('received_state_aid')}
                  className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                />
                <label className="ml-3 text-sm font-medium text-gray-700">No</label>
              </div>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Include government grants, innovation vouchers, R&D tax credits, and De Minimis Aid.
            </p>
            {errors.received_state_aid && (
              <p className="text-red-600 text-sm mt-1">{errors.received_state_aid.message}</p>
            )}
          </div>

          {hasAnyInvestment && (
            <div>
              <label className="label">Investment and State Aid Details</label>
              <textarea
                {...register('past_investment_details')}
                rows={4}
                className="input-field"
                placeholder="Please provide details of all previous investments and state aid received, including amounts, dates, and sources"
              />
              <p className="text-sm text-gray-500 mt-1">
                Include investor names, amounts, dates, and any relevant terms. For grants, include the grant name, 
                amount, and whether it affects your S-EIS allowance.
              </p>
            </div>
          )}
        </div>

        <div className="flex justify-between pt-6">
          <button type="button" onClick={onBack} className="btn-outline">
            Back
          </button>
          <button type="submit" className="btn-primary">
            Continue
          </button>
        </div>
      </form>
    </div>
  )
}
