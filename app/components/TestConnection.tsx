'use client'
import { useEffect, useState } from 'react'

export default function TestConnection() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading')

  useEffect(() => {
    fetch('/api/health')
      .then(res => res.json())
      .then(data => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [])

  return (
    <div className="p-4">
      <p>Status: {status}</p>
    </div>
  )
}