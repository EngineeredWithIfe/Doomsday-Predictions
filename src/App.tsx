import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import './App.css'

type Section = 'pre' | 'post'

type Category = {
  id: string
  title: string
  eyebrow: string
  helper: string
  fields: { id: string; label: string; placeholder: string }[]
}

type Predictions = Record<string, Record<string, string>>

type SavedData = {
  participant: string
  predictions: Predictions
  submittedAt: string | null
  updatedAt: string
}

const STORAGE_KEY = 'doomsday-predictions-v1'

const categories: Record<Section, Category[]> = {
  pre: [
    {
      id: 'mvp',
      title: 'The Five MVPs',
      eyebrow: 'Before the multiverse opens',
      helper: 'Name five characters you expect to matter most in Avengers: Doomsday.',
      fields: [
        { id: 'mvp-1', label: 'MVP 1', placeholder: 'Character name or team…' },
        { id: 'mvp-2', label: 'MVP 2', placeholder: 'Character name or team…' },
        { id: 'mvp-3', label: 'MVP 3', placeholder: 'Character name or team…' },
        { id: 'mvp-4', label: 'MVP 4', placeholder: 'Character name or team…' },
        { id: 'mvp-5', label: 'MVP 5', placeholder: 'Character name or team…' },
      ],
    },
    {
      id: 'explanation',
      title: 'Why Those Five?',
      eyebrow: 'The reasoning layer',
      helper: 'Explain the choices, including any red herrings or Secret Wars setup you expect.',
      fields: [
        { id: 'mvp-reason', label: 'Full breakdown', placeholder: 'What makes this lineup work? Which character is a red herring?' },
      ],
    },
    {
      id: 'deaths',
      title: 'Deaths That Will Hurt',
      eyebrow: 'No spoilers — only predictions',
      helper: 'List characters that could die and why the loss would feel unanimous.',
      fields: [
        { id: 'death-1', label: 'Death prediction 1', placeholder: 'Character and your emotional-read estimate…' },
        { id: 'death-2', label: 'Death prediction 2', placeholder: 'Character and why it matters…' },
        { id: 'death-3', label: 'Wild-card death', placeholder: 'The one loss nobody sees coming…' },
      ],
    },
    {
      id: 'safe',
      title: 'Safest Character',
      eyebrow: 'The untouchable one',
      helper: 'Choose the character you are most certain survives, and explain the evidence.',
      fields: [
        { id: 'safe-name', label: 'Safest character', placeholder: 'Character name…' },
        { id: 'safe-reason', label: 'Why they survive', placeholder: 'Release patterns, story role, franchise future…' },
      ],
    },
    {
      id: 'secret-wars',
      title: 'Secret Wars Setup',
      eyebrow: 'Plant the final pieces',
      helper: 'Predict what Doomsday should secretly accomplish for Avengers: Secret Wars.',
      fields: [
        { id: 'secret-wars-1', label: 'One major setup', placeholder: 'Incursion, new universe, alliance, or betrayal…' },
        { id: 'secret-wars-2', label: 'The future role of your safest character', placeholder: 'How this character becomes important later…' },
      ],
    },
    {
      id: 'wild',
      title: 'Wild Predictions',
      eyebrow: 'The brave box',
      helper: 'Anything announced or unannounced could happen. Keep this one chaotic but grounded.',
      fields: [
        { id: 'wild-1', label: 'Wild prediction 1', placeholder: 'Character, twist, cameo, or battle…' },
        { id: 'wild-2', label: 'Wild prediction 2', placeholder: 'Another unlikely but possible outcome…' },
        { id: 'wild-3', label: 'Complete-sweep prediction', placeholder: 'What would make Doomsday history-making?' },
      ],
    },
  ],
  post: [
    {
      id: 'post-mvp',
      title: 'Actual MVPs',
      eyebrow: 'After the credits',
      helper: 'Who actually mattered most? Rank five characters by impact.',
      fields: [
        { id: 'actual-1', label: 'Actual MVP 1', placeholder: 'The person who led the movie…' },
        { id: 'actual-2', label: 'Actual MVP 2', placeholder: 'Second most important…' },
        { id: 'actual-3', label: 'Actual MVP 3', placeholder: 'Third…' },
        { id: 'actual-4', label: 'Actual MVP 4', placeholder: 'Fourth…' },
        { id: 'actual-5', label: 'Actual MVP 5', placeholder: 'Fifth…' },
      ],
    },
    {
      id: 'post-deaths',
      title: 'Confirmed Losses',
      eyebrow: 'The tears are real',
      helper: 'Record which major characters died and whether the moment landed.',
      fields: [
        { id: 'actual-death-1', label: 'Major loss 1', placeholder: 'Character and impact…' },
        { id: 'actual-death-2', label: 'Major loss 2', placeholder: 'Character and impact…' },
        { id: 'actual-death-3', label: 'Biggest surprise', placeholder: 'Did anyone hurt more than expected?' },
      ],
    },
    {
      id: 'post-safe',
      title: 'Did the Safe Pick Survive?',
      eyebrow: 'Check the receipts',
      helper: 'Confirm whether your safest character lived and explain the result.',
      fields: [
        { id: 'safe-result', label: 'Who lived?', placeholder: 'Name and surviving status…' },
        { id: 'safe-verdict', label: 'Prediction verdict', placeholder: 'Correct, close, or completely wrong—and why…' },
      ],
    },
    {
      id: 'scorecard',
      title: 'My Scorecard',
      eyebrow: 'Separate instinct from memory',
      helper: 'Score the prediction board and preserve what surprised you most.',
      fields: [
        { id: 'hits', label: 'Best hits', placeholder: 'What did you call correctly?' },
        { id: 'misses', label: 'Biggest misses', placeholder: 'What did the movie prove wrong?' },
        { id: 'surprise', label: 'Best surprise', placeholder: 'The reveal or moment nobody saw coming…' },
        { id: 'score', label: 'Prediction score', placeholder: 'Example: 7/15 or 47% accuracy…' },
      ],
    },
    {
      id: 'secret-wars-after',
      title: 'Secret Wars Outlook',
      eyebrow: 'After the setup',
      helper: 'Update the Secret Wars outlook based on what actually happened.',
      fields: [
        { id: 'setup-result', label: 'Confirmed setup', placeholder: 'Which pieces are now in motion?' },
        { id: 'next-role', label: 'Next-film theory', placeholder: 'Who is the clear lead, and why?' },
      ],
    },
  ],
}

function emptyData(): SavedData {
  return {
    participant: '',
    predictions: {},
    submittedAt: null,
    updatedAt: new Date().toISOString(),
  }
}

function loadData(): SavedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) as SavedData : emptyData()
  } catch {
    return emptyData()
  }
}

function formatCountdown(): string {
  const target = new Date('2026-12-18T19:00:00')
  const now = new Date()
  const diff = target.getTime() - now.getTime()
  if (diff <= 0) return 'NOW PLAYING'

  const days = Math.floor(diff / 86400000)
  const hours = Math.floor((diff % 86400000) / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)
  return `${days}D · ${hours}H · ${minutes}M`
}

function App() {
  const [data, setData] = useState<SavedData>(loadData)
  const [section, setSection] = useState<Section>('pre')
  const [savedPulse, setSavedPulse] = useState(false)
  const [countdown, setCountdown] = useState(formatCountdown)
  const importInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(formatCountdown()), 60000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    const next = { ...data, updatedAt: new Date().toISOString() }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  }, [data])

  const sectionFields = useMemo(() => {
    return categories[section].flatMap((category) => category.fields)
  }, [section])

  const filledCount = useMemo(() => {
    return sectionFields.filter((field) => {
      for (const category of categories[section]) {
        if (data.predictions[category.id]?.[field.id]?.trim()) return true
      }
      return false
    }).length
  }, [data.predictions, section, sectionFields])

  const percent = sectionFields.length ? Math.round((filledCount / sectionFields.length) * 100) : 0

  function updateParticipant(value: string) {
    setData((current) => ({ ...current, participant: value }))
  }

  function updateField(categoryId: string, fieldId: string, value: string) {
    setData((current) => ({
      ...current,
      predictions: {
        ...current.predictions,
        [categoryId]: {
          ...current.predictions[categoryId],
          [fieldId]: value,
        },
      },
    }))
  }

  function resetCategory(category: Category) {
    const confirmed = window.confirm(`Reset “${category.title}”? This clears only this section.`)
    if (!confirmed) return

    setData((current) => {
      const next = { ...current.predictions }
      delete next[category.id]
      return { ...current, predictions: next }
    })
  }

  function submit() {
    setData((current) => ({
      ...current,
      submittedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }))
    setSavedPulse(true)
    window.setTimeout(() => setSavedPulse(false), 2200)
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    const name = data.participant.trim().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'doomsday'
    anchor.href = url
    anchor.download = `${name}-doomsday-predictions.json`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  function importData(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result)) as SavedData
        if (!imported.predictions || typeof imported.predictions !== 'object') throw new Error('Invalid format')
        setData({
          participant: imported.participant || '',
          predictions: imported.predictions,
          submittedAt: imported.submittedAt || null,
          updatedAt: new Date().toISOString(),
        })
        setSavedPulse(true)
        window.setTimeout(() => setSavedPulse(false), 2200)
      } catch {
        window.alert('That file is not a valid Doomsday Predictions export.')
      }
    }
    reader.readAsText(file)
    event.target.value = ''
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand"><span>DD</span> DOOMSDAY BOARD</div>
        <div className="countdown" aria-label="Countdown to Avengers: Doomsday">
          <span>DEC 18</span>
          <strong>{countdown}</strong>
        </div>
      </header>

      <section className="hero-panel">
        <div className="hero-orbit"><div className="doom-mark">D</div></div>
        <div className="hero-copy">
          <p className="kicker">AVENGERS: DOOMSDAY · FRIENDS BOARD</p>
          <h1>Predict the<br /><em>multiverse.</em></h1>
          <p className="hero-description">Lock in the picks. Watch the film. Return to grade the board.</p>
        </div>
      </section>

      <section className="participant-bar">
        <label htmlFor="participant">Participant</label>
        <input
          id="participant"
          value={data.participant}
          onChange={(event) => updateParticipant(event.target.value)}
          placeholder="Your name or friend name"
        />
        <button type="button" className="ghost-button" onClick={exportData}>Export JSON</button>
        <button type="button" className="ghost-button" onClick={() => importInput.current?.click()}>Import JSON</button>
        <input ref={importInput} type="file" accept="application/json" onChange={importData} hidden />
      </section>

      <nav className="phase-tabs" aria-label="Prediction phase">
        <button type="button" className={section === 'pre' ? 'active' : ''} onClick={() => setSection('pre')}>
          <span>01</span> Before the movie
        </button>
        <button type="button" className={section === 'post' ? 'active' : ''} onClick={() => setSection('post')}>
          <span>02</span> After the movie
        </button>
      </nav>

      <section className="progress-card">
        <div>
          <span>{section === 'pre' ? 'Prediction completion' : 'Post-movie completion'}</span>
          <strong>{filledCount}/{sectionFields.length}</strong>
        </div>
        <div className="progress-track"><div style={{ width: `${percent}%` }} /></div>
      </section>

      <section className="category-list">
        {categories[section].map((category, categoryIndex) => (
          <article className="category-card" key={category.id}>
            <div className="category-head">
              <div>
                <p>{category.eyebrow}</p>
                <h2><span>{String(categoryIndex + 1).padStart(2, '0')}</span>{category.title}</h2>
              </div>
              <button type="button" onClick={() => resetCategory(category)}>Reset</button>
            </div>
            <p className="category-helper">{category.helper}</p>
            <div className="field-grid">
              {category.fields.map((field) => (
                <label key={field.id} className="field">
                  <span>{field.label}</span>
                  {field.id.includes('reason') || field.id.includes('breakdown') || category.fields.length === 1
                    ? <textarea
                        value={data.predictions[category.id]?.[field.id] || ''}
                        onChange={(event) => updateField(category.id, field.id, event.target.value)}
                        placeholder={field.placeholder}
                        rows={4}
                      />
                    : <textarea
                        value={data.predictions[category.id]?.[field.id] || ''}
                        onChange={(event) => updateField(category.id, field.id, event.target.value)}
                        placeholder={field.placeholder}
                        rows={2}
                      />}
                </label>
              ))}
            </div>
          </article>
        ))}
      </section>

      <footer className="submit-bar">
        <div>
          <span>Auto-saved locally</span>
          {data.submittedAt && <small>Submitted {new Date(data.submittedAt).toLocaleString()}</small>}
        </div>
        <button type="button" className={savedPulse ? 'submit-button pulse' : 'submit-button'} onClick={submit}>
          {savedPulse ? 'Saved ✓' : 'Submit board'}
        </button>
      </footer>
    </main>
  )
}

export default App
