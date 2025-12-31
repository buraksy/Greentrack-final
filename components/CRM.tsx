'use client'

import { useEffect, useState } from 'react'
import { getCompanies, createCompany, type Company } from '@/lib/api'
import { Search, Plus, Edit, Building2 } from 'lucide-react'

export default function CRM() {
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sectorFilter, setSectorFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [newCompany, setNewCompany] = useState({ name: '', sector: '' })

  useEffect(() => {
    loadCompanies()
  }, [searchTerm, sectorFilter])

  const loadCompanies = async () => {
    try {
      setLoading(true)
      const data = await getCompanies(0, 100, sectorFilter || undefined, searchTerm || undefined)
      setCompanies(data)
    } catch (error) {
      console.error('Şirketler yüklenirken hata:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await createCompany(newCompany)
      setShowModal(false)
      setNewCompany({ name: '', sector: '' })
      loadCompanies()
    } catch (error) {
      console.error('Şirket eklenirken hata:', error)
      alert('Şirket eklenirken bir hata oluştu')
    }
  }

  const sectors = Array.from(new Set(companies.map((c) => c.sector)))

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

  return (
    <div className="space-y-6 fade-in">
      {/* CRM Controls */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-3 text-slate-400 w-5 h-5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Şirket, sektör ara..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500 outline-none"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-brand-500 outline-none"
          >
            <option value="">Tüm Sektörler</option>
            {sectors.map((sector) => (
              <option key={sector} value={sector}>
                {sector}
              </option>
            ))}
          </select>
          <button
            onClick={() => setShowModal(true)}
            className="bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 rounded-xl shadow-lg shadow-brand-500/30 flex items-center gap-2 transition"
          >
            <Plus className="w-5 h-5" />
            Yeni Şirket
          </button>
        </div>
      </div>

      {/* Companies Table */}
      <div className="glass rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 text-xs uppercase tracking-wider text-slate-500">
                <th className="p-4">Kurum Adı</th>
                <th className="p-4">Sektör</th>
                <th className="p-4 text-center">Kayıt Tarihi</th>
                <th className="p-4 text-right">Aksiyon</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-100 dark:divide-slate-700">
              {companies.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    Şirket bulunamadı
                  </td>
                </tr>
              ) : (
                companies.map((company) => (
                  <tr
                    key={company.id}
                    className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition cursor-pointer group"
                  >
                    <td className="p-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold text-xs">
                        {company.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-700 dark:text-slate-200">{company.name}</div>
                        <div className="text-[10px] text-slate-400">ID: {company.id}</div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-500">
                      <span className="px-2 py-1 rounded text-xs bg-slate-100 dark:bg-slate-700">
                        {company.sector === 'Manufacturing' ? 'Üretim' :
                         company.sector === 'Logistics' ? 'Lojistik' :
                         company.sector === 'Technology' ? 'Teknoloji' :
                         company.sector === 'Retail' ? 'Perakende' :
                         company.sector === 'Energy' ? 'Enerji' : company.sector}
                      </span>
                    </td>
                    <td className="p-4 text-center text-slate-500">
                      {new Date(company.created_at).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="p-4 text-right">
                      <button className="text-slate-400 hover:text-brand-600 px-2">
                        <Edit className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Company Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center">
          <div className="bg-white dark:bg-slate-800 w-full max-w-lg rounded-2xl p-6 shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold">Yeni Şirket Ekle</h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-red-500"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCompany} className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1 text-slate-500">Şirket Adı</label>
                <input
                  type="text"
                  required
                  value={newCompany.name}
                  onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                  className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold mb-1 text-slate-500">Sektör</label>
                <select
                  required
                  value={newCompany.sector}
                  onChange={(e) => setNewCompany({ ...newCompany, sector: e.target.value })}
                  className="w-full p-2 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm"
                >
                  <option value="">Sektör Seçin</option>
                  <option value="Manufacturing">Üretim</option>
                  <option value="Logistics">Lojistik</option>
                  <option value="Technology">Teknoloji</option>
                  <option value="Retail">Perakende</option>
                  <option value="Energy">Enerji</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700 shadow-lg shadow-brand-500/30 transition"
              >
                Şirketi Oluştur
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

