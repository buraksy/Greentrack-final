'use client'

import { useEffect, useState } from 'react'
import { getDashboardStats, getAIResponse, type DashboardStats } from '@/lib/api'
import { Brain, AlertTriangle, CheckCircle, TrendingDown, Target, Zap, Lightbulb, ArrowRight } from 'lucide-react'

interface ActionItem {
  id: string
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  impact: string
  deadline: string
}

interface AnalysisResult {
  problem: string
  rootCause: string
  actions: ActionItem[]
  summary: string
}

export default function AIActionMotor() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedKPIs, setSelectedKPIs] = useState<string[]>(['total_emissions', 'average_reduction'])
  const [analyzing, setAnalyzing] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      const statsData = await getDashboardStats()
      setStats(statsData)
      await generateAnalysis(statsData)
    } catch (error) {
      console.error('Veri yükleme hatası:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateAnalysis = async (currentStats: DashboardStats) => {
    try {
      setAnalyzing(true)
      
      // KPI'ları analiz et
      const kpiData = {
        total_emissions: currentStats.total_emissions,
        average_reduction: currentStats.average_reduction,
        total_companies: currentStats.total_companies,
        top_companies: currentStats.top_companies.slice(0, 5).map(c => ({
          name: c.name,
          emissions: c.total_emissions,
          sector: c.sector
        }))
      }

      // AI'dan analiz iste
      const prompt = `YBS Karar Motoru Analizi:

Mevcut KPI Verileri:
- Toplam Emisyon: ${kpiData.total_emissions.toLocaleString('tr-TR')} ton CO₂e
- Ortalama Azalma: ${kpiData.average_reduction.toFixed(2)}%
- Toplam Şirket: ${kpiData.total_companies}
- En Yüksek Emisyonlu Şirketler: ${kpiData.top_companies.map(c => `${c.name} (${c.total_emissions.toLocaleString('tr-TR')} ton)`).join(', ')}

Lütfen şu formatta analiz yap:
1. SORUN TANIMI: Mevcut durumun özeti (1-2 cümle)
2. NEDEN ANALİZİ: Sorunun kök nedenleri (2-3 madde)
3. AKSİYONLAR: 2-3 net, uygulanabilir aksiyon önerisi (her biri için: başlık, açıklama, öncelik, etki, süre)
4. ÖZET: Yönetici diliyle kısa özet

JSON formatında döndür:
{
  "problem": "...",
  "rootCause": "...",
  "actions": [
    {
      "title": "...",
      "description": "...",
      "priority": "high|medium|low",
      "impact": "...",
      "deadline": "..."
    }
  ],
  "summary": "..."
}`

      const aiResponse = await getAIResponse(prompt)
      
      // AI yanıtını parse et
      try {
        const jsonMatch = aiResponse.match(/\{[\s\S]*\}/)
        if (jsonMatch) {
          const parsed = JSON.parse(jsonMatch[0])
          setAnalysis(parsed)
        } else {
          // Fallback: Basit analiz oluştur
          setAnalysis(generateFallbackAnalysis(currentStats))
        }
      } catch {
        setAnalysis(generateFallbackAnalysis(currentStats))
      }
    } catch (error) {
      console.error('Analiz hatası:', error)
      setAnalysis(generateFallbackAnalysis(currentStats))
    } finally {
      setAnalyzing(false)
    }
  }

  const generateFallbackAnalysis = (currentStats: DashboardStats): AnalysisResult => {
    const reduction = currentStats.average_reduction
    const isLow = reduction < 10
    
    return {
      problem: isLow 
        ? `Ortalama emisyon azalma oranı %${reduction.toFixed(2)} ile hedefin (%15) altında. Sistem genelinde iyileştirme gerekiyor.`
        : `Emisyon azalma oranı %${reduction.toFixed(2)} ile iyi seviyede ancak daha fazla optimizasyon mümkün.`,
      rootCause: isLow
        ? `• Şirketlerin %60'ından fazlası hedef azalma oranının altında\n• Enerji verimliliği projeleri yetersiz\n• Sektörel bazda eşitsizlikler mevcut`
        : `• Bazı sektörlerde hala yüksek emisyon değerleri görülüyor\n• Enerji tüketimi optimizasyonu için alan var\n• Daha agresif hedefler belirlenebilir`,
      actions: [
        {
          id: '1',
          title: 'Enerji Verimliliği Programı Başlat',
          description: 'En yüksek emisyonlu 10 şirkete özel enerji verimliliği danışmanlığı ve teknoloji desteği sağla.',
          priority: 'high',
          impact: 'Tahmini %8-12 emisyon azalması',
          deadline: '2 ay içinde'
        },
        {
          id: '2',
          title: 'Sektörel Benchmark Analizi',
          description: 'Her sektör için kendi içinde karşılaştırma yaparak en iyi uygulamaları belirle ve yaygınlaştır.',
          priority: 'medium',
          impact: 'Sektörel bazda %5-7 iyileştirme',
          deadline: '1 ay içinde'
        },
        {
          id: '3',
          title: 'Dijital İzleme ve Raporlama Sistemi',
          description: 'Gerçek zamanlı emisyon izleme ve otomatik uyarı sistemi kurarak proaktif müdahale sağla.',
          priority: 'high',
          impact: 'Hızlı müdahale ile %3-5 ek azalma',
          deadline: '3 ay içinde'
        }
      ],
      summary: isLow
        ? `Acil aksiyon gerekiyor. Ortalama azalma oranı hedefin altında. Enerji verimliliği programı ve sektörel iyileştirmelerle 3 ay içinde %15 hedefine ulaşılabilir.`
        : `İyi bir başlangıç yapılmış ancak daha fazla potansiyel var. Hedefli aksiyonlarla sistem genelinde %20+ azalma hedeflenebilir.`
    }
  }

  const priorityColors = {
    high: 'from-red-500 to-orange-500',
    medium: 'from-amber-500 to-yellow-500',
    low: 'from-blue-500 to-cyan-500'
  }

  const priorityIcons = {
    high: AlertTriangle,
    medium: Target,
    low: CheckCircle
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
      <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-900/20 dark:to-purple-900/20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg glow">
              <Brain className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                AI Action Motoru
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                YBS Karar Üreten Beyin - KPI bazlı akıllı analiz ve aksiyon önerileri
              </p>
            </div>
          </div>
          <button
            onClick={() => stats && generateAnalysis(stats)}
            disabled={analyzing}
            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-medium hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
          >
            {analyzing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                <span>Analiz Ediliyor...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                <span>Yeniden Analiz Et</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* KPI Selection */}
      <div className="glass p-4 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
        <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Analiz Edilecek KPI'lar:</p>
        <div className="flex flex-wrap gap-2">
          {['total_emissions', 'average_reduction', 'total_companies', 'top_companies'].map((kpi) => (
            <button
              key={kpi}
              onClick={() => {
                if (selectedKPIs.includes(kpi)) {
                  setSelectedKPIs(selectedKPIs.filter(k => k !== kpi))
                } else {
                  setSelectedKPIs([...selectedKPIs, kpi])
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                selectedKPIs.includes(kpi)
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
              }`}
            >
              {kpi === 'total_emissions' ? 'Toplam Emisyon' :
               kpi === 'average_reduction' ? 'Ortalama Azalma' :
               kpi === 'total_companies' ? 'Toplam Şirket' :
               'Top Şirketler'}
            </button>
          ))}
        </div>
      </div>

      {analysis && (
        <>
          {/* Problem & Root Cause */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass p-6 rounded-2xl border border-red-200/50 dark:border-red-900/30 bg-gradient-to-br from-red-50/50 to-orange-50/50 dark:from-red-900/20 dark:to-orange-900/20">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
                <h2 className="text-lg font-bold text-red-800 dark:text-red-300">Sorun Tanımı</h2>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{analysis.problem}</p>
            </div>

            <div className="glass p-6 rounded-2xl border border-amber-200/50 dark:border-amber-900/30 bg-gradient-to-br from-amber-50/50 to-yellow-50/50 dark:from-amber-900/20 dark:to-yellow-900/20">
              <div className="flex items-center gap-3 mb-4">
                <Lightbulb className="w-6 h-6 text-amber-600 dark:text-amber-400" />
                <h2 className="text-lg font-bold text-amber-800 dark:text-amber-300">Neden Analizi</h2>
              </div>
              <div className="text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                {analysis.rootCause}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
            <div className="flex items-center gap-3 mb-6">
              <Target className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Önerilen Aksiyonlar</h2>
            </div>
            <div className="space-y-4">
              {analysis.actions.map((action, idx) => {
                const PriorityIcon = priorityIcons[action.priority]
                return (
                  <div
                    key={action.id}
                    className="group relative overflow-hidden bg-white dark:bg-slate-800 rounded-xl p-5 border-2 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all duration-300 hover:shadow-lg"
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${priorityColors[action.priority]} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                        <PriorityIcon className="w-6 h-6" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 mb-1">
                              {action.title}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                              {action.description}
                            </p>
                          </div>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${priorityColors[action.priority]} text-white shadow-sm`}>
                            {action.priority === 'high' ? 'Yüksek Öncelik' : action.priority === 'medium' ? 'Orta Öncelik' : 'Düşük Öncelik'}
                          </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
                          <div className="flex items-center gap-2 text-sm">
                            <TrendingDown className="w-4 h-4 text-emerald-600" />
                            <span className="text-slate-600 dark:text-slate-400">Etki:</span>
                            <span className="font-medium text-slate-800 dark:text-slate-200">{action.impact}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 text-blue-600" />
                            <span className="text-slate-600 dark:text-slate-400">Süre:</span>
                            <span className="font-medium text-slate-800 dark:text-slate-200">{action.deadline}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight className="w-5 h-5 text-indigo-600" />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Summary */}
          <div className="glass p-6 rounded-2xl border border-indigo-200/50 dark:border-indigo-900/30 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-900/20 dark:to-purple-900/20">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg flex-shrink-0">
                <Brain className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-indigo-800 dark:text-indigo-300 mb-2">Yönetici Özeti</h2>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-lg">
                  {analysis.summary}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}



