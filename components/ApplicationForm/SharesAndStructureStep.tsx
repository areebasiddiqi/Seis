'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const sharesStructureSchema = z.object({
  share_class: z.string().min(1, 'Share class is required'),
  has_term_sheet: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  uses_model_articles: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  first_commercial_sale_date: z.string().optional(),
  within_seven_years: z.enum(['true', 'false']).optional(),
  condition_type: z.enum(['A', 'B']).optional(),
  is_subsidiary: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  has_subsidiaries: z.enum(['true', 'false'], { required_error: 'Please select an option' }),
  group_structure_details: z.string().optional(),
})

type SharesStructureData = z.infer<typeof sharesStructureSchema>

interface SharesStructureStepProps {
  data: Partial<any>
  onNext: (data: any) => void
  onBack: () => void
}

export default function SharesAndStructureStep({ data, onNext, onBack }: SharesStructureStepProps) {
  // Safely check if scheme_type includes 'EIS'
  const schemeTypes = data.scheme_type || []
  const isEisApplication = Array.isArray(schemeTypes) && schemeTypes.includes('EIS')

  const handleFormSubmit = (formData: SharesStructureData) => {
    // Manual validation for EIS applications
    if (isEisApplication) {
      if (!formData.within_seven_years) {
        alert('For EIS applications, please indicate if you have made a commercial sale within the last 7 years.')
        return
      }
      if (formData.within_seven_years === 'false' && !formData.condition_type) {
        alert('Please select which condition your company meets (A or B).')
        return
      }
    }

    // Convert strings back to booleans for database
    const processedData = {
      ...formData,
      has_term_sheet: formData.has_term_sheet === 'true',
      uses_model_articles: formData.uses_model_articles === 'true',
      within_seven_years: formData.within_seven_years ? formData.within_seven_years === 'true' : undefined,
      is_subsidiary: formData.is_subsidiary === 'true',
      has_subsidiaries: formData.has_subsidiaries === 'true',
    }
    onNext(processedData)
  }

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<SharesStructureData>({
    resolver: zodResolver(sharesStructureSchema),
    defaultValues: {
      share_class: data.share_class || 'Ordinary Shares',
      has_term_sheet: data.has_term_sheet !== undefined ? String(data.has_term_sheet) as 'true' | 'false' : undefined,
      uses_model_articles: data.uses_model_articles !== undefined ? String(data.uses_model_articles) as 'true' | 'false' : 'true',
      first_commercial_sale_date: data.first_commercial_sale_date || '',
      within_seven_years: data.within_seven_years !== undefined ? String(data.within_seven_years) as 'true' | 'false' : undefined,
      condition_type: data.condition_type,
      is_subsidiary: data.is_subsidiary !== undefined ? String(data.is_subsidiary) as 'true' | 'false' : undefined,
      has_subsidiaries: data.has_subsidiaries !== undefined ? String(data.has_subsidiaries) as 'true' | 'false' : undefined,
      group_structure_details: data.group_structure_details || '',
    },
  })

  const withinSevenYears = watch('within_seven_years') === 'true'
  const isSubsidiary = watch('is_subsidiary') === 'true'
  const hasSubsidiaries = watch('has_subsidiaries') === 'true'

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Shares and Company Structure</h2>
        <p className="text-gray-600">
          Information about your share structure and company organization.
        </p>
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <div>
          <label className="label">Share Class *</label>
          <select {...register('share_class')} className="input-field">
            <option value="Ordinary Shares">Ordinary Shares</option>
            <option value="A Ordinary Shares">A Ordinary Shares</option>
            <option value="B Ordinary Shares">B Ordinary Shares</option>
            <option value="Preference Shares">Preference Shares</option>
          </select>
          <p className="text-sm text-gray-500 mt-1">
            S-EIS shares must be ordinary shares to qualify for tax relief.
          </p>
          {errors.share_class && (
            <p className="text-red-600 text-sm mt-1">{errors.share_class.message}</p>
          )}
        </div>

        <div>
          <label className="label">Do you have a term sheet or shareholders agreement?</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="true"
                {...register('has_term_sheet')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="false"
                {...register('has_term_sheet')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">No</label>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Most early-stage companies don't have these documents yet - this won't affect your approval chances.
          </p>
          {errors.has_term_sheet && (
            <p className="text-red-600 text-sm mt-1">{errors.has_term_sheet.message}</p>
          )}
        </div>

        <div>
          <label className="label">Are you using the Model Articles of Association?</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="true"
                {...register('uses_model_articles')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">Yes (Model Articles)</label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="false"
                {...register('uses_model_articles')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">No (Bespoke Articles)</label>
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Model Articles are applied by default when registering at Companies House.
          </p>
          {errors.uses_model_articles && (
            <p className="text-red-600 text-sm mt-1">{errors.uses_model_articles.message}</p>
          )}
        </div>

        {isEisApplication && (
          <>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-lg font-medium text-blue-900 mb-2">EIS Seven-Year Rule</h3>
              <p className="text-blue-800 text-sm">
                For EIS applications, companies must be within 7 years of their first commercial sale, 
                or meet specific conditions if outside this period.
              </p>
            </div>

            <div>
              <label className="label">Have you made a commercial sale?</label>
              <div className="space-y-3">
                <div className="flex items-center">
                  <input
                    type="radio"
                    value="true"
                    {...register('within_seven_years')}
                    className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                  />
                  <label className="ml-3 text-sm font-medium text-gray-700">Yes, within the last 7 years</label>
                </div>
                <div className="flex items-center">
                  <input
                    type="radio"
                    value="false"
                    {...register('within_seven_years')}
                    className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                  />
                  <label className="ml-3 text-sm font-medium text-gray-700">No, or more than 7 years ago</label>
                </div>
              </div>
              {errors.within_seven_years && (
                <p className="text-red-600 text-sm mt-1">{errors.within_seven_years.message}</p>
              )}
            </div>

            {withinSevenYears && (
              <div>
                <label className="label">Date of first commercial sale</label>
                <input
                  type="date"
                  {...register('first_commercial_sale_date')}
                  className="input-field"
                />
              </div>
            )}

            {withinSevenYears === false && (
              <div>
                <label className="label">Which condition does your company meet?</label>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <input
                      type="radio"
                      value="A"
                      {...register('condition_type')}
                      className="mt-1 h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                    />
                    <div className="ml-3">
                      <label className="text-sm font-medium text-gray-700">Condition A</label>
                      <p className="text-sm text-gray-500">Company is entering a new product or geographical market</p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <input
                      type="radio"
                      value="B"
                      {...register('condition_type')}
                      className="mt-1 h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
                    />
                    <div className="ml-3">
                      <label className="text-sm font-medium text-gray-700">Condition B</label>
                      <p className="text-sm text-gray-500">Company has growth and development objectives</p>
                    </div>
                  </div>
                </div>
                {errors.condition_type && (
                  <p className="text-red-600 text-sm mt-1">{errors.condition_type.message}</p>
                )}
              </div>
            )}
          </>
        )}

        <div>
          <label className="label">Is your company a subsidiary of another company?</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="true"
                {...register('is_subsidiary')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="false"
                {...register('is_subsidiary')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">No</label>
            </div>
          </div>
          {errors.is_subsidiary && (
            <p className="text-red-600 text-sm mt-1">{errors.is_subsidiary.message}</p>
          )}
        </div>

        <div>
          <label className="label">Does your company have subsidiaries?</label>
          <div className="space-y-3">
            <div className="flex items-center">
              <input
                type="radio"
                value="true"
                {...register('has_subsidiaries')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">Yes</label>
            </div>
            <div className="flex items-center">
              <input
                type="radio"
                value="false"
                {...register('has_subsidiaries')}
                className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500"
              />
              <label className="ml-3 text-sm font-medium text-gray-700">No</label>
            </div>
          </div>
          {errors.has_subsidiaries && (
            <p className="text-red-600 text-sm mt-1">{errors.has_subsidiaries.message}</p>
          )}
        </div>

        {(isSubsidiary || hasSubsidiaries) && (
          <div>
            <label className="label">Group Structure Details</label>
            <textarea
              {...register('group_structure_details')}
              rows={3}
              className="input-field"
              placeholder="Describe your group structure and which company carries out the trading activity"
            />
            <p className="text-sm text-gray-500 mt-1">
              You'll need to upload a group structure diagram in the documents section.
            </p>
          </div>
        )}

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
