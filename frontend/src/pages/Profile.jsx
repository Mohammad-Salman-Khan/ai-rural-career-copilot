import { useState } from 'react'
import { User, Save } from 'lucide-react'
import toast from 'react-hot-toast'
import { useAuth } from '../context/AuthContext'
import { authAPI } from '../services/api'

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    college_name: user?.college_name || '',
    branch: user?.branch || '',
    year_of_study: user?.year_of_study || '',
    city: user?.city || '',
    state: user?.state || '',
    phone: user?.phone || '',
    bio: user?.bio || '',
    skills: user?.skills || '',
    interests: user?.interests || '',
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const data = { ...form }
      if (data.year_of_study) data.year_of_study = parseInt(data.year_of_study)
      await updateProfile(data)
      toast.success('Profile updated!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Profile Settings</h1>
        <p className="text-gray-500 mt-1">Manage your personal information</p>
      </div>

      <div className="card">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-8 h-8 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user?.full_name || user?.username}</h2>
            <p className="text-gray-500">{user?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input name="full_name" className="input-field" value={form.full_name} onChange={handleChange} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" className="input-field" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
            </div>
            <div>
              <label className="label">College Name</label>
              <input name="college_name" className="input-field" value={form.college_name} onChange={handleChange} placeholder="Your college" />
            </div>
            <div>
              <label className="label">Branch / Major</label>
              <input name="branch" className="input-field" value={form.branch} onChange={handleChange} placeholder="e.g. Computer Science" />
            </div>
            <div>
              <label className="label">Year of Study</label>
              <select name="year_of_study" className="input-field" value={form.year_of_study} onChange={handleChange}>
                <option value="">Select year</option>
                {[1, 2, 3, 4, 5].map((y) => <option key={y} value={y}>{y}th Year</option>)}
              </select>
            </div>
            <div>
              <label className="label">City</label>
              <input name="city" className="input-field" value={form.city} onChange={handleChange} />
            </div>
            <div>
              <label className="label">State</label>
              <input name="state" className="input-field" value={form.state} onChange={handleChange} />
            </div>
          </div>

          <div>
            <label className="label">Bio</label>
            <textarea name="bio" className="input-field" rows={3} value={form.bio} onChange={handleChange} placeholder="Tell us about yourself" />
          </div>

          <div>
            <label className="label">Skills (comma separated)</label>
            <textarea name="skills" className="input-field" rows={2} value={form.skills} onChange={handleChange} placeholder="Python, JavaScript, React, Machine Learning" />
          </div>

          <div>
            <label className="label">Interests (comma separated)</label>
            <textarea name="interests" className="input-field" rows={2} value={form.interests} onChange={handleChange} placeholder="Web Development, AI, Data Science" />
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={loading} className="btn-primary flex items-center space-x-2">
              {loading ? <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white" /> : <Save className="w-4 h-4" />}
              <span>{loading ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
