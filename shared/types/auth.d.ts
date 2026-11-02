declare module '#auth-utils' {
  interface User {
    id: number
    email: string
    name: string
    role: 'superadmin' | 'admin' | 'editor' | 'penulis' | string
    bidang?: string | null
  }
}

export {}
