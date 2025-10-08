import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  try {
    if (typeof Intl !== 'undefined' && (Intl as any).NumberFormat) {
      return new (Intl as any).NumberFormat('en-GB', {
        style: 'currency',
        currency: 'GBP',
      }).format(amount)
    }
  } catch (error) {
    // Fallback if Intl is not available
  }
  
  // Fallback formatting
  return `£${amount.toLocaleString()}`
}

export function formatDate(date: string | Date): string {
  try {
    if (typeof Intl !== 'undefined' && (Intl as any).DateFormat) {
      return new (Intl as any).DateFormat('en-GB', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date(date))
    }
  } catch (error) {
    // Fallback if Intl is not available
  }
  
  // Fallback formatting
  const dateObj = new Date(date)
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  
  return `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`
}
