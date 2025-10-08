'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const tradeInformationSchema = z.object({
  funds_usage: z.enum(['trade', 'rd'], { required_error: 'Please select funds usage' }),
  trade_started: z.enum(['true', 'false'], { required_error: 'Please select if trade has started' }),
  trade_start_date: z.string().optional(),
  trade_details: z.string().min(1, 'Trade details are required'),
  funding_amount: z.number().min(1, 'Funding amount must be greater than 0'),
  funds_use_description: z.string().min(1, 'Please describe how funds will be used'),
})

type TradeInformationData = z.infer<typeof tradeInformationSchema>

interface TradeInformationStepProps {
  data: Partial<any>
  onNext: (data: any) => void
  onBack: () => void
}

export default function TradeInformationStep({ data, onNext, onBack }: TradeInformationStepProps) {
  const handleFormSubmit = (formData: TradeInformationData) => {
    // Convert string back to boolean for database
    const processedData = {
      ...formData,
      trade_started: formData.trade_started === 'true'
    }
    onNext(processedData as any)
  }
  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<TradeInformationData>({
    resolver: zodResolver(tradeInformationSchema),
    defaultValues: {
      funds_usage: data.funds_usage,
      trade_started: data.trade_started !== undefined ? String(data.trade_started) as 'true' | 'false' : undefined,
      trade_start_date: data.trade_start_date || '',
      trade_details: data.trade_details || '',
      funding_amount: data.funding_amount || undefined,
      funds_use_description: data.funds_use_description || '',
    },
  })

  const fundsUsage = watch('funds_usage')
  const tradeStarted = watch('trade_started') === 'true'

  const fundingOptions = [
    'Product development',
    'Marketing and sales',
    'Staff recruitment',
    'Equipment and technology',
    'Working capital',
    'Research and development',
    'Market expansion',
    'Other'
  ]

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Trade Information</h2>
        <p className="text-gray-600">
          Tell us about your trading activities and how you plan to use the funds.
        </p>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <div>
          <label className="label">How will the funds be used? *</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="trade"
                {...register('funds_usage')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">
                Trade - Begin or continue trading activities
              </label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="rd"
                {...register('funds_usage')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">
                R&D - Research and development that will lead to future trade
              </label>
            </div>
          </div>
          {errors.funds_usage && (
            <p className="text-red-600 text-sm mt-1">{errors.funds_usage.message}</p>
          )}
        </div>

        <div>
          <label className="label">Has your {fundsUsage === 'rd' ? 'R&D activity' : 'trade'} started? *</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="true"
                {...register('trade_started')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="false"
                {...register('trade_started')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">No</label>
            </div>
          </div>
          {errors.trade_started && (
            <p className="text-red-600 text-sm mt-1">{errors.trade_started.message}</p>
          )}
        </div>

        {tradeStarted && (
          <div>
            <label className="label">When did you start {fundsUsage === 'rd' ? 'R&D' : 'trading'}?</label>
            <input
              type="date"
              {...register('trade_start_date')}
              className="input-field"
            />
            <p className="text-sm text-gray-500 mt-1">
              For SEIS eligibility, trade must have started no more than 2 years before application.
            </p>
          </div>
        )}

        <div>
          <label className="label">
            Describe your {fundsUsage === 'rd' ? 'R&D activities' : 'trading activities'} *
          </label>
          <textarea
            {...register('trade_details')}
            rows={4}
            className="input-field"
            placeholder={`Provide details about your ${fundsUsage === 'rd' ? 'research and development' : 'business operations'}`}
          />
          <p className="text-sm text-gray-500 mt-1">
            You can refer to your attached business plan for detailed information.
          </p>
          {errors.trade_details && (
            <p className="text-red-600 text-sm mt-1">{errors.trade_details.message}</p>
          )}
        </div>

        <div>
          <label className="label">Total funding amount (£) *</label>
          <input
            type="number"
            {...register('funding_amount', { setValueAs: (value) => parseFloat(value) || 0 })}
            className="input-field"
            placeholder="e.g., 150000"
            min="1"
            step="1"
          />
          <p className="text-sm text-gray-500 mt-1">
            Enter the total SEIS/EIS amount you are raising (not the full round amount).
          </p>
          {errors.funding_amount && (
            <p className="text-red-600 text-sm mt-1">{errors.funding_amount.message}</p>
          )}
        </div>

        <div>
          <label className="label">How will the funds be used? *</label>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-3">
            {fundingOptions.map((option) => (
              <div key={option} className="flex items-center">
                <input
                  type="checkbox"
                  value={option}
                  className="h-4 w-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500"
                />
                <label className="ml-2 text-sm text-gray-700">{option}</label>
              </div>
            ))}
          </div>
          <textarea
            {...register('funds_use_description')}
            rows={3}
            className="input-field"
            placeholder="Provide specific details about how the funds will be used"
          />
          {errors.funds_use_description && (
            <p className="text-red-600 text-sm mt-1">{errors.funds_use_description.message}</p>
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
