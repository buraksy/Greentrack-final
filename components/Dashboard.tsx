'use client'

import { useEffect, useState } from 'react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import { Line, Doughnut, Bar } from 'react-chartjs-2'
import { getDashboardStats, getTrends, getDistribution, type DashboardStats, type TrendData, type DistributionData } from '@/lib/api'
import { 
  Recycle, 
  Cloud, 
  Building2, 
  TrendingUp,
  TrendingDown, 
  Bell, 
  GitCompare as CompareIcon, 
  Zap, 
  Target, 
  Award, 
  Activity 
} from 'lucide-react'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [trends, setTrends] = useState<TrendData | null>(null)
  const [distribution, setDistribution] = useState<DistributionData | null>(null)
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month' | 'year'>('month')
  const [notifications, setNotifications] = useState<Array<{id: number, message: string, type: 'success' | 'warning' | 'info', timestamp: Date}>>([])
  const [comparisonMode, setComparisonMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('comparisonMode') === 'true'
    }
    return false
  })
  const [selectedCompanies, setSelectedCompanies] = useState<number[]>([])
  const [lastNotificationCheck, setLastNotificationCheck] = useState<number>(0)

  useEffect(() => {
    loadData()
  }, [timeRange])
  
  // Gerçek zamanlı bildirimler için effect - sadece ilk yüklemede veya önemli değişikliklerde
  useEffect(() => {
    if (stats && lastNotificationCheck === 0) {
      // İlk yükleme - sadece kritik bildirimler göster
      const newNotifications: Array<{id: number, message: string, type: 'success' | 'warning' | 'info', timestamp: Date}> = []
      
      // Sadece kritik durumlar için bildirim
      if (stats.average_reduction < 10) {
        newNotifications.push({
          id: Date.now(),
          message: `⚠️ Dikkat: Ortalama azalma hedefin altında: ${stats.average_reduction.toFixed(1)}%`,
          type: 'warning',
          timestamp: new Date()
        })
      } else if (stats.average_reduction >= 15) {
        newNotifications.push({
          id: Date.now(),
          message: `🎉 Harika! Ortalama azalma hedefi aşıldı: ${stats.average_reduction.toFixed(1)}%`,
          type: 'success',
          timestamp: new Date()
        })
      }
      
      if (newNotifications.length > 0) {
        setNotifications(prev => [...newNotifications, ...prev].slice(0, 3))
        
        // Bildirimleri 5 saniye sonra kaldır
        setTimeout(() => {
          setNotifications(prev => prev.filter(n => !newNotifications.find(nn => nn.id === n.id)))
        }, 5000)
      }
      
      setLastNotificationCheck(Date.now())
    }
  }, [stats, lastNotificationCheck])

  const loadData = async () => {
    try {
      setLoading(true)
      const [statsData, trendsData, distData] = await Promise.all([
        getDashboardStats(),
        getTrends(timeRange),
        getDistribution('sector'),
      ])
      setStats(statsData)
      setTrends(trendsData)
      setDistribution(distData)
    } catch (error) {
      console.error('Veri yükleme hatası:', error)
      // Hata durumunda kullanıcıya bilgi ver
      alert('Veriler yüklenirken bir hata oluştu. Backend çalışıyor mu?')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mx-auto mb-4"></div>
          <p className="text-slate-500">Veriler yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (!stats) {
    return <div className="text-center py-20">Veri yüklenemedi</div>
  }

  const trendChartData = {
    labels: trends?.labels || [],
    datasets: [
      {
        label: 'Toplam Emisyon (ton CO₂e)',
        data: trends?.emissions || [],
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: trends?.labels && trends.labels.length > 0 ? 4 : 0,
        pointHoverRadius: 6,
        borderWidth: 2,
      },
    ],
  }
  
  // Eğer veri yoksa, kullanıcıya bilgi göster
  const hasTrendData = trends && trends.labels && trends.labels.length > 0 && trends.emissions && trends.emissions.length > 0

  const distributionChartData = {
    labels: distribution?.labels || [],
    datasets: [
      {
        data: distribution?.data || [],
        backgroundColor: [
          '#3b82f6',
          '#10b981',
          '#f59e0b',
          '#6366f1',
          '#ef4444',
          '#8b5cf6',
        ],
        borderWidth: 0,
      },
    ],
  }

  const topCompaniesChartData = {
    labels: stats.top_companies.slice(0, 10).map((c) => {
      // Şirket ismini kısalt ama okunabilir tut
      const words = c.name.split(' ')
      if (words.length > 2) {
        return words.slice(0, 2).join(' ')
      }
      return c.name.length > 15 ? c.name.substring(0, 15) + '...' : c.name
    }),
    datasets: [
      {
        label: 'Toplam Emisyon (ton CO₂e)',
        data: stats.top_companies.slice(0, 10).map((c) => c.total_emissions),
        backgroundColor: Array.from({ length: 10 }, (_, i) => {
          const colors = ['#8b5cf6', '#6366f1', '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#14b8a6', '#06b6d4', '#a855f7']
          return colors[i % colors.length]
        }),
        borderRadius: 8,
        barThickness: 40,
        maxBarThickness: 50,
      },
    ],
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(200,200,200,0.1)',
        },
      },
      x: {
        grid: {
          display: false,
        },
      },
    },
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Real-time Notifications */}
      {notifications.length > 0 && (
        <div className="fixed top-20 right-6 z-50 space-y-2 max-w-md">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`glass p-4 rounded-xl shadow-lg border-l-4 animate-slide-in-right ${
                notif.type === 'success' ? 'border-green-500 bg-green-50/50 dark:bg-green-900/20' :
                notif.type === 'warning' ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-900/20' :
                'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <Bell className={`w-5 h-5 mt-0.5 ${
                  notif.type === 'success' ? 'text-green-600' :
                  notif.type === 'warning' ? 'text-amber-600' :
                  'text-blue-600'
                }`} />
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">{notif.message}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {notif.timestamp.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <button
                  onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
                  className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  ×
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Time Filters & Comparison Mode */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div className="bg-white dark:bg-slate-800 p-1 rounded-lg shadow-sm inline-flex border border-slate-200 dark:border-slate-700">
          {(['day', 'week', 'month', 'year'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${
                timeRange === range
                  ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg shadow-emerald-500/30'
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
              }`}
            >
              {range === 'day' ? '24 Saat' : range === 'week' ? 'Bu Hafta' : range === 'month' ? 'Bu Ay' : 'Bu Yıl'}
            </button>
          ))}
        </div>
        
        {/* Comparison Mode Toggle */}
        {stats && (
          <button
            onClick={() => {
              const newMode = !comparisonMode
              setComparisonMode(newMode)
              if (typeof window !== 'undefined') {
                localStorage.setItem('comparisonMode', newMode.toString())
              }
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
              comparisonMode
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/30'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            <CompareIcon className="w-4 h-4" />
            <span>Karşılaştırma Modu</span>
            {comparisonMode && (
              <span className="ml-2 w-2 h-2 rounded-full bg-white animate-pulse"></span>
            )}
          </button>
        )}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <div className="glass p-5 rounded-2xl border-l-4 border-emerald-500 relative overflow-hidden group hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-emerald-500/20">
          <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition">
            <Recycle className="text-6xl" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">Toplam Şirket</p>
          <div className="flex items-end gap-2 my-2">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-emerald-400 bg-clip-text text-transparent">{stats.total_companies}</h3>
            <span className="text-sm mb-1 text-slate-500">kurum</span>
          </div>
          <div className="flex items-center text-xs font-medium text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded-full w-max mt-2">
            <TrendingUp className="w-3 h-3 mr-1" />
            Aktif
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border-l-4 border-blue-500 relative overflow-hidden group hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-blue-500/20">
          <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition">
            <Cloud className="text-6xl" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">Toplam Emisyon (CO₂)</p>
          <div className="flex items-end gap-2 my-2">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">{stats.total_emissions.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}</h3>
            <span className="text-sm mb-1 text-slate-500">ton</span>
          </div>
          <div className="flex items-center text-xs font-medium text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-full w-max mt-2">
            <span>Ortalama: {stats.average_reduction.toFixed(1)}% azalma</span>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border-l-4 border-purple-500 relative overflow-hidden group hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-purple-500/20">
          <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition">
            <Building2 className="text-6xl" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">Enerji Tüketimi</p>
          <div className="flex items-end gap-2 my-2">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-purple-400 bg-clip-text text-transparent">{(stats.total_energy_kwh / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 0 })}</h3>
            <span className="text-sm mb-1 text-slate-500">MWh</span>
          </div>
          <div className="flex items-center text-xs font-medium text-purple-600 bg-purple-50 dark:bg-purple-900/20 px-2 py-1 rounded-full w-max mt-2">
            <span>Toplam: {stats.total_energy_kwh.toLocaleString('tr-TR')} kWh</span>
          </div>
        </div>

        <div className="glass p-5 rounded-2xl border-l-4 border-amber-500 relative overflow-hidden group hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-amber-500/20">
          <div className="absolute right-0 top-0 p-4 opacity-5 group-hover:opacity-10 transition">
            <TrendingUp className="text-6xl" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mb-1">Ortalama Azalma</p>
          <div className="flex items-end gap-2 my-2">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-amber-400 bg-clip-text text-transparent">{stats.average_reduction.toFixed(1)}</h3>
            <span className="text-sm mb-1 text-slate-500">%</span>
          </div>
          <div className="flex items-center text-xs font-medium text-amber-600 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-full w-max mt-2">
            <span>Hedef: 15%</span>
          </div>
        </div>
      </div>

      {/* Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Line Chart */}
        <div className="lg:col-span-2 glass p-6 rounded-2xl card-hover border border-slate-200/50 dark:border-slate-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Dönemsel Emisyon Trendi
              <span className="ml-2 text-xs font-normal text-slate-500">
                ({timeRange === 'day' ? '24 Saat' : timeRange === 'week' ? 'Bu Hafta' : timeRange === 'month' ? 'Bu Ay' : 'Bu Yıl'})
              </span>
            </h3>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-slow"></div>
              <span>Canlı Veri</span>
            </div>
          </div>
          {hasTrendData ? (
            <div className="h-80 relative">
              <Line data={trendChartData} options={chartOptions} />
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  {timeRange === 'year' ? 'Bu dönem için veri bulunamadı' : 'Veri yükleniyor...'}
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  {timeRange === 'year' ? 'Yıllık veriler için daha fazla kayıt gerekli' : 'Lütfen bekleyin'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Distribution Doughnut */}
        <div className="glass p-6 rounded-2xl flex flex-col card-hover border border-slate-200/50 dark:border-slate-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
          <h3 className="text-lg font-bold mb-4 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Sektör Dağılımı</h3>
          <div className="h-56 relative flex justify-center">
            <Doughnut
              data={distributionChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: '70%',
                plugins: {
                  legend: {
                    position: 'right',
                  },
                },
              }}
            />
          </div>
          <div className="mt-4 space-y-2 text-sm">
            {distribution?.labels.map((label, idx) => (
              <div key={idx} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full"
                    style={{
                      backgroundColor: [
                        '#3b82f6',
                        '#10b981',
                        '#f59e0b',
                        '#6366f1',
                        '#ef4444',
                        '#8b5cf6',
                      ][idx % 6]
                    }}
                  ></div>
                  <span className="text-slate-600 dark:text-slate-400">
                    {label === 'Manufacturing' ? 'Üretim' :
                     label === 'Logistics' ? 'Lojistik' :
                     label === 'Technology' ? 'Teknoloji' :
                     label === 'Retail' ? 'Perakende' :
                     label === 'Energy' ? 'Enerji' : label}
                  </span>
                </div>
                <span className="font-bold text-slate-800 dark:text-slate-200">{((distribution.data[idx] / distribution.data.reduce((a, b) => a + b, 0)) * 100).toFixed(1)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Corporate Leaderboard - Modern Card Design */}
      <div className="glass p-6 rounded-2xl card-hover border border-slate-200/50 dark:border-slate-700/50 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-white/50 to-slate-50/50 dark:from-slate-800/50 dark:to-slate-900/50">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h3 className="text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Kurumsal Sürdürülebilirlik Liderleri
            </h3>
            <p className="text-xs text-slate-500 mt-1">En yüksek emisyon değerlerine sahip şirketler</p>
          </div>
          <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-4 py-2 rounded-full border border-indigo-200 dark:border-indigo-800">
            <TrendingUp className="w-4 h-4" />
            <span>Top 10</span>
          </div>
        </div>
        
        {/* Modern Leaderboard Cards */}
        <div className="space-y-3">
          {stats.top_companies.slice(0, 10).map((company, idx) => {
            const maxEmissions = stats.top_companies[0]?.total_emissions || 1
            const percentage = (company.total_emissions / maxEmissions) * 100
            const rankColors = [
              'from-yellow-400 to-yellow-600', // 1st
              'from-gray-300 to-gray-500',     // 2nd
              'from-amber-600 to-amber-800',   // 3rd
              'from-indigo-500 to-indigo-700', // 4th+
            ]
            const rankColor = idx < 3 ? rankColors[idx] : rankColors[3]
            const rankIcons = ['🥇', '🥈', '🥉']
            
            return (
              <div
                key={idx}
                className="group relative overflow-hidden bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]"
              >
                <div className="flex items-center gap-4">
                  {/* Rank Badge */}
                  <div className={`flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${rankColor} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
                    {idx < 3 ? rankIcons[idx] : idx + 1}
                  </div>
                  
                  {/* Company Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                        {company.name}
                      </h4>
                      <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-full ml-2">
                        {company.sector}
                      </span>
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="relative w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`absolute top-0 left-0 h-full bg-gradient-to-r ${rankColor} rounded-full transition-all duration-500 ease-out`}
                        style={{ width: `${percentage}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Emissions Value */}
                  <div className="flex-shrink-0 text-right">
                    <div className="text-lg font-bold bg-gradient-to-r from-slate-700 to-slate-900 dark:from-slate-200 dark:to-slate-400 bg-clip-text text-transparent">
                      {company.total_emissions.toLocaleString('tr-TR', { maximumFractionDigits: 0 })}
                    </div>
                    <div className="text-xs text-slate-500">ton CO₂e</div>
                  </div>
                </div>
                
                {/* Hover Effect Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/0 to-purple-500/0 group-hover:from-indigo-500/5 group-hover:to-purple-500/5 transition-all duration-300 rounded-xl pointer-events-none"></div>
              </div>
            )
          })}
        </div>
        
        {/* Summary Footer */}
        <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between text-sm flex-wrap gap-4">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-yellow-400 to-yellow-600"></div>
              <span className="text-slate-600 dark:text-slate-400">1. Sıra</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-gray-300 to-gray-500"></div>
              <span className="text-slate-600 dark:text-slate-400">2. Sıra</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-gradient-to-r from-amber-600 to-amber-800"></div>
              <span className="text-slate-600 dark:text-slate-400">3. Sıra</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-slate-500">
              Toplam: {stats.top_companies.slice(0, 10).reduce((sum, c) => sum + c.total_emissions, 0).toLocaleString('tr-TR', { maximumFractionDigits: 0 })} ton
            </div>
            {comparisonMode && (
              <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400">
                <Zap className="w-4 h-4" />
                <span className="text-xs font-medium">Karşılaştırma Aktif</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* Comparison Mode Panel */}
      {comparisonMode && stats && stats.top_companies && stats.top_companies.length > 0 && (
        <>
          {/* Company Selection */}
          <div className="glass p-6 rounded-2xl border border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-purple-900/20 dark:to-pink-900/20">
            <div className="flex items-center gap-3 mb-4">
              <CompareIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              <h3 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                Şirket Seçimi
              </h3>
              <span className="ml-auto text-xs text-slate-500">
                {selectedCompanies.length}/2 şirket seçildi
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
              Karşılaştırmak için 2 şirket seçin
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto">
              {stats.top_companies.slice(0, 15).map((company, idx) => {
                const isSelected = selectedCompanies.includes(idx)
                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (isSelected) {
                        setSelectedCompanies(selectedCompanies.filter(i => i !== idx))
                      } else {
                        if (selectedCompanies.length < 2) {
                          setSelectedCompanies([...selectedCompanies, idx])
                        } else {
                          // İlk seçimi kaldır, yenisini ekle
                          setSelectedCompanies([selectedCompanies[1], idx])
                        }
                      }
                    }}
                    disabled={!isSelected && selectedCompanies.length >= 2}
                    className={`p-3 rounded-xl border-2 transition-all text-left ${
                      isSelected
                        ? 'border-purple-500 bg-purple-100 dark:bg-purple-900/30 shadow-md'
                        : selectedCompanies.length >= 2
                        ? 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 opacity-50 cursor-not-allowed'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-purple-300 dark:hover:border-purple-700 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm text-slate-800 dark:text-slate-200 truncate">
                        {company.name}
                      </span>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-purple-500 flex items-center justify-center flex-shrink-0 ml-2">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">{company.sector}</span>
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {company.total_emissions.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} ton
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>
            {selectedCompanies.length > 0 && (
              <button
                onClick={() => setSelectedCompanies([])}
                className="mt-4 px-4 py-2 text-sm text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition"
              >
                Seçimi Temizle
              </button>
            )}
          </div>

          {/* Comparison Results */}
          {selectedCompanies.length === 2 && (
            <div className="glass p-6 rounded-2xl border border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-purple-900/20 dark:to-pink-900/20">
              <div className="flex items-center gap-3 mb-6">
                <CompareIcon className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                <h3 className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  Karşılaştırma Sonuçları
                </h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {selectedCompanies.map((idx, compIdx) => {
                  const company = stats.top_companies[idx]
                  if (!company) return null
                  
                  const maxEmissions = Math.max(
                    stats.top_companies[selectedCompanies[0]]?.total_emissions || 1,
                    stats.top_companies[selectedCompanies[1]]?.total_emissions || 1
                  )
                  const percentage = (company.total_emissions / maxEmissions) * 100
                  const otherCompany = stats.top_companies[selectedCompanies[compIdx === 0 ? 1 : 0]]
                  if (!otherCompany) return null
                  
                  const difference = company.total_emissions - otherCompany.total_emissions
                  const differencePercent = ((difference / otherCompany.total_emissions) * 100)
                  
                  return (
                    <div
                      key={idx}
                      className="bg-white dark:bg-slate-800 p-5 rounded-xl border-2 border-purple-200 dark:border-purple-800 hover:border-purple-400 dark:hover:border-purple-600 transition-all"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold ${
                            compIdx === 0 ? 'bg-gradient-to-br from-purple-500 to-pink-500' : 'bg-gradient-to-br from-indigo-500 to-blue-500'
                          }`}>
                            {compIdx + 1}
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-800 dark:text-slate-200">{company.name}</h4>
                            <span className="text-xs text-slate-500">{company.sector}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm text-slate-600 dark:text-slate-400">Toplam Emisyon</span>
                            <span className="text-lg font-bold text-slate-800 dark:text-slate-200">
                              {company.total_emissions.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} ton CO₂e
                            </span>
                          </div>
                          <div className="w-full h-3 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                compIdx === 0 
                                  ? 'bg-gradient-to-r from-purple-500 to-pink-500' 
                                  : 'bg-gradient-to-r from-indigo-500 to-blue-500'
                              }`}
                              style={{ width: `${percentage}%` }}
                            ></div>
                          </div>
                        </div>
                        
                        <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-600 dark:text-slate-400">Diğer şirkete göre:</span>
                            <span className={`font-bold flex items-center gap-1 ${
                              difference > 0 ? 'text-red-600' : difference < 0 ? 'text-emerald-600' : 'text-slate-600'
                            }`}>
                              {difference > 0 ? (
                                <>
                                  <TrendingUp className="w-4 h-4" />
                                  +{Math.abs(differencePercent).toFixed(1)}%
                                </>
                              ) : difference < 0 ? (
                                <>
                                  <TrendingDown className="w-4 h-4" />
                                  -{Math.abs(differencePercent).toFixed(1)}%
                                </>
                              ) : (
                                'Eşit'
                              )}
                            </span>
                          </div>
                          <div className="text-xs text-slate-500 mt-1">
                            {Math.abs(difference).toLocaleString('tr-TR', { maximumFractionDigits: 0 })} ton fark
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
              
              {/* Summary */}
              {(() => {
                const company1 = stats.top_companies[selectedCompanies[0]]
                const company2 = stats.top_companies[selectedCompanies[1]]
                const diff = company1.total_emissions - company2.total_emissions
                const diffPercent = Math.abs((diff / company2.total_emissions) * 100)
                
                return (
                  <div className="mt-6 p-4 bg-white dark:bg-slate-800 rounded-xl border border-purple-200 dark:border-purple-800">
                    <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-2">Özet</h4>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      {company1.total_emissions > company2.total_emissions ? (
                        <>
                          <span className="font-bold">{company1.name}</span> şirketi,{' '}
                          <span className="font-bold">{company2.name}</span> şirketinden{' '}
                          %{diffPercent.toFixed(1)} daha fazla emisyon üretiyor.
                        </>
                      ) : (
                        <>
                          <span className="font-bold">{company2.name}</span> şirketi,{' '}
                          <span className="font-bold">{company1.name}</span> şirketinden{' '}
                          %{diffPercent.toFixed(1)} daha fazla emisyon üretiyor.
                        </>
                      )}
                    </p>
                  </div>
                )
              })()}
            </div>
          )}
        </>
      )}
      
      {/* Quick Stats Cards - New Feature */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass p-5 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-br from-blue-50/50 to-indigo-50/50 dark:from-blue-900/20 dark:to-indigo-900/20 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white shadow-lg">
              <Target className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded-full">
              Hedef
            </span>
          </div>
          <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">Hedef Azalma</h4>
          <p className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            15%
          </p>
          <div className="mt-3 flex items-center gap-2">
            <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.min((stats.average_reduction / 15) * 100, 100)}%` }}
              ></div>
            </div>
            <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
              {stats.average_reduction.toFixed(1)}%
            </span>
          </div>
        </div>
        
        <div className="glass p-5 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-900/20 dark:to-teal-900/20 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center text-white shadow-lg">
              <Activity className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30 px-2 py-1 rounded-full">
              Aktif
            </span>
          </div>
          <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">Aktif Şirketler</h4>
          <p className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            {stats.total_companies}
          </p>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse-slow"></div>
            <span>Tüm sektörler aktif</span>
          </div>
        </div>
        
        <div className="glass p-5 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-purple-900/20 dark:to-pink-900/20 hover:shadow-lg transition-all">
          <div className="flex items-center justify-between mb-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg">
              <Award className="w-6 h-6" />
            </div>
            <span className="text-xs font-medium text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30 px-2 py-1 rounded-full">
              Lider
            </span>
          </div>
          <h4 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">En İyi Performans</h4>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 truncate mb-2">
            {stats.top_companies[0]?.name || 'N/A'}
          </p>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-purple-600 dark:text-purple-400 font-bold">
              {stats.top_companies[0]?.total_emissions.toLocaleString('tr-TR', { maximumFractionDigits: 0 }) || 0} ton
            </span>
            <span className="text-slate-500">CO₂e</span>
          </div>
        </div>
      </div>
    </div>
  )
}

