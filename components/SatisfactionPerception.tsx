'use client'

import { useEffect, useState } from 'react'
import { Line, Doughnut } from 'react-chartjs-2'
import { Smile, Frown, Meh, AlertTriangle, TrendingUp, MessageSquare, Heart } from 'lucide-react'

interface NPSData {
  score: number
  trend: number[]
  promoters: number
  passives: number
  detractors: number
}

interface SentimentData {
  positive: number
  neutral: number
  negative: number
}

interface Complaint {
  id: string
  category: string
  message: string
  severity: 'high' | 'medium' | 'low'
  date: string
}

export default function SatisfactionPerception() {
  const [nps, setNps] = useState<NPSData | null>(null)
  const [sentiment, setSentiment] = useState<SentimentData | null>(null)
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Simüle edilmiş veriler (gerçek uygulamada backend'den gelecek)
      setTimeout(() => {
        setNps({
          score: 42,
          trend: [35, 38, 40, 39, 41, 42],
          promoters: 45,
          passives: 35,
          detractors: 20
        })
        
        setSentiment({
          positive: 55,
          neutral: 30,
          negative: 15
        })
        
        setComplaints([
          {
            id: '1',
            category: 'Emisyon Şeffaflığı',
            message: 'Emisyon raporlarının daha detaylı ve anlaşılır olması gerekiyor',
            severity: 'high',
            date: '2024-12-15'
          },
          {
            id: '2',
            category: 'Sürdürülebilirlik Programları',
            message: 'Şirketlerin sürdürülebilirlik programlarına daha fazla destek verilmeli',
            severity: 'medium',
            date: '2024-12-14'
          },
          {
            id: '3',
            category: 'Veri Güncelliği',
            message: 'Verilerin daha sık güncellenmesi gerekiyor',
            severity: 'low',
            date: '2024-12-13'
          }
        ])
        
        setLoading(false)
      }, 500)
    } catch (error) {
      console.error('Veri yükleme hatası:', error)
      setLoading(false)
    }
  }

  const npsChartData = nps ? {
    labels: ['6 Ay Önce', '5 Ay Önce', '4 Ay Önce', '3 Ay Önce', '2 Ay Önce', 'Bu Ay'],
    datasets: [
      {
        label: 'NPS Skoru',
        data: nps.trend,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        borderWidth: 3,
        pointRadius: 5,
      },
    ],
  } : null

  const sentimentChartData = sentiment ? {
    labels: ['Pozitif', 'Nötr', 'Negatif'],
    datasets: [
      {
        data: [sentiment.positive, sentiment.neutral, sentiment.negative],
        backgroundColor: [
          '#10b981',
          '#6366f1',
          '#ef4444',
        ],
        borderWidth: 0,
      },
    ],
  } : null

  const npsDistributionData = nps ? {
    labels: ['Promoterler', 'Pasifler', 'Detraktörler'],
    datasets: [
      {
        data: [nps.promoters, nps.passives, nps.detractors],
        backgroundColor: [
          '#10b981',
          '#6366f1',
          '#ef4444',
        ],
        borderWidth: 0,
      },
    ],
  } : null

  const severityColors = {
    high: 'from-red-500 to-orange-500',
    medium: 'from-amber-500 to-yellow-500',
    low: 'from-blue-500 to-cyan-500'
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
      <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-br from-pink-50/50 to-rose-50/50 dark:from-pink-900/20 dark:to-rose-900/20">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center text-white shadow-lg glow">
            <Heart className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent">
              Memnuniyet & Duygu Analizi
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              NPS trendi, duygu dağılımı ve şikayet yönetimi
            </p>
          </div>
        </div>
      </div>

      {/* NPS Score */}
      {nps && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-900/20 dark:to-teal-900/20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400">NPS Skoru</h3>
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
                {nps.score}
              </div>
              <div className="flex items-center justify-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <span className={`${nps.trend[nps.trend.length - 1] > nps.trend[0] ? 'text-emerald-600' : 'text-red-600'}`}>
                  {nps.trend[nps.trend.length - 1] > nps.trend[0] ? '+' : ''}
                  {nps.trend[nps.trend.length - 1] - nps.trend[0]} son 6 ayda
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-3">
                {nps.score >= 50 ? 'Mükemmel' :
                 nps.score >= 0 ? 'İyi' :
                 'İyileştirme Gerekli'}
              </p>
            </div>
          </div>

          <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
            <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-4">Duygu Dağılımı</h3>
            {sentimentChartData && (
              <div className="h-48">
                <Doughnut
                  data={sentimentChartData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '60%',
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                    },
                  }}
                />
              </div>
            )}
          </div>

          <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
            <h3 className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-4">NPS Dağılımı</h3>
            {npsDistributionData && (
              <div className="h-48">
                <Doughnut
                  data={npsDistributionData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '60%',
                    plugins: {
                      legend: {
                        position: 'bottom',
                      },
                    },
                  }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* NPS Trend Chart */}
      {nps && npsChartData && (
        <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
          <h2 className="text-lg font-bold mb-4 text-slate-800 dark:text-slate-200">
            NPS Trend Analizi (Son 6 Ay)
          </h2>
          <div className="h-80">
            <Line
              data={npsChartData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                  tooltip: {
                    callbacks: {
                      label: function(context) {
                        return `NPS: ${context.parsed.y}`
                      }
                    }
                  }
                },
                scales: {
                  y: {
                    beginAtZero: false,
                    min: 0,
                    max: 100,
                    grid: {
                      color: 'rgba(200,200,200,0.1)',
                    },
                    ticks: {
                      callback: function(value) {
                        return value.toString()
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
      )}

      {/* Complaints */}
      <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-red-600" />
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">
              Şikayet Alarmları
            </h2>
          </div>
          <span className="px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-full text-sm font-medium">
            {complaints.length} Aktif Şikayet
          </span>
        </div>
        
        {complaints.length > 0 ? (
          <div className="space-y-4">
            {complaints.map((complaint) => (
              <div
                key={complaint.id}
                className={`p-5 rounded-xl border-2 bg-gradient-to-r ${severityColors[complaint.severity]} bg-opacity-10 border-opacity-50`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-bold text-slate-800 dark:text-slate-200">{complaint.category}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        complaint.severity === 'high' ? 'bg-red-500 text-white' :
                        complaint.severity === 'medium' ? 'bg-amber-500 text-white' :
                        'bg-blue-500 text-white'
                      }`}>
                        {complaint.severity === 'high' ? 'Yüksek Öncelik' :
                         complaint.severity === 'medium' ? 'Orta Öncelik' :
                         'Düşük Öncelik'}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 mb-2">{complaint.message}</p>
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <MessageSquare className="w-3 h-3" />
                      <span>{new Date(complaint.date).toLocaleDateString('tr-TR')}</span>
                    </div>
                  </div>
                  <div className="ml-4">
                    {complaint.severity === 'high' ? (
                      <Frown className="w-8 h-8 text-red-600" />
                    ) : complaint.severity === 'medium' ? (
                      <Meh className="w-8 h-8 text-amber-600" />
                    ) : (
                      <Smile className="w-8 h-8 text-blue-600" />
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <Smile className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
            <p className="text-slate-500">Aktif şikayet yok. Sistem memnuniyeti yüksek.</p>
          </div>
        )}
      </div>

      {/* AI Comment */}
      {nps && sentiment && (
        <div className="glass p-6 rounded-2xl border border-indigo-200/50 dark:border-indigo-900/30 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-900/20 dark:to-purple-900/20">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg flex-shrink-0">
              <Heart className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-indigo-800 dark:text-indigo-300 mb-2">
                AI Algı Analizi
              </h3>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {nps.score >= 50 
                  ? `Mükemmel bir NPS skoru (${nps.score}) görülüyor. %${sentiment.positive} pozitif duygu oranı ile sistem genelinde yüksek memnuniyet var. Bu trend devam ederse marka algısı uzun vadede güçlenecek.`
                  : nps.score >= 0
                  ? `NPS skoru (${nps.score}) iyi seviyede ancak iyileştirme potansiyeli var. %${sentiment.negative} negatif duygu oranı dikkat çekiyor. Özellikle "${complaints.find(c => c.severity === 'high')?.category || 'genel konular'}" konusunda acil aksiyon alınması önerilir.`
                  : `NPS skoru (${nps.score}) endişe verici seviyede. %${sentiment.negative} negatif duygu ve ${complaints.filter(c => c.severity === 'high').length} yüksek öncelikli şikayet markayı uzun vadede zedeleyebilir. Acil müdahale gerekiyor.`
                }
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}



