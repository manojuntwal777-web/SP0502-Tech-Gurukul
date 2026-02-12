/**
 * Resume × Job matching service. Calls the backend API (OpenAI).
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5001'

export async function analyzeMatch(resumeText, jobText) {
  const res = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      resumeText: resumeText || '',
      jobText: jobText || '',
    }),
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const msg = data.error || res.statusText || 'Analysis failed'
    throw new Error(msg)
  }
  return {
    matchPercentage: data.matchPercentage ?? 0,
    matches: Boolean(data.matches),
    summary: data.summary || '',
    improvementAreas: Array.isArray(data.improvementAreas) ? data.improvementAreas : [],
  }
}
