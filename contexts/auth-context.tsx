"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth"
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore"

import { auth, db } from "@/lib/firebase"

export interface AuthUser {
  id: string
  email: string
  name: string
  role: "user" | "admin"
}

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  register: (name: string, email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const ADMIN_EMAIL = "admin@simplemvp.com"

function toErrorMessage(err: unknown): string {
  const code = (err as { code?: string })?.code ?? ""
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "이메일 또는 비밀번호가 올바르지 않습니다."
    case "auth/email-already-in-use":
      return "이미 사용 중인 이메일입니다."
    case "auth/weak-password":
      return "비밀번호는 6자 이상이어야 합니다."
    case "auth/invalid-email":
      return "이메일 형식이 올바르지 않습니다."
    case "auth/too-many-requests":
      return "시도 횟수가 많습니다. 잠시 후 다시 시도해 주세요."
    case "auth/network-request-failed":
      return "네트워크 오류가 발생했습니다. 연결을 확인해 주세요."
    case "auth/operation-not-allowed":
      return "이메일/비밀번호 로그인이 비활성화되어 있습니다. Firebase 콘솔에서 활성화해 주세요."
    default:
      return "요청을 처리하지 못했습니다. 잠시 후 다시 시도해 주세요."
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        setUser(null)
        setLoading(false)
        return
      }
      let role: "user" | "admin" = fbUser.email === ADMIN_EMAIL ? "admin" : "user"
      let name = fbUser.displayName ?? ""
      try {
        const snap = await getDoc(doc(db, "users", fbUser.uid))
        if (snap.exists()) {
          const data = snap.data()
          role = data.role === "admin" ? "admin" : role
          name = data.name || name
        }
      } catch {
        // Firestore를 읽지 못해도 로그인 자체는 유지한다.
      }
      setUser({
        id: fbUser.uid,
        email: fbUser.email ?? "",
        name: name || fbUser.email?.split("@")[0] || "회원",
        role,
      })
      setLoading(false)
    })
    return unsubscribe
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password)
    } catch (err) {
      throw new Error(toErrorMessage(err))
    }
  }, [])

  const register = useCallback(async (name: string, email: string, password: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password)
      await updateProfile(cred.user, { displayName: name })
      const role = email === ADMIN_EMAIL ? "admin" : "user"
      await setDoc(doc(db, "users", cred.user.uid), {
        name,
        email,
        role,
        createdAt: serverTimestamp(),
      })
      setUser({ id: cred.user.uid, email, name, role })
    } catch (err) {
      if (err instanceof Error && !("code" in err)) throw err
      throw new Error(toErrorMessage(err))
    }
  }, [])

  const logout = useCallback(() => {
    void signOut(auth)
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
