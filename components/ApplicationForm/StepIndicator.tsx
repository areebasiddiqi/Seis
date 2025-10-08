'use client'

import { CheckCircle } from 'lucide-react'

interface Step {
  id: number
  title: string
  description: string
}

interface StepIndicatorProps {
  steps: Step[]
  currentStep: number
  completedSteps: number[]
}

export default function StepIndicator({ steps, currentStep, completedSteps }: StepIndicatorProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <nav aria-label="Progress">
        <ol className="flex items-center">
          {steps.map((step, stepIdx) => (
            <li key={step.id} className={`${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''} relative`}>
              {completedSteps.includes(step.id) ? (
                <>
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="h-0.5 w-full bg-primary-600" />
                  </div>
                  <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-primary-600">
                    <CheckCircle className="h-5 w-5 text-white" />
                  </div>
                </>
              ) : currentStep === step.id ? (
                <>
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="h-0.5 w-full bg-gray-200" />
                  </div>
                  <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-primary-600 bg-white">
                    <span className="h-2.5 w-2.5 rounded-full bg-primary-600" />
                  </div>
                </>
              ) : (
                <>
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="h-0.5 w-full bg-gray-200" />
                  </div>
                  <div className="group relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-gray-300 bg-white">
                    <span className="h-2.5 w-2.5 rounded-full bg-transparent group-hover:bg-gray-300" />
                  </div>
                </>
              )}
              <div className="mt-2">
                <span className={`text-xs font-medium ${
                  currentStep === step.id ? 'text-primary-600' : 
                  completedSteps.includes(step.id) ? 'text-primary-600' : 'text-gray-500'
                }`}>
                  {step.title}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  )
}
