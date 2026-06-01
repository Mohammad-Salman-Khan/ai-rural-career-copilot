import { useState, useEffect } from 'react'
import { FileText, Plus, Trash2, Download, Shield, Loader2, Eye } from 'lucide-react'
import toast from 'react-hot-toast'
import { resumesAPI } from '../services/api'

export default function Resume() {
  const [resumes, setResumes] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: 'My Resume',
    template_id: 'modern',
    personal_info: { full_name: '', email: '', phone: '', linkedin: '', github: '', address: '' },
    education: [],
    experience: [],
    projects: [],
    skills_list: [],
    certifications: [],
    achievements: [],
  })

  useEffect(() => {
    fetchResumes()
  }, [])

  const fetchResumes = async () => {
    try {
      const res = await resumesAPI.list()
      setResumes(res.data)
    } catch {
      toast.error('Failed to load resumes')
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = async () => {
    try {
      const res = await resumesAPI.create(form)
      setResumes([res.data, ...resumes])
      setSelected(res.data)
      setShowForm(false)
      toast.success('Resume created!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Creation failed')
    }
  }

  const handleDelete = async (id) => {
    try {
      await resumesAPI.delete(id)
      setResumes(resumes.filter((r) => r.id !== id))
      if (selected?.id === id) setSelected(null)
      toast.success('Resume deleted')
    } catch {
      toast.error('Delete failed')
    }
  }

  const handleCheckATS = async (id) => {
    try {
      const res = await resumesAPI.checkATS(id)
      setResumes(resumes.map((r) => r.id === id ? { ...r, ats_score: res.data.ats_score, ats_feedback: res.data.feedback } : r))
      toast.success(`ATS Score: ${res.data.ats_score}/100`)
    } catch {
      toast.error('ATS check failed')
    }
  }

  const handleExportPDF = async (resume) => {
    toast.success('PDF export feature coming soon!')
  }

  const addEducation = () => {
    setForm({
      ...form,
      education: [...form.education, { institution: '', degree: '', field: '', start_year: '', end_year: '', percentage: '' }],
    })
  }

  const addExperience = () => {
    setForm({
      ...form,
      experience: [...form.experience, { company: '', role: '', start_date: '', end_date: '', description: '' }],
    })
  }

  const addProject = () => {
    setForm({
      ...form,
      projects: [...form.projects, { name: '', description: '', technologies: '', link: '' }],
    })
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
            <FileText className="w-8 h-8 text-primary-600" />
            <span>Resume Builder</span>
          </h1>
          <p className="text-gray-500 mt-1">Create, edit, and export professional resumes</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center space-x-2">
          <Plus className="w-4 h-4" /><span>New Resume</span>
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Create New Resume</h2>
          <div className="space-y-6">
            <div>
              <label className="label">Resume Title</label>
              <input className="input-field" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div>
              <label className="label">Template</label>
              <select className="input-field" value={form.template_id} onChange={(e) => setForm({ ...form, template_id: e.target.value })}>
                <option value="modern">Modern</option>
                <option value="classic">Classic</option>
                <option value="minimal">Minimal</option>
                <option value="professional">Professional</option>
              </select>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-medium mb-3">Personal Info</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input className="input-field" placeholder="Full Name" value={form.personal_info.full_name}
                  onChange={(e) => setForm({ ...form, personal_info: { ...form.personal_info, full_name: e.target.value } })} />
                <input className="input-field" placeholder="Email" value={form.personal_info.email}
                  onChange={(e) => setForm({ ...form, personal_info: { ...form.personal_info, email: e.target.value } })} />
                <input className="input-field" placeholder="Phone" value={form.personal_info.phone}
                  onChange={(e) => setForm({ ...form, personal_info: { ...form.personal_info, phone: e.target.value } })} />
                <input className="input-field" placeholder="LinkedIn URL" value={form.personal_info.linkedin}
                  onChange={(e) => setForm({ ...form, personal_info: { ...form.personal_info, linkedin: e.target.value } })} />
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Education</h3>
                <button type="button" onClick={addEducation} className="btn-outline text-sm py-1 px-3">+ Add</button>
              </div>
              {form.education.map((edu, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3 p-3 bg-gray-50 rounded-lg">
                  <input className="input-field" placeholder="Institution" value={edu.institution}
                    onChange={(e) => { const ed = [...form.education]; ed[idx].institution = e.target.value; setForm({ ...form, education: ed }) }} />
                  <input className="input-field" placeholder="Degree" value={edu.degree}
                    onChange={(e) => { const ed = [...form.education]; ed[idx].degree = e.target.value; setForm({ ...form, education: ed }) }} />
                  <input className="input-field" placeholder="Percentage/CGPA" value={edu.percentage}
                    onChange={(e) => { const ed = [...form.education]; ed[idx].percentage = e.target.value; setForm({ ...form, education: ed }) }} />
                </div>
              ))}
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Experience</h3>
                <button type="button" onClick={addExperience} className="btn-outline text-sm py-1 px-3">+ Add</button>
              </div>
              {form.experience.map((exp, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3 p-3 bg-gray-50 rounded-lg">
                  <input className="input-field" placeholder="Company" value={exp.company}
                    onChange={(e) => { const ex = [...form.experience]; ex[idx].company = e.target.value; setForm({ ...form, experience: ex }) }} />
                  <input className="input-field" placeholder="Role" value={exp.role}
                    onChange={(e) => { const ex = [...form.experience]; ex[idx].role = e.target.value; setForm({ ...form, experience: ex }) }} />
                  <input className="input-field md:col-span-2" placeholder="Description" value={exp.description}
                    onChange={(e) => { const ex = [...form.experience]; ex[idx].description = e.target.value; setForm({ ...form, experience: ex }) }} />
                </div>
              ))}
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Projects</h3>
                <button type="button" onClick={addProject} className="btn-outline text-sm py-1 px-3">+ Add</button>
              </div>
              {form.projects.map((proj, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3 p-3 bg-gray-50 rounded-lg">
                  <input className="input-field" placeholder="Project Name" value={proj.name}
                    onChange={(e) => { const pr = [...form.projects]; pr[idx].name = e.target.value; setForm({ ...form, projects: pr }) }} />
                  <input className="input-field" placeholder="Technologies" value={proj.technologies}
                    onChange={(e) => { const pr = [...form.projects]; pr[idx].technologies = e.target.value; setForm({ ...form, projects: pr }) }} />
                  <input className="input-field md:col-span-2" placeholder="Description" value={proj.description}
                    onChange={(e) => { const pr = [...form.projects]; pr[idx].description = e.target.value; setForm({ ...form, projects: pr }) }} />
                </div>
              ))}
            </div>

            <div>
              <label className="label">Skills (comma separated)</label>
              <input className="input-field" placeholder="Python, React, SQL"
                value={form.skills_list.join(', ')}
                onChange={(e) => setForm({ ...form, skills_list: e.target.value.split(',').map((s) => s.trim()) })} />
            </div>

            <div className="flex justify-end space-x-3">
              <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleCreate} className="btn-primary">Create Resume</button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-8"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {resumes.map((resume) => (
            <div key={resume.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <FileText className="w-5 h-5 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold">{resume.title}</h3>
                    <p className="text-sm text-gray-500">Template: {resume.template_id}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <span className={`badge ${resume.ats_score >= 70 ? 'badge-success' : resume.ats_score >= 40 ? 'badge-warning' : 'badge-danger'}`}>
                    ATS: {resume.ats_score}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-1 mb-4">
                {resume.skills_list?.slice(0, 5).map((skill, i) => (
                  <span key={i} className="badge-info text-xs">{skill}</span>
                ))}
                {resume.skills_list?.length > 5 && <span className="badge-info text-xs">+{resume.skills_list.length - 5}</span>}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex space-x-2">
                  <button onClick={() => handleCheckATS(resume.id)} className="btn-outline text-sm py-1.5 px-3 flex items-center space-x-1">
                    <Shield className="w-3 h-3" /><span>ATS</span>
                  </button>
                  <button onClick={() => handleExportPDF(resume)} className="btn-outline text-sm py-1.5 px-3 flex items-center space-x-1">
                    <Download className="w-3 h-3" /><span>PDF</span>
                  </button>
                </div>
                <button onClick={() => handleDelete(resume.id)} className="text-red-500 hover:text-red-700 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && resumes.length === 0 && !showForm && (
        <div className="text-center py-12 text-gray-500">
          <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-lg">No resumes yet</p>
          <p className="text-sm">Create your first resume to get started</p>
        </div>
      )}
    </div>
  )
}
