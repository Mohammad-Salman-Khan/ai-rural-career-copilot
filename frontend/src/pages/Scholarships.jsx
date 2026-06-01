import { useState, useEffect } from 'react'
import { GraduationCap, Search, ExternalLink, Filter, Loader2, DollarSign, Calendar } from 'lucide-react'
import toast from 'react-hot-toast'
import { scholarshipsAPI } from '../services/api'

export default function Scholarships() {
  const [scholarships, setScholarships] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showEligibility, setShowEligibility] = useState(false)
  const [eligibilityForm, setEligibilityForm] = useState({
    percentage: '', family_income: '', branch: '', year: '',
  })
  const [eligibleScholarships, setEligibleScholarships] = useState([])

  useEffect(() => {
    fetchScholarships()
  }, [])

  const fetchScholarships = async (params = {}) => {
    setLoading(true)
    try {
      const res = await scholarshipsAPI.list(params)
      setScholarships(res.data)
    } catch {
      toast.error('Failed to load scholarships')
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = () => {
    fetchScholarships({ search })
  }

  const handleEligibilityCheck = async (e) => {
    e.preventDefault()
    try {
      const data = {
        percentage: parseFloat(eligibilityForm.percentage),
        family_income: parseFloat(eligibilityForm.family_income),
        branch: eligibilityForm.branch,
        year: parseInt(eligibilityForm.year),
      }
      const res = await scholarshipsAPI.checkEligibility(data)
      setEligibleScholarships(res.data)
      toast.success(`Found ${res.data.length} eligible scholarships!`)
    } catch {
      toast.error('Check failed')
    }
  }

  const isExpired = (deadline) => {
    if (!deadline) return false
    return new Date(deadline) < new Date()
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
          <GraduationCap className="w-8 h-8 text-primary-600" />
          <span>Scholarship Explorer</span>
        </h1>
        <p className="text-gray-500 mt-1">Find and apply for scholarships</p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
          <input className="input-field pl-10" placeholder="Search scholarships..."
            value={search} onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()} />
        </div>
        <button onClick={handleSearch} className="btn-primary">Search</button>
        <button onClick={() => setShowEligibility(!showEligibility)}
          className="btn-outline flex items-center space-x-2">
          <Filter className="w-4 h-4" /><span>Check Eligibility</span>
        </button>
      </div>

      {showEligibility && (
        <div className="card">
          <h3 className="font-semibold mb-4">Check Your Eligibility</h3>
          <form onSubmit={handleEligibilityCheck} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Percentage/CGPA</label>
              <input type="number" step="0.1" className="input-field" value={eligibilityForm.percentage}
                onChange={(e) => setEligibilityForm({ ...eligibilityForm, percentage: e.target.value })} required />
            </div>
            <div>
              <label className="label">Annual Family Income (₹)</label>
              <input type="number" className="input-field" value={eligibilityForm.family_income}
                onChange={(e) => setEligibilityForm({ ...eligibilityForm, family_income: e.target.value })} required />
            </div>
            <div>
              <label className="label">Branch</label>
              <select className="input-field" value={eligibilityForm.branch}
                onChange={(e) => setEligibilityForm({ ...eligibilityForm, branch: e.target.value })} required>
                <option value="">Select branch</option>
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="ME">Mechanical</option>
                <option value="CE">Civil</option>
              </select>
            </div>
            <div>
              <label className="label">Year</label>
              <select className="input-field" value={eligibilityForm.year}
                onChange={(e) => setEligibilityForm({ ...eligibilityForm, year: e.target.value })} required>
                <option value="">Select year</option>
                {[1, 2, 3, 4].map((y) => <option key={y} value={y}>{y}th Year</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary">Check Eligibility</button>
            </div>
          </form>

          {eligibleScholarships.length > 0 && (
            <div className="mt-6">
              <h4 className="font-semibold mb-3">Eligible Scholarships ({eligibleScholarships.length})</h4>
              <div className="space-y-3">
                {eligibleScholarships.map((s) => (
                  <div key={s.id} className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center justify-between">
                      <div>
                        <h5 className="font-medium text-green-900">{s.name}</h5>
                        <p className="text-sm text-green-700">{s.provider}</p>
                      </div>
                      {s.amount && <span className="text-lg font-bold text-green-700">{s.amount}</span>}
                    </div>
                    {s.apply_url && (
                      <a href={s.apply_url} target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center space-x-1 text-sm text-primary-600 mt-2">
                        <ExternalLink className="w-3 h-3" /><span>Apply Now</span>
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {scholarships.map((s) => (
            <div key={s.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-semibold">{s.name}</h3>
                  <p className="text-sm text-gray-500">{s.provider}</p>
                </div>
                {s.is_government && <span className="badge-info text-xs">Government</span>}
              </div>

              <p className="text-sm text-gray-600 mb-4 line-clamp-2">{s.description}</p>

              <div className="space-y-2 text-sm mb-4">
                {s.amount && (
                  <p className="flex items-center space-x-2">
                    <DollarSign className="w-4 h-4 text-green-500" />
                    <span className="font-medium">{s.amount}</span>
                  </p>
                )}
                {s.application_deadline && (
                  <p className={`flex items-center space-x-2 ${isExpired(s.application_deadline) ? 'text-red-500' : 'text-gray-600'}`}>
                    <Calendar className="w-4 h-4" />
                    <span>Deadline: {new Date(s.application_deadline).toLocaleDateString()}</span>
                    {isExpired(s.application_deadline) && <span className="badge-danger text-xs">Expired</span>}
                  </p>
                )}
                {s.eligibility_criteria && <p className="text-xs text-gray-400">{s.eligibility_criteria}</p>}
              </div>

              {s.apply_url && !isExpired(s.application_deadline) && (
                <a href={s.apply_url} target="_blank" rel="noopener noreferrer"
                  className="btn-primary text-sm py-1.5 px-4 inline-flex items-center space-x-2">
                  <ExternalLink className="w-3 h-3" /><span>Apply</span>
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {!loading && scholarships.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <GraduationCap className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-lg">No scholarships found</p>
          <p className="text-sm">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  )
}
