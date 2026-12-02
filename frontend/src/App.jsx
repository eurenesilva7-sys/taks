
import { useEffect, useState } from 'react'
import { Toaster } from 'react-hot-toast'
import { supabase } from './supabase'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'

export default function App() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  const [dark, setDark] = useState(
    () => localStorage.getItem('taskflow-theme') !== 'light'
  )

  useEffect(() => {
    document.documentElement.dataset.theme =
      dark ? 'dark' : 'light'

    localStorage.setItem(
      'taskflow-theme',
      dark ? 'dark' : 'light'
    )
  }, [dark])

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session)
        setLoading(false)
      }
    })

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        if (active) {
          setSession(session)
          setLoading(false)
        }
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  function toggleTheme() {
    setDark(previous => !previous)
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <p>Carregando TaskFlow...</p>
      </div>
    )
  }

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: dark ? '#202334' : '#ffffff',
            color: dark ? '#ffffff' : '#171827'
          }
        }}
      />

      {session ? (
        <Dashboard
          key={session.user.id}
          session={session}
          dark={dark}
          toggleTheme={toggleTheme}
        />
      ) : (
        <Login
          dark={dark}
          toggleTheme={toggleTheme}
        />
      )}
    </>
  )
}
