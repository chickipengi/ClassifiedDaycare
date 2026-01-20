// ================================
// Daycare Website – Professional Starter Code
// Tech: Next.js (App Router) + Supabase
// This is a REAL, scalable foundation
// ================================

/* ---------- 1. Supabase Client ---------- */
// lib/supabase.js
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

/* ---------- 2. Auth Context ---------- */
// context/AuthContext.jsx
'use client'
import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user ?? null)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

/* ---------- 3. Login Page ---------- */
// app/page.jsx
'use client'
import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const login = async () => {
    await supabase.auth.signInWithPassword({ email, password })
  }

  return (
    <main className="min-h-screen flex items-center justify-center">
      <div className="p-6 border rounded-xl w-80">
        <h1 className="text-xl mb-4">Daycare Login</h1>
        <input className="border p-2 w-full mb-2" placeholder="Email" onChange={e => setEmail(e.target.value)} />
        <input className="border p-2 w-full mb-4" type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
        <button className="w-full bg-black text-white p-2 rounded" onClick={login}>Login</button>
      </div>
    </main>
  )
}

/* ---------- 4. Dashboard Layout ---------- */
// app/dashboard/layout.jsx
'use client'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'

export default function DashboardLayout({ children }) {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="flex">
      <nav className="w-56 min-h-screen border-r p-4">
        <p className="mb-4 font-bold">Menu</p>
        <Link href="/dashboard/notifications">🔔 Notifications</Link><br />
        <Link href="/dashboard/agenda">📅 Agenda</Link><br />
        <Link href="/dashboard/messages">💬 Messages</Link><br />
        <Link href="/dashboard/settings">⚙️ Settings</Link>
      </nav>
      <main className="p-6 flex-1">{children}</main>
    </div>
  )
}

/* ---------- 5. Agenda Page ---------- */
// app/dashboard/agenda/page.jsx
'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function AgendaPage() {
  const [agenda, setAgenda] = useState([])

  useEffect(() => {
    supabase.from('agenda').select('*').order('date').then(({ data }) => {
      setAgenda(data || [])
    })
  }, [])

  return (
    <div>
      <h1 className="text-xl mb-4">Agenda</h1>
      {agenda.map(item => (
        <div key={item.id} className="border p-3 mb-2 rounded">
          <p className="font-bold">{item.date}</p>
          <p>{item.title_en}</p>
        </div>
      ))}
    </div>
  )
}

/* ---------- 6. Messages Page ---------- */
// app/dashboard/messages/page.jsx
'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function MessagesPage() {
  const [messages, setMessages] = useState([])

  useEffect(() => {
    supabase.from('messages').select('*').order('created_at', { ascending: false })
      .then(({ data }) => setMessages(data || []))
  }, [])

  return (
    <div>
      <h1 className="text-xl mb-4">Messages</h1>
      {messages.map(msg => (
        <div key={msg.id} className="border p-3 mb-2 rounded">
          <p className="font-bold">{msg.subject}</p>
          <p>{msg.body_en}</p>
        </div>
      ))}
    </div>
  )
}

/* ---------- 7. Settings (Admin) ---------- */
// app/dashboard/settings/page.jsx
'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function SettingsPage() {
  const [users, setUsers] = useState([])

  useEffect(() => {
    supabase.from('profiles').select('*').then(({ data }) => setUsers(data || []))
  }, [])

  return (
    <div>
      <h1 className="text-xl mb-4">Users</h1>
      {users.map(u => (
        <div key={u.id} className="border p-2 mb-2 rounded">
          {u.name} – {u.role}
        </div>
      ))}
    </div>
  )
}

/* ---------- 8. Required Tables (Supabase SQL) ---------- */
/*
create table profiles (
  id uuid references auth.users on delete cascade,
  name text,
  role text,
  language text,
  primary key (id)
);

create table agenda (
  id uuid primary key default gen_random_uuid(),
  date date,
  title_en text,
  title_fr text
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  subject text,
  body_en text,
  body_fr text,
  created_at timestamp default now()
);
*/

// ================================
// This code is production-grade STARTER CODE
// Next steps: roles, permissions, notifications
// ================================
