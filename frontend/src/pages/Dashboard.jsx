import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Route, Compass, FileText, Briefcase, Mic, MessageSquare, GraduationCap,
  TrendingUp, Award, Target, ArrowRight
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const quickActions = [
  { label: 'Generate Roadmap', path: '/roadmap', icon: Route, color: 'from-blue-500 to-blue-600' },
  { label: 'Build Resume', path: '/resume', icon: FileText, color: 'from-green-500 to-green-600' },
  { label: 'Find Internships', path: '/internships', icon: Briefcase, color: 'from-purple-500 to-purple-600' },
  { label: 'Practice Interview', path: '/interview', icon: Mic, color: 'from-orange-500 to-orange-600' },
  { label: 'Improve Skills', path: '/skills', icon: MessageSquare, color: 'from-pink-500 to-pink-600' },
  { label: 'Explore Scholarships', path: '/scholarships', icon: GraduationCap, color: 'from-teal-500 to-teal-600' },
]

const stats = [
  { label: 'Roadmaps', value: '3', icon: Route, color: 'text-blue-600', bg: 'bg-blue-100' },
  { label: 'Resumes', value: '2', icon: FileText, color: 'text-green-600', bg: 'bg-green-100' },
  { label: 'Applications', value: '5', icon: Briefcase, color: 'text-purple-600', bg: 'bg-purple-100' },
  { label: 'Interview Score', value: '78%', icon: Target, color: 'text-orange-600', bg: 'bg-orange-100' },
]

export default function Dashboard() {
  const { user } = useAuth()

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome, {user?.full_name || user?.username}!
          </h1>
          <p className="text-gray-500 mt-1">Here's your career progress overview</p>
        </div>
        <Link to="/profile" className="btn-outline text-sm">Edit Profile</Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <div className="flex items-center justify-between">
              <div className={`p-3 rounded-lg ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <p className="text-3xl font-bold text-gray-900 mt-4">{stat.value}</p>
            <p className="text-sm text-gray-500">{stat.label}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.path}
              to={action.path}
              className="card group hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center space-x-4">
                <div className={`p-3 rounded-lg bg-gradient-to-br ${action.color}`}>
                  <action.icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{action.label}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-primary-500 transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center space-x-3 mb-4">
          <Award className="w-6 h-6 text-primary-600" />
          <h2 className="text-xl font-semibold text-gray-900">Your Profile Summary</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-gray-500">Education</p>
            <p className="font-medium">{user?.college_name || 'Not set'}</p>
            <p className="text-sm text-gray-400">{user?.branch || ''} {user?.year_of_study ? `- Year ${user.year_of_study}` : ''}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Skills</p>
            <p className="font-medium">{user?.skills || 'No skills added yet'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Location</p>
            <p className="font-medium">{[user?.city, user?.state].filter(Boolean).join(', ') || 'Not set'}</p>
          </div>
        </div>
      </div>

      <div className="card bg-gradient-to-r from-primary-500 to-purple-600 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold">Complete Your Profile</h3>
            <p className="text-primary-100 mt-1">Add your education and skills to get personalized recommendations</p>
          </div>
          <Link to="/profile" className="bg-white text-primary-600 px-6 py-2 rounded-lg font-medium hover:bg-primary-50 transition-colors">
            Update Now
          </Link>
        </div>
      </div>
    </div>
  )
}
