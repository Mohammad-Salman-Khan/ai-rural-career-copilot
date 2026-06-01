import { useState, useEffect } from 'react'
import { MessageSquare, BookOpen, TrendingUp, Loader2, Plus, CheckCircle, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { communicationAPI } from '../services/api'

export default function Skills() {
  const [challenges, setChallenges] = useState([])
  const [vocabulary, setVocabulary] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('challenges')
  const [currentChallenge, setCurrentChallenge] = useState(null)
  const [response, setResponse] = useState('')
  const [wordForm, setWordForm] = useState({ word: '', definition: '', example_sentence: '' })
  const [showWordForm, setShowWordForm] = useState(false)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      const [challengesRes, vocabRes, analyticsRes] = await Promise.all([
        communicationAPI.getChallenges(),
        communicationAPI.getVocabulary(),
        communicationAPI.getAnalytics(),
      ])
      setChallenges(challengesRes.data)
      setVocabulary(vocabRes.data)
      setAnalytics(analyticsRes.data)
    } catch {
      toast.error('Failed to load data')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateChallenge = async (type) => {
    try {
      const res = await communicationAPI.generateChallenge(type)
      setCurrentChallenge(res.data)
      setResponse('')
      toast.success('Challenge generated!')
    } catch {
      toast.error('Generation failed')
    }
  }

  const handleSubmitChallenge = async () => {
    if (!response.trim()) {
      toast.error('Please write your response')
      return
    }

    try {
      const res = await communicationAPI.submitChallenge({
        challenge_id: currentChallenge.id,
        user_response: response,
      })
      setChallenges([res.data, ...challenges])
      setCurrentChallenge(null)
      fetchData()
      toast.success('Challenge completed!')
    } catch {
      toast.error('Submission failed')
    }
  }

  const handleAddWord = async () => {
    if (!wordForm.word.trim()) {
      toast.error('Word is required')
      return
    }
    try {
      const res = await communicationAPI.addVocabulary(wordForm)
      setVocabulary([res.data, ...vocabulary])
      setShowWordForm(false)
      setWordForm({ word: '', definition: '', example_sentence: '' })
      toast.success('Word added!')
    } catch {
      toast.error('Failed to add word')
    }
  }

  const handleMarkLearned = async (id) => {
    try {
      const res = await communicationAPI.markWordLearned(id)
      setVocabulary(vocabulary.map((v) => v.id === id ? res.data : v))
      toast.success('Marked as learned!')
    } catch {
      toast.error('Failed')
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 flex items-center space-x-3">
          <MessageSquare className="w-8 h-8 text-primary-600" />
          <span>Communication Skills</span>
        </h1>
        <p className="text-gray-500 mt-1">Improve your speaking, writing, and vocabulary</p>
      </div>

      {analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="card text-center">
            <p className="text-2xl font-bold text-primary-600">{analytics.total_challenges}</p>
            <p className="text-sm text-gray-500">Challenges</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-green-600">{analytics.completed_challenges}</p>
            <p className="text-sm text-gray-500">Completed</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-purple-600">{analytics.average_score}%</p>
            <p className="text-sm text-gray-500">Avg Score</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold text-orange-600">{analytics.vocabulary_learned}/{analytics.total_vocabulary}</p>
            <p className="text-sm text-gray-500">Words</p>
          </div>
        </div>
      )}

      <div className="flex space-x-1 bg-gray-100 rounded-lg p-1 w-fit">
        {['challenges', 'vocabulary'].map((t) => (
          <button key={t} onClick={() => setActiveTab(t)}
            className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === t ? 'bg-white shadow-sm text-primary-600' : 'text-gray-500 hover:text-gray-700'}`}>
            {t === 'challenges' ? 'Daily Challenges' : 'Vocabulary Builder'}
          </button>
        ))}
      </div>

      {activeTab === 'challenges' && (
        <div className="space-y-4">
          {currentChallenge ? (
            <div className="card">
              <div className="flex items-center space-x-2 mb-4">
                <Sparkles className="w-5 h-5 text-primary-600" />
                <span className="badge-info">{currentChallenge.challenge_type}</span>
                <span className="badge-success">{currentChallenge.difficulty}</span>
              </div>
              <p className="text-lg font-medium mb-4">{currentChallenge.prompt}</p>
              <textarea className="input-field" rows={4} value={response}
                onChange={(e) => setResponse(e.target.value)} placeholder="Write your response..." />
              <div className="flex justify-end mt-4">
                <button onClick={handleSubmitChallenge} className="btn-primary">Submit Response</button>
              </div>
            </div>
          ) : (
            <div className="card">
              <h3 className="font-semibold mb-4">Generate a Challenge</h3>
              <div className="flex flex-wrap gap-3">
                <button onClick={() => handleGenerateChallenge('speaking')}
                  className="btn-outline flex items-center space-x-2">
                  <MessageSquare className="w-4 h-4" /><span>Speaking</span>
                </button>
                <button onClick={() => handleGenerateChallenge('writing')}
                  className="btn-outline flex items-center space-x-2">
                  <BookOpen className="w-4 h-4" /><span>Writing</span>
                </button>
                <button onClick={() => handleGenerateChallenge('vocabulary')}
                  className="btn-outline flex items-center space-x-2">
                  <Sparkles className="w-4 h-4" /><span>Vocabulary</span>
                </button>
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="font-semibold">Past Challenges</h3>
            {challenges.map((c) => (
              <div key={c.id} className="card flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="badge-info text-xs">{c.challenge_type}</span>
                    {c.is_completed && <CheckCircle className="w-4 h-4 text-green-500" />}
                  </div>
                  <p className="text-sm text-gray-700 line-clamp-1">{c.prompt}</p>
                  <p className="text-xs text-gray-400">{new Date(c.date).toLocaleDateString()}</p>
                </div>
                {c.is_completed && (
                  <div className="text-right ml-4">
                    <p className="text-lg font-bold text-primary-600">{Math.round(c.score || 0)}%</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'vocabulary' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button onClick={() => setShowWordForm(true)} className="btn-primary flex items-center space-x-2">
              <Plus className="w-4 h-4" /><span>Add Word</span>
            </button>
          </div>

          {showWordForm && (
            <div className="card">
              <div className="space-y-3">
                <input className="input-field" placeholder="Word" value={wordForm.word}
                  onChange={(e) => setWordForm({ ...wordForm, word: e.target.value })} />
                <input className="input-field" placeholder="Definition" value={wordForm.definition}
                  onChange={(e) => setWordForm({ ...wordForm, definition: e.target.value })} />
                <input className="input-field" placeholder="Example sentence" value={wordForm.example_sentence}
                  onChange={(e) => setWordForm({ ...wordForm, example_sentence: e.target.value })} />
                <div className="flex justify-end space-x-3">
                  <button onClick={() => setShowWordForm(false)} className="btn-secondary">Cancel</button>
                  <button onClick={handleAddWord} className="btn-primary">Save</button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-3">
            {vocabulary.map((v) => (
              <div key={v.id} className="card flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="font-semibold text-lg">{v.word}</h4>
                    {v.part_of_speech && <span className="text-xs text-gray-400">({v.part_of_speech})</span>}
                    {v.is_learned && <CheckCircle className="w-4 h-4 text-green-500" />}
                  </div>
                  {v.definition && <p className="text-sm text-gray-600">{v.definition}</p>}
                  {v.example_sentence && <p className="text-xs text-gray-400 italic mt-1">"{v.example_sentence}"</p>}
                </div>
                {!v.is_learned && (
                  <button onClick={() => handleMarkLearned(v.id)} className="btn-outline text-sm py-1 px-3 ml-4">
                    Learned
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
