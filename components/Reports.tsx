'use client'

import { useEffect, useState } from 'react'
import { getDashboardStats, getTrends, getDistribution, type DashboardStats, type TrendData } from '@/lib/api'
import { FileText, Download, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import { Line, Bar } from 'react-chartjs-2'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
)

export default function Reports() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [trends, setTrends] = useState<TrendData | null>(null)
  const [loading, setLoading] = useState(true)
  const [reportType, setReportType] = useState<'overview' | 'trends' | 'sector'>('overview')
  const [trendPeriod, setTrendPeriod] = useState<'day' | 'week' | 'month' | 'year'>('year')

  useEffect(() => {
    loadData()
  }, [trendPeriod])

  const loadData = async () => {
    try {
      setLoading(true)
      const [statsData, trendsData] = await Promise.all([
        getDashboardStats(),
        getTrends(trendPeriod),
      ])
      setStats(statsData)
      setTrends(trendsData)
    } catch (error) {
      console.error('Veri yükleme hatası:', error)
    } finally {
      setLoading(false)
    }
  }

  const exportReport = () => {
    const report = {
      tarih: new Date().toLocaleDateString('tr-TR'),
      genel_bilgiler: stats ? {
        toplam_sirket: stats.total_companies,
        toplam_emisyon: stats.total_emissions,
        toplam_enerji: stats.total_energy_kwh,
        ortalama_azalma: stats.average_reduction,
      } : null,
      trend_verileri: trends,
    }
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `greentrack-rapor-${new Date().toISOString().split('T')[0]}.json`
    a.click()
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mx-auto mb-4"></div>
          <p className="text-slate-500">Raporlar hazırlanıyor...</p>
        </div>
      </div>
    )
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
      },
    ],
  }

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <FileText className="w-8 h-8 text-brand-500" />
          <div>
            <h2 className="text-2xl font-bold">Raporlar & Analiz</h2>
            <p className="text-sm text-slate-500">Detaylı analiz ve raporlar</p>
          </div>
        </div>
        <button
          onClick={exportReport}
          className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-brand-500/30 flex items-center gap-2 transition"
        >
          <Download className="w-5 h-5" />
          Raporu İndir
        </button>
      </div>

      {/* Report Type Tabs */}
      <div className="bg-white dark:bg-slate-800 p-1 rounded-lg shadow-sm inline-flex border border-slate-200 dark:border-slate-700">
        {[
          { id: 'overview', label: 'Genel Bakış' },
          { id: 'trends', label: 'Trend Analizi' },
          { id: 'sector', label: 'Sektör Analizi' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setReportType(tab.id as any)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              reportType === tab.id
                ? 'bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300 shadow-sm'
                : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Overview Report */}
      {reportType === 'overview' && stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Genel İstatistikler
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <span className="text-slate-600 dark:text-slate-400">Toplam Şirket</span>
                <span className="font-bold text-lg">{stats.total_companies}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <span className="text-slate-600 dark:text-slate-400">Toplam Emisyon</span>
                <span className="font-bold text-lg">{stats.total_emissions.toLocaleString('tr-TR', { maximumFractionDigits: 0 })} ton CO₂e</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <span className="text-slate-600 dark:text-slate-400">Toplam Enerji</span>
                <span className="font-bold text-lg">{(stats.total_energy_kwh / 1000).toLocaleString('tr-TR', { maximumFractionDigits: 0 })} MWh</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <span className="text-slate-600 dark:text-slate-400">Ortalama Azalma</span>
                <span className={`font-bold text-lg flex items-center gap-1 ${stats.average_reduction >= 15 ? 'text-green-600' : 'text-amber-600'}`}>
                  {stats.average_reduction >= 15 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {stats.average_reduction.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>

          <div className="glass p-6 rounded-2xl">
            <h3 className="text-lg font-bold mb-4">Sektör Dağılımı</h3>
            <div className="space-y-3">
              {Object.entries(stats.companies_by_sector).map(([sector, count]) => (
                <div key={sector}>
                  <div className="flex justify-between mb-1">
                    <span className="text-sm font-medium">{sector}</span>
                    <span className="text-sm text-slate-500">{count} şirket</span>
                  </div>
                  <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                    <div
                      className="bg-brand-500 h-2 rounded-full"
                      style={{ width: `${(count / stats.total_companies) * 100}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="glass p-6 rounded-2xl md:col-span-2">
            <h3 className="text-lg font-bold mb-4">En İyi Performans Gösteren Şirketler</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="text-left p-3">Sıra</th>
                    <th className="text-left p-3">Şirket Adı</th>
                    <th className="text-left p-3">Sektör</th>
                    <th className="text-right p-3">Toplam Emisyon (ton CO₂e)</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.top_companies.slice(0, 10).map((company, idx) => (
                    <tr key={idx} className="border-b border-slate-100 dark:border-slate-800">
                      <td className="p-3 font-bold">{idx + 1}</td>
                      <td className="p-3">{company.name}</td>
                      <td className="p-3">
                        <span className="px-2 py-1 rounded text-xs bg-slate-100 dark:bg-slate-700">
                          {company.sector}
                        </span>
                      </td>
                      <td className="p-3 text-right font-mono">
                        {company.total_emissions.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Trends Report */}
      {reportType === 'trends' && (
        <div className="glass p-6 rounded-2xl">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
              Trend Analizi
            </h3>
            <div className="bg-white dark:bg-slate-800 p-1 rounded-lg shadow-sm inline-flex border border-slate-200 dark:border-slate-700">
              {(['day', 'week', 'month', 'year'] as const).map((period) => (
                <button
                  key={period}
                  onClick={() => setTrendPeriod(period)}
                  className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                    trendPeriod === period
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-md'
                      : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700'
                  }`}
                >
                  {period === 'day' ? '24 Saat' : period === 'week' ? 'Hafta' : period === 'month' ? 'Ay' : 'Yıl'}
                </button>
              ))}
            </div>
          </div>
          {trends && trends.labels && trends.labels.length > 0 && trends.emissions && trends.emissions.length > 0 ? (
            <div className="h-96">
              <Line
                data={trendChartData}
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
                          return `Emisyon: ${value.toLocaleString('tr-TR')} ton CO₂e`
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
          ) : (
            <div className="h-96 flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-500 dark:text-slate-400 font-medium">
                  {trendPeriod === 'year' ? 'Bu dönem için veri bulunamadı' : 'Veri yükleniyor...'}
                </p>
                <p className="text-xs text-slate-400 mt-2">
                  {trendPeriod === 'year' ? 'Yıllık veriler için daha fazla kayıt gerekli' : 'Lütfen bekleyin'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sector Report */}
      {reportType === 'sector' && stats && (
        <div className="glass p-6 rounded-2xl">
          <h3 className="text-lg font-bold mb-4">Sektör Bazlı Analiz</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(stats.companies_by_sector).map(([sector, count]) => (
              <div key={sector} className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
                <h4 className="font-bold mb-2">{sector}</h4>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {count} şirket ({((count / stats.total_companies) * 100).toFixed(1)}%)
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}




