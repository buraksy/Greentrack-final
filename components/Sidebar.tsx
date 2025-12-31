'use client'

import { Home, Building2, FileText, User, Brain, BarChart3, Zap, Shield, Heart } from 'lucide-react'

type View = 'dashboard' | 'crm' | 'reports' | 'profile' | 'ai-action' | 'comparison' | 'whatif' | 'pricing' | 'satisfaction'

interface SidebarProps {
  currentView: View
  onViewChange: (view: View) => void
}

export default function Sidebar({ currentView, onViewChange }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard' as View, label: 'Yönetim Paneli', icon: Home },
    { id: 'crm' as View, label: 'Kurumsal CRM', icon: Building2 },
    { id: 'reports' as View, label: 'Raporlar & Analiz', icon: FileText },
    { id: 'ai-action' as View, label: 'AI Action Motoru', icon: Brain },
    { id: 'comparison' as View, label: 'Karşılaştırma & Trend', icon: BarChart3 },
    { id: 'whatif' as View, label: 'What-If Simülatörü', icon: Zap },
    { id: 'pricing' as View, label: 'Otonom Fiyatlama', icon: Shield },
    { id: 'satisfaction' as View, label: 'Memnuniyet & Algı', icon: Heart },
    { id: 'profile' as View, label: 'Profil & Ayarlar', icon: User },
  ]

  return (
    <aside className="w-20 lg:w-64 flex-shrink-0 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 flex flex-col justify-between transition-all duration-300 z-20">
      <div>
        {/* Logo */}
        <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-slate-100 dark:border-slate-700 bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-slate-800 dark:to-slate-900">
          <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center text-white mr-0 lg:mr-3 shadow-lg shadow-emerald-500/30 hover:scale-110 transition-transform">
            <span className="text-lg">🌿</span>
          </div>
          <span className="font-bold text-lg hidden lg:block tracking-tight bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            GreenTrack <span className="text-emerald-600">PRO</span>
          </span>
        </div>

        {/* Menu */}
        <nav className="mt-6 px-2 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon
            const isActive = currentView === item.id
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`w-full flex items-center p-3 rounded-xl transition-all group relative ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-50 to-teal-50 text-emerald-600 dark:from-emerald-900/30 dark:to-teal-900/30 dark:text-emerald-400 shadow-sm'
                    : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700 hover:scale-105'
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-emerald-500 to-teal-500 rounded-r-full"></div>
                )}
                <Icon className={`w-6 h-6 ${isActive ? 'scale-110' : ''} transition-transform`} />
                <span className="ml-3 font-medium hidden lg:block">{item.label}</span>
              </button>
            )
          })}
        </nav>
      </div>

      {/* User / Settings */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-700">
        <button 
          onClick={() => onViewChange('profile')}
          className={`flex items-center gap-3 w-full p-2 rounded-lg transition ${
            currentView === 'profile'
              ? 'bg-brand-50 text-brand-600 dark:bg-brand-900/20'
              : 'hover:bg-slate-100 dark:hover:bg-slate-700'
          }`}
        >
          <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white text-xs font-bold">
            A
          </div>
          <div className="text-left hidden lg:block">
            <p className="text-xs font-bold">Sistem Yöneticisi</p>
            <p className="text-[10px] text-slate-400">Profil & Ayarlar</p>
          </div>
          <User className="ml-auto text-slate-400 hidden lg:block w-4 h-4" />
        </button>
      </div>
    </aside>
  )
}

