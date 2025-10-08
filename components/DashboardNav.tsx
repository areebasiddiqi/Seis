'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Shield, LogOut, User } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function DashboardNav() {
  const router = useRouter()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
  }

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/dashboard" className="flex items-center">
            <Shield className="h-8 w-8 text-primary-600" />
            <span className="ml-2 text-xl font-bold text-gray-900">Advance Assurance</span>
          </Link>
          <div className="flex items-center space-x-4">
            <Link href="/dashboard/profile" className="flex items-center text-gray-700 hover:text-gray-900">
              <User className="h-5 w-5 mr-1" />
              <span>Profile</span>
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center text-gray-700 hover:text-gray-900"
            >
              <LogOut className="h-5 w-5 mr-1" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}
