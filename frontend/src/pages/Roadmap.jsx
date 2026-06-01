import { useState, useEffect } from 'react'
import { Route, Loader2, ChevronDown, ChevronUp, ExternalLink, Calendar, Target } from 'lucide-react'
import toast from 'react-hot-toast'
import { roadmapsAPI } from '../services/api'

export default function Roadmap() {
  const [roadmaps, setRoadmaps] = useState([])
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const [form, setForm] = useState({
    branch: '',
    year_of_study: '',
    skills: '',
    interests: '',
  })
  const [errors, setErrors] = useState({})

  useEffect(() => {
    fetchRoadmaps()
  }, [])

  const fetchRoadmaps = async () => {
    setLoading(true)
    try {
      const res = await roadmapsAPI.list()
      setRoadmaps(res.data)
    } catch {
      toast.error('Failed to load roadmaps')
    } finally {
      setLoading(false)
    }
  }

  const validate = () => {
    const errs = {}
    if (!form.branch) errs.branch = 'Branch is required'
    if (!form.year_of_study) errs.year_of_study = 'Year is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleGenerate = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setGenerating(true)
    try {
      const data = { ...form, year_of_study: parseInt(form.year_of_study) }
      const res = await roadmapsAPI.generate(data)
      setRoadmaps([res.data, ...roadmaps])
      toast.success('Roadmap generated!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await roadmapsAPI.delete(id)
      setRoadmaps(roadmaps.filter((r) => r.id !== id))
      toast.success('Roadmap deleted')
    } catch {
      toast.error('Delete failed')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
          <Route className="w-8 h-8 text-primary-600" />
          <span>Career Roadmap Generator</span>
        </h1>
        <p className="text-gray-500 mt-1">Get a personalized 6-month career roadmap</p>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Generate New Roadmap</h2>
        <form onSubmit={handleGenerate} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Branch / Major *</label>
              <select
                className={`input-field ${errors.branch ? 'border-red-500' : ''}`}
                value={form.branch}
                onChange={(e) => setForm({ ...form, branch: e.target.value })}
              >
                <option value="">Select branch</option>
                <option value="CSE">Computer Science & Engineering</option>
                <option value="IT">Information Technology</option>
                <option value="ECE">Electronics & Communication</option>
                <option value="EEE">Electrical & Electronics</option>
                <option value="ME">Mechanical Engineering</option>
                <option value="CE">Civil Engineering</option>
                <option value="OTHER">Other</option>
              </select>
              {errors.branch && <p className="text-red-500 text-xs mt-1">{errors.branch}</p>}
            </div>
            <div>
              <label className="label">Year of Study *</label>
              <select
                className={`input-field ${errors.year_of_study ? 'border-red-500' : ''}`}
                value={form.year_of_study}
                onChange={(e) => setForm({ ...form, year_of_study: e.target.value })}
              >
                <option value="">Select year</option>
                {[1, 2, 3, 4, 5].map((y) => <option key={y} value={y}>{y}th Year</option>)}
              </select>
              {errors.year_of_study && <p className="text-red-500 text-xs mt-1">{errors.year_of_study}</p>}
            </div>
          </div>
          <div>
            <label className="label">Current Skills</label>
            <input className="input-field" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="Python, Java, C++" />
          </div>
          <div>
            <label className="label">Interests</label>
            <input className="input-field" value={form.interests} onChange={(e) => setForm({ ...form, interests: e.target.value })} placeholder="Web Dev, AI, Data Science" />
          </div>
          <button type="submit" disabled={generating} className="btn-primary">
            {generating ? <Loader2 className="w-4 h-4 animate-spin inline mr-2" /> : null}
            {generating ? 'Generating...' : 'Generate Roadmap'}
          </button>
        </form>
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <Loader2 className="w-8 h-8 animate-spin text-primary-600" />
        </div>
      )}

      {roadmaps.map((roadmap) => (
        <div key={roadmap.id} className="card">
          <div
            className="flex items-center justify-between cursor-pointer"
            onClick={() => setExpanded(expanded === roadmap.id ? null : roadmap.id)}
          >
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Route className="w-5 h-5 text-primary-600" />
              </div>
              <div>
                <h3 className="font-semibold">{roadmap.title}</h3>
                <p className="text-sm text-gray-500">
                  {roadmap.branch} - Year {roadmap.year_of_study} | {new Date(roadmap.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button onClick={(e) => { e.stopPropagation(); handleDelete(roadmap.id) }} className="text-red-500 hover:text-red-700 text-sm">Delete</button>
              {expanded === roadmap.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </div>
          </div>

          {expanded === roadmap.id && (
            <div className="mt-6 space-y-6">
              <p className="text-gray-600">{roadmap.roadmap_data?.summary}</p>

              <div className="space-y-4">
                <h4 className="font-semibold flex items-center space-x-2">
                  <Calendar className="w-4 h-4 text-primary-600" />
                  <span>Monthly Milestones</span>
                </h4>
                {roadmap.roadmap_data?.map?.((month, idx) => (
                  <div key={idx} className="border-l-4 border-primary-500 pl-4 py-2">
                    <div className="flex items-center justify-between">
                      <h5 className="font-medium">Month {month.month}: {month.title}</h5>
                      <span className="text-xs text-gray-400">{month.start_date} - {month.end_date}</span>
                    </div>
                    <p className="text-sm text-gray-500">{month.focus}</p>
                    <ul className="mt-2 space-y-1">
                      {month.tasks?.map((task, i) => (
                        <li key={i} className="text-sm text-gray-600 flex items-start space-x-2">
                          <span className="text-primary-500 mt-0.5">•</span>
                          <span>{task}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              {roadmap.career_recommendations?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3 flex items-center space-x-2">
                    <Target className="w-4 h-4 text-primary-600" />
                    <span>Career Recommendations</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {roadmap.career_recommendations.map((rec, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-sm">{rec.title}</span>
                        <span className="badge-success">{rec.match_score}% Match</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {roadmap.learning_resources?.length > 0 && (
                <div>
                  <h4 className="font-semibold mb-3 flex items-center space-x-2">
                    <ExternalLink className="w-4 h-4 text-primary-600" />
                    <span>Learning Resources</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {roadmap.learning_resources.map((res, idx) => (
                      <a key={idx} href={res.url} target="_blank" rel="noopener noreferrer"
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <span className="text-sm font-medium">{res.name}</span>
                        <span className={`badge ${res.type === 'free' ? 'badge-success' : 'badge-warning'}`}>{res.type}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}

      {!loading && roadmaps.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <Route className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-lg">No roadmaps yet</p>
          <p className="text-sm">Generate your first career roadmap above</p>
        </div>
      )}
    </div>
  )
}
