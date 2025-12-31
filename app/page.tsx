'use client'

import { useState, useEffect } from 'react'
import Dashboard from '@/components/Dashboard'
import CRM from '@/components/CRM'
import Reports from '@/components/Reports'
import Profile from '@/components/Profile'
import AIActionMotor from '@/components/AIActionMotor'
import ComparisonTrend from '@/components/ComparisonTrend'
import WhatIfSimulator from '@/components/WhatIfSimulator'
import AutonomousPricing from '@/components/AutonomousPricing'
import SatisfactionPerception from '@/components/SatisfactionPerception'
import AIPanel from '@/components/AIPanel'
import Sidebar from '@/components/Sidebar'
import Header from '@/components/Header'

type View = 'dashboard' | 'crm' | 'reports' | 'profile' | 'ai-action' | 'comparison' | 'whatif' | 'pricing' | 'satisfaction'

export default function Home() {
  const [currentView, setCurrentView] = useState<View>('dashboard')
  const [isAIOpen, setIsAIOpen] = useState(false)
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'dark') {
      setIsDark(true)
      document.documentElement.classList.add('dark')
    }
  }, [])

  const toggleTheme = () => {
    const newTheme = !isDark
    setIsDark(newTheme)
    if (newTheme) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
      <Sidebar currentView={currentView} onViewChange={setCurrentView} />
      
      <main className="flex-1 flex flex-col relative overflow-hidden">
        <Header 
          currentView={currentView}
          isDark={isDark}
          onThemeToggle={toggleTheme}
          onAIToggle={() => setIsAIOpen(!isAIOpen)}
        />
        
        <div className="flex-1 overflow-y-auto p-6 scroll-smooth">
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'crm' && <CRM />}
          {currentView === 'reports' && <Reports />}
          {currentView === 'ai-action' && <AIActionMotor />}
          {currentView === 'comparison' && <ComparisonTrend />}
          {currentView === 'whatif' && <WhatIfSimulator />}
          {currentView === 'pricing' && <AutonomousPricing />}
          {currentView === 'satisfaction' && <SatisfactionPerception />}
          {currentView === 'profile' && <Profile />}
        </div>
      </main>

      <AIPanel isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />
    </div>
  )
}

