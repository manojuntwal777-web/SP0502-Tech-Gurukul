import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import OpenAI from 'openai'

const app = express()
const PORT = process.env.PORT || 5001

app.use(cors())
app.use(express.json({ limit: '2mb' }))

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const SYSTEM_PROMPT = `You are a resume and job matching expert. Given a resume and a job description, you must respond with a JSON object only (no markdown, no code block). Use this exact structure:

{
  "matchPercentage": <number 0-100>,
  "matches": <true if matchPercentage >= 60, else false>,
  "summary": "<2-3 sentences: does the resume match the job? strengths and gaps>",
  "improvementAreas": ["<tip 1>", "<tip 2>", "<tip 3>", "<tip 4>", "<tip 5>"]
}

Rules:
- matchPercentage: How well the resume fits the job (0-100). Be realistic: keyword overlap, experience relevance, skills match.
- matches: true when matchPercentage >= 60, false otherwise.
- summary: Brief, actionable summary for the candidate.
- improvementAreas: 4-6 specific, actionable tips (e.g. "Add Python to skills if the job requires it", "Quantify impact in your last role").
Return only the JSON object, no other text.`

app.post('/api/analyze', async (req, res) => {
  try {
    const { resumeText, jobText } = req.body
    if (!resumeText || !jobText) {
      return res.status(400).json({ error: 'Missing resumeText or jobText' })
    }
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({ error: 'OPENAI_API_KEY not configured' })
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        {
          role: 'user',
          content: `Resume:\n${resumeText.slice(0, 12000)}\n\nJob description:\n${jobText.slice(0, 8000)}`,
        },
      ],
      temperature: 0.3,
    })

    const raw = completion.choices[0]?.message?.content?.trim() || '{}'
    const jsonStr = raw.replace(/^```json?\s*|\s*```$/g, '')
    const data = JSON.parse(jsonStr)

    const matchPercentage = Math.min(100, Math.max(0, Number(data.matchPercentage) || 50))
    const result = {
      matchPercentage: Math.round(matchPercentage),
      matches: Boolean(data.matches ?? matchPercentage >= 60),
      summary: String(data.summary || 'Analysis complete.'),
      improvementAreas: Array.isArray(data.improvementAreas)
        ? data.improvementAreas.slice(0, 8)
        : [],
    }
    res.json(result)
  } catch (err) {
    console.error(err)
    const status = err.status === 401 ? 401 : err.status === 429 ? 429 : 500
    res.status(status).json({
      error: err.message || 'Analysis failed',
    })
  }
})

app.listen(PORT, () => {
  console.log(`API running at http://localhost:${PORT}`)
})
