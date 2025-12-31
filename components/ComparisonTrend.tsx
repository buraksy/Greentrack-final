'use client'

import { useEffect, useState } from 'react'
import { getTrends, getDashboardStats, type TrendData, type DashboardStats } from '@/lib/api'
import { Line } from 'react-chartjs-2'
import { TrendingUp, TrendingDown, ArrowUp, ArrowDown, Calendar, BarChart3 } from 'lucide-react'

interface ComparisonData {
  current: number
  previous: number
  change: number
  changePercent: number
  trend: 'up' | 'down' | 'stable'
}

export default function ComparisonTrend() {
  const [currentPeriod, setCurrentPeriod] = useState<'month' | 'year'>('month')
  const [currentTrends, setCurrentTrends] = useState<TrendData | null>(null)
  const [previousTrends, setPreviousTrends] = useState<TrendData | null>(null)
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [comparison, setComparison] = useState<{
    emissions: ComparisonData
    energy: ComparisonData
    reduction: ComparisonData
  } | null>(null)

  useEffect(() => {
    loadData()
  }, [currentPeriod])

  const loadData = async () => {
    try {
      setLoading(true)
      const [currentData, statsData] = await Promise.all([
        getTrends(currentPeriod),
        getDashboardStats()
      ])
      
      setCurrentTrends(currentData)
      setStats(statsData)
      
      // Önceki dönem verilerini simüle et (gerçek uygulamada backend'den gelecek)
      const previousData = generatePreviousPeriodData(currentData, currentPeriod)
      setPreviousTrends(previousData)
      
      // Karşılaştırma hesapla
      calculateComparison(currentData, previousData)
    } catch (error) {
      console.error('Veri yükleme hatası:', error)
    } finally {
      setLoading(false)
    }
  }

  const generatePreviousPeriodData = (current: TrendData, period: 'month' | 'year'): TrendData => {
    // Önceki dönem için %5-15 arası değişim simüle et
    const factor = period === 'month' ? 0.92 : 0.88 // Aylık %8 azalma, yıllık %12 azalma simülasyonu
    
    return {
      labels: current.labels.map((_, idx) => {
        if (period === 'month') {
          // Önceki ay
          const date = new Date()
          date.setMonth(date.getMonth() - 1)
          return date.toLocaleDateString('tr-TR', { month: 'short', year: 'numeric' })
        } else {
          // Önceki yıl
          const date = new Date()
          date.setFullYear(date.getFullYear() - 1)
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
        }
      }),
      emissions: current.emissions.map(e => e * (1 + (Math.random() * 0.1 - 0.05)) * factor),
      energy: current.energy.map(e => e * (1 + (Math.random() * 0.1 - 0.05)) * factor),
      reduction: current.reduction.map(r => r * 0.9) // Biraz daha düşük azalma
    }
  }

  const calculateComparison = (current: TrendData, previous: TrendData) => {
    const currentAvgEmissions = current.emissions.reduce((a, b) => a + b, 0) / current.emissions.length
    const previousAvgEmissions = previous.emissions.reduce((a, b) => a + b, 0) / previous.emissions.length
    const emissionsChange = currentAvgEmissions - previousAvgEmissions
    const emissionsChangePercent = ((emissionsChange / previousAvgEmissions) * 100)

    const currentAvgEnergy = current.energy.reduce((a, b) => a + b, 0) / current.energy.length
    const previousAvgEnergy = previous.energy.reduce((a, b) => a + b, 0) / previous.energy.length
    const energyChange = currentAvgEnergy - previousAvgEnergy
    const energyChangePercent = ((energyChange / previousAvgEnergy) * 100)

    const currentAvgReduction = current.reduction.reduce((a, b) => a + b, 0) / current.reduction.length
    const previousAvgReduction = previous.reduction.reduce((a, b) => a + b, 0) / previous.reduction.length
    const reductionChange = currentAvgReduction - previousAvgReduction
    const reductionChangePercent = ((reductionChange / previousAvgReduction) * 100)

    setComparison({
      emissions: {
        current: currentAvgEmissions,
        previous: previousAvgEmissions,
        change: emissionsChange,
        changePercent: Math.abs(emissionsChangePercent),
        trend: emissionsChangePercent < -2 ? 'down' : emissionsChangePercent > 2 ? 'up' : 'stable'
      },
      energy: {
        current: currentAvgEnergy,
        previous: previousAvgEnergy,
        change: energyChange,
        changePercent: Math.abs(energyChangePercent),
        trend: energyChangePercent < -2 ? 'down' : energyChangePercent > 2 ? 'up' : 'stable'
      },
      reduction: {
        current: currentAvgReduction,
        previous: previousAvgReduction,
        change: reductionChange,
        changePercent: Math.abs(reductionChangePercent),
        trend: reductionChange > 0 ? 'up' : reductionChange < 0 ? 'down' : 'stable'
      }
    })
  }

  const chartData = {
    labels: currentTrends?.labels || [],
    datasets: [
      {
        label: currentPeriod === 'month' ? 'Bu Ay' : 'Bu Yıl',
        data: currentTrends?.emissions || [],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
      },
      {
        label: currentPeriod === 'month' ? 'Geçen Ay' : 'Geçen Yıl',
        data: previousTrends?.emissions || [],
        borderColor: '#6366f1',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 2,
        borderDash: [5, 5],
      },
    ],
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
      <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 dark:from-blue-900/20 dark:to-indigo-900/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white shadow-lg glow">
              <BarChart3 className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Zaman Bazlı Karşılaştırma & Trend
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Bu dönem vs önceki dönem karşılaştırması ve trend analizi
              </p>
            </div>
          </div>
          <div className="bg-white dark:bg-slate-800 p-1 rounded-lg shadow-sm inline-flex border border-slate-200 dark:border-slate-700">
            {(['month', 'year'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setCurrentPeriod(period)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  currentPeriod === period
                    ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white shadow-md'
                    : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
                }`}
              >
                {period === 'month' ? 'Aylık' : 'Yıllık'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Comparison Cards */}
      {comparison && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Emissions Comparison */}
          <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400">Toplam Emisyon</h3>
              {comparison.emissions.trend === 'down' ? (
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-emerald-600" />
                </div>
              ) : comparison.emissions.trend === 'up' ? (
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-red-600" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-slate-600" />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                  {comparison.emissions.current.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                </span>
                <span className="text-sm text-slate-500">ton CO₂e</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                {comparison.emissions.trend === 'down' ? (
                  <>
                    <ArrowDown className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600 font-medium">
                      %{comparison.emissions.changePercent.toFixed(1)} azalma
                    </span>
                  </>
                ) : comparison.emissions.trend === 'up' ? (
                  <>
                    <ArrowUp className="w-4 h-4 text-red-600" />
                    <span className="text-red-600 font-medium">
                      %{comparison.emissions.changePercent.toFixed(1)} artış
                    </span>
                  </>
                ) : (
                  <span className="text-slate-500">Değişim yok</span>
                )}
                <span className="text-slate-400">vs önceki dönem</span>
              </div>
            </div>
          </div>

          {/* Energy Comparison */}
          <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400">Enerji Tüketimi</h3>
              {comparison.energy.trend === 'down' ? (
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-emerald-600" />
                </div>
              ) : comparison.energy.trend === 'up' ? (
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-red-600" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-slate-600" />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                  {comparison.energy.current.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                </span>
                <span className="text-sm text-slate-500">kWh</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                {comparison.energy.trend === 'down' ? (
                  <>
                    <ArrowDown className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600 font-medium">
                      %{comparison.energy.changePercent.toFixed(1)} azalma
                    </span>
                  </>
                ) : comparison.energy.trend === 'up' ? (
                  <>
                    <ArrowUp className="w-4 h-4 text-red-600" />
                    <span className="text-red-600 font-medium">
                      %{comparison.energy.changePercent.toFixed(1)} artış
                    </span>
                  </>
                ) : (
                  <span className="text-slate-500">Değişim yok</span>
                )}
                <span className="text-slate-400">vs önceki dönem</span>
              </div>
            </div>
          </div>

          {/* Reduction Comparison */}
          <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:shadow-lg transition-all">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400">Azalma Oranı</h3>
              {comparison.reduction.trend === 'up' ? (
                <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                </div>
              ) : comparison.reduction.trend === 'down' ? (
                <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 text-red-600" />
                </div>
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-slate-600" />
                </div>
              )}
            </div>
            <div className="space-y-2">
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold text-slate-800 dark:text-slate-200">
                  %{comparison.reduction.current.toFixed(1)}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                {comparison.reduction.trend === 'up' ? (
                  <>
                    <ArrowUp className="w-4 h-4 text-emerald-600" />
                    <span className="text-emerald-600 font-medium">
                      %{comparison.reduction.changePercent.toFixed(1)} iyileşme
                    </span>
                  </>
                ) : comparison.reduction.trend === 'down' ? (
                  <>
                    <ArrowDown className="w-4 h-4 text-red-600" />
                    <span className="text-red-600 font-medium">
                      %{comparison.reduction.changePercent.toFixed(1)} düşüş
                    </span>
                  </>
                ) : (
                  <span className="text-slate-500">Değişim yok</span>
                )}
                <span className="text-slate-400">vs önceki dönem</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trend Chart */}
      <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
        <h2 className="text-lg font-bold mb-4 text-slate-800 dark:text-slate-200">
          {currentPeriod === 'month' ? 'Bu Ay vs Geçen Ay' : 'Bu Yıl vs Geçen Yıl'} Trend Karşılaştırması
        </h2>
        <div className="h-96">
          <Line
            data={chartData}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: {
                  display: true,
                  position: 'top',
                },
                tooltip: {
                  callbacks: {
                    label: function(context) {
                      const value = context.parsed.y
                      if (value === null || value === undefined) return 'Veri yok'
                      return `${context.dataset.label}: ${value.toLocaleString('tr-TR')} ton CO₂e`
                    }
                  }
                }
              },
              scales: {
                y: {
                  beginAtZero: true,
                  grid: {
                    color: 'rgba(200,200,200,0.1)',
                  },
                  ticks: {
                    callback: function(value) {
                      return value.toLocaleString('tr-TR') + ' ton'
                    }
                  }
                },
                x: {
                  grid: {
                    display: false,
                  },
                },
              },
            }}
          />
        </div>
      </div>

      {/* AI Story */}
      {comparison && (
        <div className="glass p-6 rounded-2xl border border-indigo-200/50 dark:border-indigo-900/30 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-900/20 dark:to-purple-900/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg flex-shrink-0">
              <Calendar className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-indigo-800 dark:text-indigo-300 mb-2">
                Otomatik Hikâye Analizi
              </h3>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {comparison.emissions.trend === 'down' 
                  ? `✅ İyi haber! Emisyon değerlerinde %${comparison.emissions.changePercent.toFixed(1)} azalma görülüyor. Bu azalmanın ana nedeni enerji verimliliği projelerinin etkisini göstermeye başlaması ve şirketlerin sürdürülebilirlik hedeflerine daha fazla odaklanması olabilir.`
                  : comparison.emissions.trend === 'up'
                  ? `⚠️ Dikkat! Emisyon değerlerinde %${comparison.emissions.changePercent.toFixed(1)} artış görülüyor. Artışın ana nedeni muhtemelen üretim hacmindeki artış veya enerji maliyetlerindeki değişiklikler olabilir. Acil aksiyon planı gerekiyor.`
                  : `📊 Emisyon değerleri önceki dönemle benzer seviyede. Bu durum, mevcut stratejilerin korunması gerektiğini ve daha agresif hedefler belirlenebileceğini gösteriyor.`
                }
                {' '}
                {comparison.reduction.trend === 'up'
                  ? `Azalma oranındaki iyileşme (%${comparison.reduction.changePercent.toFixed(1)}) umut verici. Bu trend devam ederse hedefe ulaşmak mümkün görünüyor.`
                  : comparison.reduction.trend === 'down'
                  ? `Azalma oranındaki düşüş endişe verici. Enerji verimliliği ve sürdürülebilirlik projelerine daha fazla yatırım yapılması gerekiyor.`
                  : `Azalma oranı stabil. Daha fazla iyileştirme için yeni stratejiler değerlendirilmeli.`
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}



