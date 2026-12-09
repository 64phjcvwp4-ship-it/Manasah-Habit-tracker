import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore'
import {
  auth,
  db,
  ensurePersistentAuth,
  googleProvider,
  handleFirestoreError,
  OperationType,
  VALIDATION_LIMITS,
} from '../firebase'

interface AuthContextValue {
  user: User | null
  authReady: boolean
  accountReady: boolean
  signingIn: boolean
  authError: string | null
  suggestNewTab: boolean
  openedInNewTab: boolean
  newTabSignInUrl: string
  clearAuthError: () => void
  signInWithGoogle: () => Promise<void>
  switchAccount: () => Promise<void>
  signOutUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function buildNewTabSignInUrl(): string {
  try {
    const url = new URL(window.location.href)
    url.searchParams.set('signin', 'newtab')
    return url.toString()
  } catch {
    return '?signin=newtab'
  }
}

function consumeNewTabSignInFlag(): boolean {
  try {
    const url = new URL(window.location.href)
    if (url.searchParams.get('signin') === 'newtab') {
      url.searchParams.delete('signin')
      window.history.replaceState({}, '', url.toString())
      return true
    }
  } catch {
    // ignore URL parsing errors
  }
  return false
}

function sanitizeDisplayName(user: User): string {
  const raw = (user.displayName || user.email?.split('@')[0] || 'Maloxie Member').trim()
  return (raw || 'Maloxie Member').slice(0, VALIDATION_LIMITS.MAX_DISPLAY_NAME_LENGTH)
}

function sanitizeEmail(user: User): string {
  const raw = (user.email || '').trim()
  return raw.slice(0, VALIDATION_LIMITS.MAX_EMAIL_LENGTH)
}

function sanitizePhotoURL(user: User): string {
  const raw = (user.photoURL || '').trim()
  return raw.slice(0, VALIDATION_LIMITS.MAX_PHOTO_URL_LENGTH)
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [accountReady, setAccountReady] = useState(false)
  const [signingIn, setSigningIn] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [suggestNewTab, setSuggestNewTab] = useState(false)
  const [openedInNewTab, setOpenedInNewTab] = useState<boolean>(() => consumeNewTabSignInFlag())
  const [fatalError, setFatalError] = useState<Error | null>(null)
  const attemptsRef = useRef(0)

  const newTabSignInUrl = useMemo(() => buildNewTabSignInUrl(), [])

  if (fatalError) {
    throw fatalError
  }

  useEffect(() => {
    let active = true
    let hydrated = false

    void auth.authStateReady().then(() => {
      hydrated = true
      if (!active) return
      setUser(auth.currentUser)
      setAuthReady(true)
    })

    const unsubscribe = onAuthStateChanged(auth, async nextUser => {
      if (!active) return
      setUser(nextUser)
      if (hydrated || nextUser) {
        setAuthReady(true)
      }

      if (!nextUser) {
        setAccountReady(false)
        return
      }

      if (!nextUser.emailVerified) {
        setAccountReady(false)
        setAuthError('Please verify your Google account email before syncing.')
        return
      }

      attemptsRef.current = 0
      setSuggestNewTab(false)
      setOpenedInNewTab(false)
      setSigningIn(false)
      setAccountReady(false)

      try {
        if ('BroadcastChannel' in window) {
          const channel = new BroadcastChannel('maloxie-auth')
          channel.postMessage({ type: 'signed-in', uid: nextUser.uid })
          channel.close()
        }
      } catch {
        // ignore BroadcastChannel errors
      }

      const uid = nextUser.uid
      const displayName = sanitizeDisplayName(nextUser)
      const userPath = `users/${uid}`
      const privatePath = `users/${uid}/private/info`

      try {
        const userRef = doc(db, 'users', uid)
        let userSnap
        try {
          userSnap = await getDoc(userRef)
        } catch (err) {
          handleFirestoreError(err, OperationType.GET, userPath)
        }

        if (!userSnap.exists()) {
          try {
            await setDoc(userRef, {
              ownerId: uid,
              displayName,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            })
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, userPath)
          }
        } else {
          const existingName = userSnap.data()?.displayName
          if (existingName !== displayName) {
            try {
              await updateDoc(userRef, {
                displayName,
                updatedAt: serverTimestamp(),
              })
            } catch (err) {
              handleFirestoreError(err, OperationType.UPDATE, userPath)
            }
          }
        }

        const email = sanitizeEmail(nextUser)
        const photoURL = sanitizePhotoURL(nextUser)
        if (email.length >= 3) {
          const privateRef = doc(db, 'users', uid, 'private', 'info')
          let privateSnap
          try {
            privateSnap = await getDoc(privateRef)
          } catch (err) {
            handleFirestoreError(err, OperationType.GET, privatePath)
          }

          if (!privateSnap.exists()) {
            try {
              await setDoc(privateRef, {
                ownerId: uid,
                email,
                photoURL,
                updatedAt: serverTimestamp(),
              })
            } catch (err) {
              handleFirestoreError(err, OperationType.CREATE, privatePath)
            }
          } else {
            const data = privateSnap.data()
            if (data?.email !== email || data?.photoURL !== photoURL) {
              try {
                await updateDoc(privateRef, {
                  email,
                  photoURL,
                  updatedAt: serverTimestamp(),
                })
              } catch (err) {
                handleFirestoreError(err, OperationType.UPDATE, privatePath)
              }
            }
          }
        }

        if (active) {
          setAccountReady(true)
          setAuthError(null)
        }
      } catch (err) {
        if (active) {
          setFatalError(err instanceof Error ? err : new Error(String(err)))
        }
      }
    })

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  // Sync sign-in, account switch, or sign-out across open tabs
  useEffect(() => {
    if (!('BroadcastChannel' in window)) return
    let channel: BroadcastChannel | null = null
    try {
      channel = new BroadcastChannel('maloxie-auth')
      channel.onmessage = event => {
        if (event.data?.type === 'signed-in' && event.data?.uid !== auth.currentUser?.uid) {
          void auth.authStateReady().then(() => {
            setUser(auth.currentUser)
          })
        } else if (event.data?.type === 'signed-out' && auth.currentUser) {
          void auth.authStateReady().then(() => {
            setUser(auth.currentUser)
          })
        }
      }
    } catch {
      // ignore BroadcastChannel errors
    }
    return () => {
      channel?.close()
    }
  }, [])

  // Offer new-tab escape hatch automatically if sign-in stays pending
  useEffect(() => {
    if (!signingIn) return
    const suggestTimer = window.setTimeout(() => {
      setSuggestNewTab(true)
    }, 5000)
    const resetTimer = window.setTimeout(() => {
      setSigningIn(false)
      setSuggestNewTab(true)
    }, 20000)
    return () => {
      window.clearTimeout(suggestTimer)
      window.clearTimeout(resetTimer)
    }
  }, [signingIn])

  const runGoogleAuthPopup = useCallback(async (isSwitch: boolean) => {
    attemptsRef.current += 1
    if (attemptsRef.current >= 2) {
      setSuggestNewTab(true)
    }

    setSigningIn(true)
    setAuthError(null)
    try {
      await ensurePersistentAuth()
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: string }).code) : ''
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        if (!isSwitch && attemptsRef.current >= 2) {
          setSuggestNewTab(true)
          setAuthError('Sign-in popup did not finish. Try opening sign-in in a new tab instead.')
        } else {
          setAuthError(null)
        }
      } else if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment' ||
        code === 'auth/web-storage-unsupported'
      ) {
        setSuggestNewTab(true)
        setAuthError('Sign-in popup was blocked in this view. Open sign-in in a new tab to continue.')
      } else {
        setSuggestNewTab(true)
        setAuthError(err instanceof Error ? err.message : 'Unable to sign in right now.')
      }
    } finally {
      setSigningIn(false)
    }
  }, [])

  const signInWithGoogle = useCallback(async () => {
    await runGoogleAuthPopup(false)
  }, [runGoogleAuthPopup])

  const switchAccount = useCallback(async () => {
    await runGoogleAuthPopup(true)
  }, [runGoogleAuthPopup])

  const signOutUser = useCallback(async () => {
    setAuthError(null)
    attemptsRef.current = 0
    setSuggestNewTab(false)
    try {
      await signOut(auth)
      try {
        if ('BroadcastChannel' in window) {
          const channel = new BroadcastChannel('maloxie-auth')
          channel.postMessage({ type: 'signed-out' })
          channel.close()
        }
      } catch {
        // ignore BroadcastChannel errors
      }
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign out.')
    }
  }, [])

  const clearAuthError = useCallback(() => setAuthError(null), [])

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        accountReady,
        signingIn,
        authError,
        suggestNewTab,
        openedInNewTab,
        newTabSignInUrl,
        clearAuthError,
        signInWithGoogle,
        switchAccount,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return ctx
}
