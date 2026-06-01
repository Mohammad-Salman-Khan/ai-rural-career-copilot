import { useState, useEffect } from 'react'
import { Mic, Play, Send, CheckCircle, Loader2, Target, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { interviewsAPI } from '../services/api'

export default function Interview() {
  const [sessions, setSessions] = useState([])
  const [currentSession, setCurrentSession] = useState(null)
  const [questions, setQuestions] = useState([])
  const [currentQ, setCurrentQ] = useState(0)
  const [answer, setAnswer] = useState('')
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('practice')
  const [showResults, setShowResults] = useState(false)

  useEffect(() => {
    fetchSessions()
  }, [])

  const fetchSessions = async () => {
    try {
      const res = await interviewsAPI.list()
      setSessions(res.data)
    } catch {
      toast.error('Failed to load sessions')
    } finally {
      setLoading(false)
    }
  }

  const handleStart = async () => {
    try {
      const res = await interviewsAPI.createSession({ mode })
      setCurrentSession(res.data)
      const qRes = await interviewsAPI.getQuestions(res.data.id)
      setQuestions(qRes.data)
      setCurrentQ(0)
      setAnswer('')
      setResults(null)
      setShowResults(false)
      toast.success('Interview session started!')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to start')
    }
  }

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      toast.error('Please write an answer')
      return
    }

    try {
      await interviewsAPI.submitAnswer(currentSession.id, {
        question_id: questions[currentQ].id,
        user_answer: answer,
      })

      if (currentQ < questions.length - 1) {
        setCurrentQ(currentQ + 1)
        setAnswer('')
      } else {
        const res = await interviewsAPI.getResults(currentSession.id)
        setResults(res.data)
        setShowResults(true)
        setCurrentSession(null)
        fetchSessions()
        toast.success('Interview completed!')
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Submission failed')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
          <Mic className="w-8 h-8 text-primary-600" />
          <span>AI Interview Coach</span>
        </h1>
        <p className="text-gray-500 mt-1">Practice with common interview questions and get feedback</p>
      </div>

      {!currentSession && !showResults && (
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Start New Session</h2>
          <div className="space-y-4">
            <div>
              <label className="label">Interview Mode</label>
              <div className="flex space-x-4">
                <button onClick={() => setMode('practice')}
                  className={`px-6 py-3 rounded-lg border-2 transition-all ${mode === 'practice' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600'}`}>
                  <Target className="w-5 h-5 mb-1" />
                  <p className="font-medium">Practice</p>
                  <p className="text-xs">General questions</p>
                </button>
                <button onClick={() => setMode('mock')}
                  className={`px-6 py-3 rounded-lg border-2 transition-all ${mode === 'mock' ? 'border-primary-500 bg-primary-50 text-primary-700' : 'border-gray-200 text-gray-600'}`}>
                  <Star className="w-5 h-5 mb-1" />
                  <p className="font-medium">Mock Interview</p>
                  <p className="text-xs">Full simulation</p>
                </button>
              </div>
            </div>
            <button onClick={handleStart} className="btn-primary flex items-center space-x-2">
              <Play className="w-4 h-4" /><span>Start Interview</span>
            </button>
          </div>
        </div>
      )}

      {currentSession && questions.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-semibold">Question {currentQ + 1} of {questions.length}</h2>
              <p className="text-sm text-gray-500">{currentSession.mode === 'mock' ? 'Mock Interview' : 'Practice Mode'}</p>
            </div>
            <div className="flex items-center space-x-2">
              {questions.map((_, idx) => (
                <div key={idx} className={`w-3 h-3 rounded-full ${idx <= currentQ ? 'bg-primary-500' : 'bg-gray-200'}`} />
              ))}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-6 mb-6">
            <p className="text-lg font-medium text-gray-900">{questions[currentQ]?.question}</p>
            {questions[currentQ]?.category && (
              <span className="badge-info mt-2 inline-block">{questions[currentQ].category}</span>
            )}
          </div>

          <div className="space-y-4">
            <label className="label">Your Answer</label>
            <textarea
              className="input-field"
              rows={5}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="Type your answer here..."
            />
            <div className="flex justify-between items-center">
              <p className="text-sm text-gray-400">{answer.split(' ').filter(Boolean).length} words</p>
              <button onClick={handleSubmitAnswer} className="btn-primary flex items-center space-x-2">
                <Send className="w-4 h-4" />
                <span>{currentQ < questions.length - 1 ? 'Next Question' : 'Finish'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showResults && results && (
        <div className="card">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold">Interview Complete!</h2>
            <p className="text-4xl font-bold text-primary-600 mt-4">
              {Math.round(results.session?.overall_score || 0)}%
            </p>
            <p className="text-gray-500">Overall Score</p>
          </div>

          <div className="space-y-4">
            {results.responses?.map((r, idx) => (
              <div key={r.id} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-500">Question {idx + 1}</span>
                  <span className={`badge ${(r.score || 0) >= 70 ? 'badge-success' : (r.score || 0) >= 40 ? 'badge-warning' : 'badge-danger'}`}>
                    {Math.round(r.score || 0)}%
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-2">{questions[idx]?.question}</p>
                <p className="text-xs text-gray-400">{r.feedback}</p>
              </div>
            ))}
          </div>

          <button onClick={() => { setShowResults(false); setQuestions([]) }} className="btn-primary w-full mt-6">
            Practice Again
          </button>
        </div>
      )}

      <div>
        <h2 className="text-xl font-semibold mb-4">Past Sessions</h2>
        <div className="space-y-3">
          {sessions.filter((s) => s.is_completed).map((session) => (
            <div key={session.id} className="card flex items-center justify-between">
              <div>
                <p className="font-medium">{session.mode === 'mock' ? 'Mock Interview' : 'Practice Session'}</p>
                <p className="text-sm text-gray-500">{new Date(session.created_at).toLocaleDateString()} - {session.total_questions} questions</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className="text-lg font-bold text-primary-600">{Math.round(session.overall_score || 0)}%</span>
                <span className={`badge ${(session.overall_score || 0) >= 70 ? 'badge-success' : 'badge-warning'}`}>
                  {(session.overall_score || 0) >= 70 ? 'Good' : 'Needs Work'}
                </span>
              </div>
            </div>
          ))}
          {sessions.filter((s) => s.is_completed).length === 0 && (
            <p className="text-center text-gray-500 py-4">No past sessions</p>
          )}
        </div>
      </div>
    </div>
  )
}
