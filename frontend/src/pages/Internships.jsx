import { useState, useEffect } from 'react'
import { Briefcase, Plus, Search, ExternalLink, Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { internshipsAPI } from '../services/api'

const statusColors = {
  saved: 'badge-info',
  applied: 'badge-warning',
  under_review: 'badge-warning',
  interview: 'badge-info',
  offered: 'badge-success',
  rejected: 'badge-danger',
  accepted: 'badge-success',
}

export default function Internships() {
  const [internships, setInternships] = useState([])
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [tab, setTab] = useState('saved')
  const [form, setForm] = useState({
    company_name: '', role: '', description: '', location: '',
    is_remote: false, stipend: '', duration: '', apply_url: '', tags: '',
  })

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [internsRes, appsRes] = await Promise.all([internshipsAPI.list(), internshipsAPI.getApplications()])
      setInternships(internsRes.data)
      setApplications(appsRes.data)
    } catch {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    try {
      const res = await internshipsAPI.create(form)
      setInternships([res.data, ...internships])
      setShowForm(false)
      setForm({ company_name: '', role: '', description: '', location: '', is_remote: false, stipend: '', duration: '', apply_url: '', tags: '' })
      toast.success('Internship added!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed')
    }
  }

  const handleApply = async (internshipId) => {
    try {
      const res = await internshipsAPI.createApplication({ internship_id: internshipId })
      setApplications([res.data, ...applications])
      toast.success('Application saved!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed')
    }
  }

  const handleUpdateStatus = async (appId, status) => {
    try {
      const res = await internshipsAPI.updateApplication(appId, { status })
      setApplications(applications.map((a) => a.id === appId ? res.data : a))
      toast.success(`Status updated to ${status}`)
    } catch {
      toast.error('Update failed')
    }
  }

  const filteredInternships = internships.filter((i) =>
    i.company_name.toLowerCase().includes(search.toLowerCase()) ||
    i.role.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
            <Briefcase className="w-8 h-8 text-primary-600" />
            <span>Internship Finder</span>
          </h1>
          <p className="text-gray-500 mt-1">Track and manage your internship applications</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center space-x-2">
          <Plus className="w-4 h-4" /><span>Add Internship</span>
        </button>
      </div>

      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 w-fit">
        {['saved', 'applications'].map((t) => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${tab === t ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'saved' ? 'Saved Internships' : 'My Applications'}
          </button>
        ))}
      </div>

      {showForm && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Add Internship</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Company *</label>
                <input className="input-field" required value={form.company_name}
                  onChange={(e) => setForm({ ...form, company_name: e.target.value })} />
              </div>
              <div>
                <label className="label">Role *</label>
                <input className="input-field" required value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })} />
              </div>
              <div>
                <label className="label">Location</label>
                <input className="input-field" value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div>
                <label className="label">Stipend</label>
                <input className="input-field" placeholder="e.g. ₹15,000/mo" value={form.stipend}
                  onChange={(e) => setForm({ ...form, stipend: e.target.value })} />
              </div>
              <div>
                <label className="label">Duration</label>
                <input className="input-field" placeholder="e.g. 3 months" value={form.duration}
                  onChange={(e) => setForm({ ...form, duration: e.target.value })} />
              </div>
              <div>
                <label className="label">Apply URL</label>
                <input className="input-field" value={form.apply_url}
                  onChange={(e) => setForm({ ...form, apply_url: e.target.value })} />
              </div>
            </div>
            <div>
              <label className="label">Tags</label>
              <input className="input-field" placeholder="tech, ai, remote" value={form.tags}
                onChange={(e) => setForm({ ...form, tags: e.target.value })} />
            </div>
            <div className="flex items-center space-x-2">
              <input type="checkbox" checked={form.is_remote}
                onChange={(e) => setForm({ ...form, is_remote: e.target.checked })} />
              <label className="text-sm">Remote Opportunity</label>
            </div>
            <div className="flex justify-end space-x-3">
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Add</button>
            </div>
          </form>
        </div>
      )}

      {tab === 'saved' && (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input className="input-field pl-10" placeholder="Search internships..." value={search}
              onChange={(e) => setSearch(e.target.value)} />
          </div>

          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredInternships.map((internship) => (
                <div key={internship.id} className="card">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold">{internship.role}</h3>
                      <p className="text-sm text-gray-500">{internship.company_name}</p>
                    </div>
                    {internship.is_remote && <span className="badge-success text-xs">Remote</span>}
                  </div>
                  <div className="space-y-2 text-sm text-gray-600 mb-4">
                    {internship.location && <p>📍 {internship.location}</p>}
                    {internship.stipend && <p>💰 {internship.stipend}</p>}
                    {internship.duration && <p>⏱ {internship.duration}</p>}
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex space-x-2">
                      {internship.apply_url && (
                        <a href={internship.apply_url} target="_blank" rel="noopener noreferrer"
                          className="btn-outline text-sm py-1.5 px-3 flex items-center space-x-1">
                          <ExternalLink className="w-3 h-3" /><span>Apply</span>
                        </a>
                      )}
                      <button onClick={() => handleApply(internship.id)}
                        className="btn-primary text-sm py-1.5 px-3">Track</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'applications' && (
        <div className="space-y-4">
          {applications.map((app) => (
            <div key={app.id} className="card">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{app.internship?.role || 'Internship'}</h3>
                  <p className="text-sm text-gray-500">{app.internship?.company_name}</p>
                </div>
                <div className="flex items-center space-x-3">
                  <select className="text-sm border rounded-md px-2 py-1"
                    value={app.status} onChange={(e) => handleUpdateStatus(app.id, e.target.value)}>
                    <option value="saved">Saved</option>
                    <option value="applied">Applied</option>
                    <option value="under_review">Under Review</option>
                    <option value="interview">Interview</option>
                    <option value="offered">Offered</option>
                    <option value="rejected">Rejected</option>
                    <option value="accepted">Accepted</option>
                  </select>
                  <span className={`badge ${statusColors[app.status] || 'badge-info'}`}>{app.status.replace('_', ' ')}</span>
                </div>
              </div>
              <div className="flex items-center space-x-4 mt-2 text-xs text-gray-400">
                <span className="flex items-center space-x-1"><Clock className="w-3 h-3" />
                  <span>{app.applied_date ? new Date(app.applied_date).toLocaleDateString() : 'Not applied'}</span>
                </span>
              </div>
            </div>
          ))}
          {applications.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>No applications yet</p>
              <p className="text-sm">Save internships to start tracking</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
