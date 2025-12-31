'use client'

import { useState, useEffect } from 'react'
import { Settings, Key, Save, CheckCircle, AlertCircle } from 'lucide-react'

export default function Profile() {
  const [apiKey, setApiKey] = useState('')
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    // Load saved API key from localStorage
    const savedKey = localStorage.getItem('gemini_api_key') || ''
    setApiKey(savedKey)
  }, [])

  const handleSave = async () => {
    try {
      setError('')
      setSaved(false)
      
      // Save to backend
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const response = await fetch(`${apiUrl}/api/settings/gemini-key`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ api_key: apiKey }),
      })

      if (response.ok) {
        localStorage.setItem('gemini_api_key', apiKey)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      } else {
        // LocalStorage'a kaydet (backend yoksa)
        localStorage.setItem('gemini_api_key', apiKey)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch (err) {
      // LocalStorage'a kaydet (backend yoksa)
      localStorage.setItem('gemini_api_key', apiKey)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
  }

  return (
    <div className="space-y-6 fade-in max-w-4xl">
      <div className="glass p-6 rounded-2xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-full bg-brand-500 flex items-center justify-center text-white">
            <Settings className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Profil & Ayarlar</h2>
            <p className="text-sm text-slate-500">Sistem ayarlarınızı yönetin</p>
          </div>
        </div>

        {/* User Info */}
        <div className="mb-8 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-brand-500 flex items-center justify-center text-white text-xl font-bold">
              A
            </div>
            <div>
              <h3 className="font-bold text-lg">Sistem Yöneticisi</h3>
              <p className="text-sm text-slate-500">admin@greentrack.com</p>
            </div>
          </div>
        </div>

        {/* Gemini API Settings */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Key className="w-5 h-5 text-brand-500" />
            <h3 className="text-lg font-bold">Gemini AI API Ayarları</h3>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Google Gemini API Anahtarı
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="AI Studio'dan aldığınız API anahtarını buraya girin"
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500 outline-none"
            />
            <p className="text-xs text-slate-500">
              API anahtarı olmadan sistem simülasyon modunda çalışır. 
              <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-brand-600 hover:underline ml-1">
                API anahtarı almak için tıklayın
              </a>
            </p>
          </div>

          {saved && (
            <div className="flex items-center gap-2 text-green-600 bg-green-50 dark:bg-green-900/20 p-3 rounded-lg">
              <CheckCircle className="w-5 h-5" />
              <span>Ayarlar başarıyla kaydedildi!</span>
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 text-red-600 bg-red-50 dark:bg-red-900/20 p-3 rounded-lg">
              <AlertCircle className="w-5 h-5" />
              <span>{error}</span>
            </div>
          )}

          <button
            onClick={handleSave}
            className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-3 rounded-xl font-bold flex items-center gap-2 transition shadow-lg shadow-brand-500/30"
          >
            <Save className="w-5 h-5" />
            Ayarları Kaydet
          </button>
        </div>

        {/* System Info */}
        <div className="mt-8 pt-8 border-t border-slate-200 dark:border-slate-700">
          <h3 className="text-lg font-bold mb-4">Sistem Bilgileri</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-slate-500">Versiyon:</span>
              <span className="ml-2 font-medium">2.0.0</span>
            </div>
            <div>
              <span className="text-slate-500">Durum:</span>
              <span className="ml-2 font-medium text-green-600">Aktif</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

