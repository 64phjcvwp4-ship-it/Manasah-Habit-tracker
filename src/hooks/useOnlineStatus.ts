import { useEffect, useRef, useState } from 'react'

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  )
  const [reconnected, setReconnected] = useState(false)
  const wasOfflineRef = useRef(false)

  useEffect(() => {
    let timer: number | undefined

    const handleOnline = () => {
      setIsOnline(true)
      if (wasOfflineRef.current) {
        wasOfflineRef.current = false
        setReconnected(true)
        window.clearTimeout(timer)
        timer = window.setTimeout(() => setReconnected(false), 3500)
      }
    }

    const handleOffline = () => {
      wasOfflineRef.current = true
      setReconnected(false)
      setIsOnline(false)
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  return { isOnline, reconnected }
}
