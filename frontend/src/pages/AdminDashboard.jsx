import { useState, useEffect } from 'react'
import { Shield, Users, FileText, Briefcase, BarChart3, Loader2, CheckCircle, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { adminAPI } from '../services/api'
import { useAuth } from '../context/AuthContext'

export default function AdminDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [dashboardRes, usersRes] = await Promise.all([
        adminAPI.getDashboard(),
        adminAPI.listUsers(0, 20),
      ])
      setData(dashboardRes.data)
      setUsers(usersRes.data)
    } catch {
      toast.error('Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleStatus = async (userId) => {
    try {
      await adminAPI.toggleUserStatus(userId)
      fetchData()
      toast.success('User status toggled')
    } catch {
      toast.error('Failed')
    }
  }

  if (loading) {
    return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary-600" /></div>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
          <Shield className="w-8 h-8 text-primary-600" />
          <span>Admin Dashboard</span>
        </h1>
        <p className="text-gray-500 mt-1">Platform analytics and user management</p>
      </div>

      {data && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="card text-center">
              <Users className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <p className="text-2xl font-bold">{data.total_users}</p>
              <p className="text-sm text-gray-500">Total Users</p>
            </div>
            <div className="card text-center">
              <CheckCircle className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <p className="text-2xl font-bold text-green-600">{data.active_users}</p>
              <p className="text-sm text-gray-500">Active</p>
            </div>
            <div className="card text-center">
              <FileText className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold">{data.total_resumes}</p>
              <p className="text-sm text-gray-500">Resumes</p>
            </div>
            <div className="card text-center">
              <BarChart3 className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <p className="text-2xl font-bold">{data.total_interviews}</p>
              <p className="text-sm text-gray-500">Interviews</p>
            </div>
            <div className="card text-center">
              <Briefcase className="w-8 h-8 text-teal-600 mx-auto mb-2" />
              <p className="text-2xl font-bold">{data.total_internships}</p>
              <p className="text-sm text-gray-500">Internships</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="font-semibold mb-4">Users by Branch</h3>
              {Object.keys(data.users_by_branch || {}).length > 0 ? (
                <div className="space-y-2">
                  {Object.entries(data.users_by_branch).map(([branch, count]) => (
                    <div key={branch} className="flex items-center justify-between">
                      <span className="text-sm">{branch}</span>
                      <div className="flex items-center space-x-2 flex-1 ml-4">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div className="bg-primary-500 h-2 rounded-full" style={{ width: `${(count / data.total_users) * 100}%` }} />
                        </div>
                        <span className="text-sm font-medium">{count}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">No data</p>
              )}
            </div>

            <div className="card">
              <h3 className="font-semibold mb-4">Recent Signups</h3>
              <div className="space-y-3">
                {data.recent_signups?.slice(0, 5).map((u) => (
                  <div key={u.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium">{u.full_name || u.username}</p>
                      <p className="text-xs text-gray-400">{u.email}</p>
                    </div>
                    <span className="text-xs text-gray-400">{new Date(u.created_at).toLocaleDateString()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold mb-4">User Management</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-left">
                    <th className="pb-3 font-medium">User</th>
                    <th className="pb-3 font-medium">Email</th>
                    <th className="pb-3 font-medium">Branch</th>
                    <th className="pb-3 font-medium">Status</th>
                    <th className="pb-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-b last:border-0">
                      <td className="py-3">{u.full_name || u.username}</td>
                      <td className="py-3 text-gray-500">{u.email}</td>
                      <td className="py-3">{u.branch || '-'}</td>
                      <td className="py-3">
                        <span className={`badge ${u.is_active ? 'badge-success' : 'badge-danger'}`}>
                          {u.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-3">
                        <button onClick={() => handleToggleStatus(u.id)}
                          className={`text-sm ${u.is_active ? 'text-red-500 hover:text-red-700' : 'text-green-500 hover:text-green-700'}`}>
                          {u.is_active ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
