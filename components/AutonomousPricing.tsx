'use client'

import { useEffect, useState } from 'react'
import { getDashboardStats, type DashboardStats } from '@/lib/api'
import { AlertTriangle, CheckCircle, XCircle, TrendingUp, DollarSign, Zap, Shield } from 'lucide-react'

interface ThresholdAlert {
  id: string
  company: string
  metric: string
  currentValue: number
  threshold: number
  severity: 'critical' | 'warning' | 'info'
  recommendedPrice: number
  estimatedImpact: string
}

interface PricingAction {
  id: string
  company: string
  currentPrice: number
  recommendedPrice: number
  reason: string
  impact: string
  status: 'pending' | 'approved' | 'rejected'
}

export default function AutonomousPricing() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [alerts, setAlerts] = useState<ThresholdAlert[]>([])
  const [actions, setActions] = useState<PricingAction[]>([])
  const [autoMode, setAutoMode] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const statsData = await getDashboardStats()
      setStats(statsData)
      generateAlerts(statsData)
      generateActions(statsData)
    } catch (error) {
      console.error('Veri yükleme hatası:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateAlerts = (currentStats: DashboardStats) => {
    const newAlerts: ThresholdAlert[] = []
    
    // Eşik aşımı kontrolü
    const emissionThreshold = currentStats.total_emissions / currentStats.total_companies * 1.5 // Ortalamanın 1.5 katı
    const reductionThreshold = 10 // %10 altı
    
    currentStats.top_companies.slice(0, 10).forEach((company, idx) => {
      if (company.total_emissions > emissionThreshold) {
        newAlerts.push({
          id: `alert-${idx}`,
          company: company.name,
          metric: 'Emisyon',
          currentValue: company.total_emissions,
          threshold: emissionThreshold,
          severity: company.total_emissions > emissionThreshold * 1.2 ? 'critical' : 'warning',
          recommendedPrice: Math.min(100, 50 + (company.total_emissions / emissionThreshold - 1) * 30),
          estimatedImpact: `%${((company.total_emissions / emissionThreshold - 1) * 15).toFixed(1)} azalma bekleniyor`
        })
      }
    })
    
    if (currentStats.average_reduction < reductionThreshold) {
      newAlerts.push({
        id: 'alert-reduction',
        company: 'Sistem Geneli',
        metric: 'Azalma Oranı',
        currentValue: currentStats.average_reduction,
        threshold: reductionThreshold,
        severity: 'critical',
        recommendedPrice: 70,
        estimatedImpact: '%5-8 iyileştirme bekleniyor'
      })
    }
    
    setAlerts(newAlerts)
  }

  const generateActions = (currentStats: DashboardStats) => {
    const newActions: PricingAction[] = []
    
    alerts.forEach((alert, idx) => {
      if (alert.severity === 'critical' || alert.severity === 'warning') {
        newActions.push({
          id: `action-${idx}`,
          company: alert.company,
          currentPrice: 50,
          recommendedPrice: alert.recommendedPrice,
          reason: alert.metric === 'Emisyon' 
            ? `${alert.company} şirketi emisyon eşiğini aştı`
            : 'Sistem genelinde azalma oranı hedefin altında',
          impact: alert.estimatedImpact,
          status: 'pending'
        })
      }
    })
    
    setActions(newActions)
  }

  const approveAction = (actionId: string) => {
    setActions(actions.map(a => 
      a.id === actionId ? { ...a, status: 'approved' } : a
    ))
  }

  const rejectAction = (actionId: string) => {
    setActions(actions.map(a => 
      a.id === actionId ? { ...a, status: 'rejected' } : a
    ))
  }

  const severityColors = {
    critical: 'from-red-500 to-orange-500',
    warning: 'from-amber-500 to-yellow-500',
    info: 'from-blue-500 to-cyan-500'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500 mx-auto mb-4"></div>
          <p className="text-slate-500">Veriler yükleniyor...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-br from-orange-50/50 to-red-50/50 dark:from-orange-900/20 dark:to-red-900/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center text-white shadow-lg glow">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                Otonom Karbon / ESG Fiyatlama
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Eşik aşımı algılama ve otomatik fiyat önerileri sistemi
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600 dark:text-slate-400">Otonom Mod:</span>
            <button
              onClick={() => setAutoMode(!autoMode)}
              className={`relative w-14 h-7 rounded-full transition-all ${
                autoMode ? 'bg-gradient-to-r from-emerald-500 to-teal-500' : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <div className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full transition-transform ${
                autoMode ? 'translate-x-7' : ''
              }`}></div>
            </button>
          </div>
        </div>
      </div>

      {/* Threshold Alerts */}
      <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600" />
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
              Eşik Aşımı Uyarıları
            </h2>
          </div>
          <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-full text-sm font-medium">
            {alerts.length} Aktif Uyarı
          </span>
        </div>
        
        {alerts.length > 0 ? (
          <div className="space-y-4">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border-2 bg-gradient-to-r ${severityColors[alert.severity]} bg-opacity-10 border-opacity-50`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-slate-800 dark:text-slate-200">{alert.company}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        alert.severity === 'critical' ? 'bg-red-500 text-white' :
                        alert.severity === 'warning' ? 'bg-amber-500 text-white' :
                        'bg-blue-500 text-white'
                      }`}>
                        {alert.severity === 'critical' ? 'Kritik' :
                         alert.severity === 'warning' ? 'Uyarı' :
                         'Bilgi'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                      <span className="font-medium">{alert.metric}</span> eşiği aşıldı
                    </p>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-slate-500">Mevcut Değer:</span>
                        <span className="ml-2 font-bold text-slate-800 dark:text-slate-200">
                          {alert.currentValue.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                          {alert.metric === 'Azalma Oranı' ? '%' : ' ton'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500">Eşik:</span>
                        <span className="ml-2 font-bold text-slate-800 dark:text-slate-200">
                          {alert.threshold.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                          {alert.metric === 'Azalma Oranı' ? '%' : ' ton'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="ml-4 text-right">
                    <div className="text-xs text-slate-500 mb-1">Önerilen Fiyat</div>
                    <div className="text-2xl font-bold text-emerald-600">
                      {alert.recommendedPrice.toFixed(0)}%
                    </div>
                    <div className="text-xs text-slate-500 mt-1">{alert.estimatedImpact}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <p className="text-slate-500">Tüm metrikler eşiklerin altında. Sistem sağlıklı çalışıyor.</p>
          </div>
        )}
      </div>

      {/* Pricing Actions */}
      <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <DollarSign className="w-6 h-6 text-emerald-600" />
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
              Fiyat Önerileri & Aksiyonlar
            </h2>
          </div>
          <span className="px-3 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 rounded-full text-sm font-medium">
            {actions.filter(a => a.status === 'pending').length} Bekleyen
          </span>
        </div>
        
        {actions.length > 0 ? (
          <div className="space-y-4">
            {actions.map((action) => (
              <div
                key={action.id}
                className={`p-5 rounded-xl border-2 ${
                  action.status === 'approved' ? 'border-emerald-500 bg-emerald-50/50 dark:bg-emerald-900/20' :
                  action.status === 'rejected' ? 'border-red-500 bg-red-50/50 dark:bg-red-900/20' :
                  'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-bold text-slate-800 dark:text-slate-200">{action.company}</h3>
                      {action.status === 'approved' && (
                        <span className="px-2 py-1 bg-emerald-500 text-white rounded-full text-xs font-medium flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Onaylandı
                        </span>
                      )}
                      {action.status === 'rejected' && (
                        <span className="px-2 py-1 bg-red-500 text-white rounded-full text-xs font-medium flex items-center gap-1">
                          <XCircle className="w-3 h-3" />
                          Reddedildi
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{action.reason}</p>
                    <div className="flex items-center gap-6 text-sm">
                      <div>
                        <span className="text-slate-500">Mevcut:</span>
                        <span className="ml-2 font-bold text-slate-800 dark:text-slate-200">
                          %{action.currentPrice.toFixed(0)}
                        </span>
                      </div>
                      <TrendingUp className="w-4 h-4 text-emerald-600" />
                      <div>
                        <span className="text-slate-500">Önerilen:</span>
                        <span className="ml-2 font-bold text-emerald-600">
                          %{action.recommendedPrice.toFixed(0)}
                        </span>
                      </div>
                      <div className="ml-auto">
                        <span className="text-slate-500">Tahmini Etki:</span>
                        <span className="ml-2 font-medium text-emerald-600">{action.impact}</span>
                      </div>
                    </div>
                  </div>
                  {action.status === 'pending' && (
                    <div className="ml-4 flex gap-2">
                      <button
                        onClick={() => approveAction(action.id)}
                        className="px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition font-medium"
                      >
                        Onayla
                      </button>
                      <button
                        onClick={() => rejectAction(action.id)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition font-medium"
                      >
                        Reddet
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Zap className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <p className="text-slate-500">Henüz fiyat önerisi yok.</p>
          </div>
        )}
      </div>

      {/* Impact Summary */}
      {actions.filter(a => a.status === 'approved').length > 0 && (
        <div className="glass p-6 rounded-2xl border border-emerald-200/50 dark:border-emerald-900/30 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-900/20 dark:to-teal-900/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white shadow-lg flex-shrink-0">
              <Zap className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-300 mb-2">
                Toplam Etki Tahmini
              </h3>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                Onaylanan {actions.filter(a => a.status === 'approved').length} aksiyon ile sistem genelinde 
                yaklaşık %{((actions.filter(a => a.status === 'approved').length * 8)).toFixed(1)} emisyon azalması 
                bekleniyor. Bu değişikliklerin etkisi 2-3 ay içinde görülmeye başlayacak.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}



