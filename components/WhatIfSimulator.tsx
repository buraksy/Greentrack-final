'use client'

import { useState } from 'react'
import { Line } from 'react-chartjs-2'
import { Slider, TrendingUp, AlertCircle, Zap, Target } from 'lucide-react'

interface Scenario {
  price: number
  regulation: number
  campaign: number
}

interface SimulationResult {
  predictedEmissions: number[]
  uncertaintyBand: { upper: number[], lower: number[] }
  riskLevel: 'low' | 'medium' | 'high'
  opportunities: string[]
  risks: string[]
}

export default function WhatIfSimulator() {
  const [scenario, setScenario] = useState<Scenario>({
    price: 50,
    regulation: 50,
    campaign: 50
  })
  const [simulation, setSimulation] = useState<SimulationResult | null>(null)
  const [simulating, setSimulating] = useState(false)

  const runSimulation = () => {
    setSimulating(true)
    
    // Simülasyon hesaplama
    setTimeout(() => {
      const baseEmissions = [150000, 145000, 140000, 135000, 130000, 125000, 120000]
      const priceFactor = (scenario.price - 50) / 50 // -1 to 1
      const regulationFactor = (scenario.regulation - 50) / 50
      const campaignFactor = (scenario.campaign - 50) / 50
      
      const predictedEmissions = baseEmissions.map((base, idx) => {
        const trend = base * (1 - idx * 0.05)
        const priceImpact = trend * priceFactor * 0.15
        const regulationImpact = trend * regulationFactor * 0.20
        const campaignImpact = trend * campaignFactor * 0.10
        return Math.max(0, trend - priceImpact - regulationImpact - campaignImpact)
      })
      
      const uncertaintyBand = {
        upper: predictedEmissions.map(e => e * 1.15),
        lower: predictedEmissions.map(e => e * 0.85)
      }
      
      const avgReduction = ((predictedEmissions[0] - predictedEmissions[predictedEmissions.length - 1]) / predictedEmissions[0]) * 100
      const riskLevel = avgReduction > 15 ? 'low' : avgReduction > 10 ? 'medium' : 'high'
      
      const opportunities: string[] = []
      const risks: string[] = []
      
      if (scenario.price > 60) {
        opportunities.push('Yüksek karbon fiyatlandırması ile %15-20 ek emisyon azalması bekleniyor')
      } else if (scenario.price < 40) {
        risks.push('Düşük karbon fiyatlandırması emisyon azalmasını yavaşlatabilir')
      }
      
      if (scenario.regulation > 60) {
        opportunities.push('Sıkı regülasyonlar ile %20-25 hızlı iyileştirme mümkün')
      } else if (scenario.regulation < 40) {
        risks.push('Gevşek regülasyonlar hedefe ulaşmayı zorlaştırabilir')
      }
      
      if (scenario.campaign > 60) {
        opportunities.push('Aktif kampanyalar ile farkındalık artışı ve %10-15 ek azalma')
      } else if (scenario.campaign < 40) {
        risks.push('Yetersiz kampanya ile motivasyon düşebilir')
      }
      
      setSimulation({
        predictedEmissions,
        uncertaintyBand,
        riskLevel,
        opportunities: opportunities.length > 0 ? opportunities : ['Mevcut trend devam ediyor'],
        risks: risks.length > 0 ? risks : ['Önemli risk görülmüyor']
      })
      setSimulating(false)
    }, 1000)
  }

  const chartData = simulation ? {
    labels: ['1. Ay', '2. Ay', '3. Ay', '4. Ay', '5. Ay', '6. Ay', '7. Ay'],
    datasets: [
      {
        label: 'Belirsizlik Üst Bandı',
        data: simulation.uncertaintyBand.upper,
        borderColor: 'rgba(99, 102, 241, 0.3)',
        backgroundColor: 'rgba(99, 102, 241, 0.1)',
        fill: '+1',
        pointRadius: 0,
        borderWidth: 1,
      },
      {
        label: 'Tahmini Emisyon',
        data: simulation.predictedEmissions,
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: false,
        tension: 0.4,
        borderWidth: 3,
        pointRadius: 5,
      },
      {
        label: 'Belirsizlik Alt Bandı',
        data: simulation.uncertaintyBand.lower,
        borderColor: 'rgba(99, 102, 241, 0.3)',
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        fill: false,
        pointRadius: 0,
        borderWidth: 1,
      },
    ],
  } : null

  return (
    <div className="space-y-6 fade-in">
      {/* Header */}
      <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-purple-900/20 dark:to-pink-900/20">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg glow">
            <Zap className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
              What-If Gelecek Simülatörü
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Senaryo analizi ve gelecek tahminleri - Farklı parametrelerle sonuçları görün
            </p>
          </div>
        </div>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Price Slider */}
        <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Karbon Fiyatlandırması</h3>
            </div>
            <span className="text-lg font-bold text-emerald-600">{scenario.price}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={scenario.price}
            onChange={(e) => setScenario({ ...scenario, price: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-emerald-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-2">
            <span>Düşük</span>
            <span>Yüksek</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-3">
            {scenario.price > 60 ? 'Yüksek fiyatlandırma emisyonları azaltır' :
             scenario.price < 40 ? 'Düşük fiyatlandırma teşvikleri azaltır' :
             'Orta seviye fiyatlandırma'}
          </p>
        </div>

        {/* Regulation Slider */}
        <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-600" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Regülasyon Sıkılığı</h3>
            </div>
            <span className="text-lg font-bold text-blue-600">{scenario.regulation}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={scenario.regulation}
            onChange={(e) => setScenario({ ...scenario, regulation: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-2">
            <span>Gevşek</span>
            <span>Sıkı</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-3">
            {scenario.regulation > 60 ? 'Sıkı regülasyonlar hızlı iyileştirme sağlar' :
             scenario.regulation < 40 ? 'Gevşek regülasyonlar yavaş ilerleme' :
             'Orta seviye regülasyon'}
          </p>
        </div>

        {/* Campaign Slider */}
        <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              <h3 className="font-bold text-slate-800 dark:text-slate-200">Kampanya Aktivitesi</h3>
            </div>
            <span className="text-lg font-bold text-purple-600">{scenario.campaign}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={scenario.campaign}
            onChange={(e) => setScenario({ ...scenario, campaign: parseInt(e.target.value) })}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-500"
          />
          <div className="flex justify-between text-xs text-slate-500 mt-2">
            <span>Düşük</span>
            <span>Yüksek</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-3">
            {scenario.campaign > 60 ? 'Aktif kampanyalar farkındalığı artırır' :
             scenario.campaign < 40 ? 'Yetersiz kampanya motivasyonu düşürür' :
             'Orta seviye kampanya'}
          </p>
        </div>
      </div>

      {/* Simulate Button */}
      <div className="flex justify-center">
        <button
          onClick={runSimulation}
          disabled={simulating}
          className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-bold text-lg hover:shadow-xl transition-all disabled:opacity-50 flex items-center gap-3"
        >
          {simulating ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Simülasyon Çalışıyor...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5" />
              <span>Simülasyonu Çalıştır</span>
            </>
          )}
        </button>
      </div>

      {/* Results */}
      {simulation && chartData && (
        <>
          {/* Chart */}
          <div className="glass p-6 rounded-2xl border border-slate-200/50 dark:border-slate-700/50">
            <h2 className="text-lg font-bold mb-4 text-slate-800 dark:text-slate-200">
              7 Aylık Tahmini Emisyon Trendi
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
                      beginAtZero: false,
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

          {/* Risk & Opportunities */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Risks */}
            <div className="glass p-6 rounded-2xl border border-red-200/50 dark:border-red-900/30 bg-gradient-to-br from-red-50/50 to-orange-50/50 dark:from-red-900/20 dark:to-orange-900/20">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-6 h-6 text-red-600" />
                <h3 className="text-lg font-bold text-red-800 dark:text-red-300">
                  Riskler & Tehditler
                </h3>
                <span className={`ml-auto px-3 py-1 rounded-full text-xs font-medium ${
                  simulation.riskLevel === 'high' ? 'bg-red-500 text-white' :
                  simulation.riskLevel === 'medium' ? 'bg-amber-500 text-white' :
                  'bg-emerald-500 text-white'
                }`}>
                  {simulation.riskLevel === 'high' ? 'Yüksek Risk' :
                   simulation.riskLevel === 'medium' ? 'Orta Risk' :
                   'Düşük Risk'}
                </span>
              </div>
              <ul className="space-y-2">
                {simulation.risks.map((risk, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                    <span className="text-red-600 mt-1">•</span>
                    <span>{risk}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Opportunities */}
            <div className="glass p-6 rounded-2xl border border-emerald-200/50 dark:border-emerald-900/30 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-900/20 dark:to-teal-900/20">
              <div className="flex items-center gap-3 mb-4">
                <Target className="w-6 h-6 text-emerald-600" />
                <h3 className="text-lg font-bold text-emerald-800 dark:text-emerald-300">
                  Fırsatlar & Potansiyel
                </h3>
              </div>
              <ul className="space-y-2">
                {simulation.opportunities.map((opp, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-700 dark:text-slate-300">
                    <span className="text-emerald-600 mt-1">✓</span>
                    <span>{opp}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* AI Comment */}
          <div className="glass p-6 rounded-2xl border border-indigo-200/50 dark:border-indigo-900/30 bg-gradient-to-br from-indigo-50/50 to-purple-50/50 dark:from-indigo-900/20 dark:to-purple-900/20">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white shadow-lg flex-shrink-0">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-indigo-800 dark:text-indigo-300 mb-2">
                  AI Senaryo Yorumu
                </h3>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                  {simulation.riskLevel === 'low' 
                    ? `Bu senaryo altında emisyon azalma hedeflerine ulaşmak mümkün görünüyor. Belirlenen parametrelerle 7 ay içinde önemli bir iyileştirme bekleniyor. Belirsizlik bandı dar olduğundan tahminler güvenilir.`
                    : simulation.riskLevel === 'medium'
                    ? `Bu senaryo altında hedeflere ulaşmak mümkün ancak dikkatli izleme gerekiyor. Belirsizlik bandı geniş olduğundan ek önlemler alınması önerilir.`
                    : `Bu senaryo altında hedeflere ulaşmak zor görünüyor. Parametrelerin gözden geçirilmesi ve daha agresif stratejiler belirlenmesi gerekiyor.`
                  }
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}



