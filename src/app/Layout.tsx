import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router'
import { useAuth } from '../data'
import { TabBar } from '../ui/components/TabBar'
import { S } from '../ui/strings'

export function RequireAuth() {
  const { user, loading } = useAuth()
  if (loading)
    return (
      <main className="page">
        <div className="spinner" />
      </main>
    )
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

export function Layout() {
  const online = useOnline()
  return (
    <>
      {!online ? (
        <div className="banner" style={{ margin: '8px 16px 0' }}>
          {S.common.offline}
        </div>
      ) : null}
      <Outlet />
      <TabBar />
    </>
  )
}

function useOnline(): boolean {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}
