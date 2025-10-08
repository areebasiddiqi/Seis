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
  onStepClick?: (stepId: number) => void
}

export default function StepIndicator({ steps, currentStep, completedSteps, onStepClick }: StepIndicatorProps) {
  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <nav aria-label="Progress">
        <ol className="flex items-center">
          {steps.map((step, stepIdx) => (
            <li key={step.id} className={`${stepIdx !== steps.length - 1 ? 'pr-8 sm:pr-20' : ''} relative`}>
              <button
                onClick={() => onStepClick?.(step.id)}
                className="group focus:outline-none"
                disabled={!onStepClick}
              >
                {completedSteps.includes(step.id) ? (
                  <>
                    <div className="absolute inset-0 flex items-center" aria-hidden="true">
                      <div className="h-0.5 w-full bg-primary-600" />
                    </div>
                    <div className="relative flex h-8 w-8 items-center justify-center rounded-full bg-primary-600 group-hover:bg-primary-700 transition-colors">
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
                    <div className="relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-gray-300 bg-white group-hover:border-gray-400 transition-colors">
                      <span className="h-2.5 w-2.5 rounded-full bg-transparent group-hover:bg-gray-300" />
                    </div>
                  </>
                )}
                <div className="mt-2">
                  <span className={`text-xs font-medium ${
                    currentStep === step.id ? 'text-primary-600' : 
                    completedSteps.includes(step.id) ? 'text-primary-600' : 'text-gray-500'
                  } group-hover:text-primary-600 transition-colors`}>
                    {step.title}
                  </span>
                </div>
              </button>
            </li>
          ))}
        </ol>
      </nav>
    </div>
  )
}
