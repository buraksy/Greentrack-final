'use client'

import { Moon, Sun, Sparkles } from 'lucide-react'

interface HeaderProps {
  currentView: 'dashboard' | 'crm' | 'reports' | 'profile' | 'ai-action' | 'comparison' | 'whatif' | 'pricing' | 'satisfaction'
  isDark: boolean
  onThemeToggle: () => void
  onAIToggle: () => void
}

export default function Header({ currentView, isDark, onThemeToggle, onAIToggle }: HeaderProps) {
  const titles: Record<string, string> = {
    dashboard: 'Yönetim Paneli',
    crm: 'Kurumsal Veri Merkezi',
    reports: 'Raporlar & Analiz',
    'ai-action': 'AI Action Motoru',
    comparison: 'Karşılaştırma & Trend',
    whatif: 'What-If Simülatörü',
    pricing: 'Otonom Fiyatlama',
    satisfaction: 'Memnuniyet & Algı',
    profile: 'Profil & Ayarlar',
  }

  return (
    <header className="h-16 glass z-10 flex items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80">
      <div>
        <h2 className="text-xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 dark:from-white dark:to-slate-300 bg-clip-text text-transparent">
          {titles[currentView]}
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 hidden md:block flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse-slow"></span>
          Son güncelleme: {new Date().toLocaleTimeString('tr-TR')}
        </p>
      </div>

      <div className="flex items-center gap-3">
        {/* Theme Toggle */}
        <button
          onClick={onThemeToggle}
          className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 flex items-center justify-center text-slate-600 dark:text-yellow-400 transition-all hover:scale-110 hover:shadow-lg hover:shadow-slate-500/20"
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* AI Button */}
        <button
          onClick={onAIToggle}
          className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:via-purple-500 hover:to-pink-500 text-white px-4 py-2 rounded-full shadow-lg shadow-indigo-500/30 flex items-center gap-2 transition-all transform hover:scale-105 hover:shadow-xl hover:shadow-indigo-500/40 glow"
        >
          <Sparkles className="w-4 h-4 animate-pulse" />
          <span className="hidden md:inline font-semibold">Gemini Assistant</span>
        </button>
      </div>
    </header>
  )
}

