import { useState } from 'react'
import { analyzeMatch } from '../services/matchService'

export default function ResumeJobMatcher() {
  const [resumeText, setResumeText] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [jobInput, setJobInput] = useState('')
  const [jobMode, setJobMode] = useState('description') // 'description' | 'url'
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setResumeFile(file)
    if (file.type === 'text/plain') {
      const reader = new FileReader()
      reader.onload = (ev) => setResumeText(ev.target?.result ?? '')
      reader.readAsText(file)
    } else {
      // PDF/DOC: we don't parse in browser for free; user can paste text
      setResumeText('')
    }
  }

  const getJobText = () => {
    if (jobMode === 'url') {
      // In a real app you'd fetch the URL and extract job description server-side
      return jobInput ? `[Job from link: ${jobInput}] Paste or fetch job description for accurate match.` : ''
    }
    return jobInput
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setResult(null)
    const text = resumeText.trim()
    const jobText = getJobText().trim()
    if (!text) {
      setError('Please provide your resume (paste text or upload a .txt file).')
      return
    }
    if (!jobText) {
      setError('Please provide a job link or job description.')
      return
    }
    setLoading(true)
    try {
      const analysis = await analyzeMatch(text, jobText)
      setResult(analysis)
    } catch (err) {
      setError(err.message || 'Analysis failed. Try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 sm:py-14">
      <header className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
          Resume × Job Matcher
        </h1>
        <p className="mt-2 text-slate-400 text-sm sm:text-base">
          Paste your resume and job details. Get a match score and improvement tips.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Resume */}
        <div className="rounded-2xl bg-slate-800/60 border border-slate-700/80 p-5 sm:p-6">
          <label className="block text-sm font-medium text-slate-200 mb-2">
            Your resume
          </label>
          <div className="space-y-3">
            <input
              type="file"
              accept=".txt,.pdf,.doc,.docx"
              onChange={handleFileChange}
              className="block w-full text-sm text-slate-300 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white file:font-medium hover:file:bg-emerald-500"
            />
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Or paste your resume text here (e.g. after copying from PDF/Word)..."
              rows={6}
              className="w-full rounded-xl bg-slate-900/80 border border-slate-600/80 text-slate-100 placeholder-slate-500 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50"
            />
            {resumeFile && resumeFile.type !== 'text/plain' && (
              <p className="text-amber-400/90 text-xs">
                PDF/DOC detected. For best results, copy-paste the resume text into the box above.
              </p>
            )}
          </div>
        </div>

        {/* Job */}
        <div className="rounded-2xl bg-slate-800/60 border border-slate-700/80 p-5 sm:p-6">
          <label className="block text-sm font-medium text-slate-200 mb-2">
            Job link or description
          </label>
          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => setJobMode('description')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${jobMode === 'description' ? 'bg-emerald-600 text-white' : 'bg-slate-700/80 text-slate-400 hover:text-slate-200'}`}
            >
              Description
            </button>
            <button
              type="button"
              onClick={() => setJobMode('url')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${jobMode === 'url' ? 'bg-emerald-600 text-white' : 'bg-slate-700/80 text-slate-400 hover:text-slate-200'}`}
            >
              Job link
            </button>
          </div>
          {jobMode === 'url' ? (
            <input
              type="url"
              value={jobInput}
              onChange={(e) => setJobInput(e.target.value)}
              placeholder="https://..."
              className="w-full rounded-xl bg-slate-900/80 border border-slate-600/80 text-slate-100 placeholder-slate-500 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50"
            />
          ) : (
            <textarea
              value={jobInput}
              onChange={(e) => setJobInput(e.target.value)}
              placeholder="Paste the full job description here..."
              rows={5}
              className="w-full rounded-xl bg-slate-900/80 border border-slate-600/80 text-slate-100 placeholder-slate-500 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50"
            />
          )}
        </div>

        {error && (
          <div className="rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 text-sm">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-600 disabled:cursor-not-allowed text-white font-semibold text-sm transition focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950"
        >
          {loading ? 'Analyzing…' : 'Analyze match'}
        </button>
      </form>

      {/* Results */}
      {result && (
        <section className="mt-10 rounded-2xl bg-slate-800/60 border border-slate-700/80 overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-slate-700/80 bg-slate-800/40">
            <h2 className="text-lg font-semibold text-white">Match result</h2>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-2xl text-xl sm:text-2xl font-bold ${result.matches ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}
                >
                  {result.matchPercentage}%
                </div>
                <div>
                  <p className="font-medium text-white">
                    {result.matches ? 'Good match' : 'Needs improvement'}
                  </p>
                  <p className="text-sm text-slate-400">Resume vs job</p>
                </div>
              </div>
            </div>
            <p className="mt-4 text-slate-300 text-sm leading-relaxed">{result.summary}</p>
          </div>
          <div className="p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-slate-200 mb-3">Improvement areas</h3>
            <ul className="space-y-2">
              {result.improvementAreas.map((area, i) => (
                <li
                  key={i}
                  className="flex gap-2 text-sm text-slate-300"
                >
                  <span className="text-emerald-400/80 mt-0.5">•</span>
                  <span>{area}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  )
}
