import type { Session } from '@supabase/supabase-js'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { DataProvider } from '../data/store'
import { supabase } from '../data/supabase'

function Login() {
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setMessage('')
    if (mode === 'in') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setMessage('Inloggen lukt niet. Controleer je e-mailadres en wachtwoord.')
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } })
      if (error) setMessage(`Account aanmaken lukt niet: ${error.message}`)
      else if (!data.session) setMessage('Bijna klaar. Open de bevestigingsmail en klik op de link, log daarna hier in.')
    }
    setBusy(false)
  }

  return (
    <div className="flex min-h-full items-center justify-center px-5 py-10">
      <form onSubmit={submit} className="flex w-full max-w-sm flex-col gap-4 rounded-3xl bg-surface p-7 shadow-sm">
        <h1 className="m-0 font-display text-4xl font-bold tracking-tight">Flow</h1>
        <p className="m-0 text-[15px] text-muted">{mode === 'in' ? 'Log in om verder te gaan.' : 'Maak je account aan.'}</p>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          E-mailadres
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-12 rounded-2xl border border-edge bg-paper px-4 text-base"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          Wachtwoord
          <input
            type="password"
            required
            minLength={8}
            autoComplete={mode === 'in' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-12 rounded-2xl border border-edge bg-paper px-4 text-base"
          />
        </label>
        {message && (
          <p role="status" className="m-0 rounded-2xl bg-lime-soft px-4 py-3 text-sm">
            {message}
          </p>
        )}
        <button type="submit" disabled={busy} className="h-12 rounded-full border-0 bg-ink text-[15px] font-bold text-surface disabled:opacity-50">
          {busy ? 'Even geduld' : mode === 'in' ? 'Inloggen' : 'Account aanmaken'}
        </button>
        <button type="button" onClick={() => setMode(mode === 'in' ? 'up' : 'in')} className="h-11 border-0 bg-transparent text-sm text-muted underline">
          {mode === 'in' ? 'Nog geen account? Maak er een aan' : 'Ik heb al een account'}
        </button>
      </form>
    </div>
  )
}

export default function AuthGate({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  if (session === undefined) return <p className="p-8 text-muted">Flow wordt geladen</p>
  if (!session) return <Login />
  return (
    <DataProvider key={session.user.id} session={session}>
      {children}
    </DataProvider>
  )
}
