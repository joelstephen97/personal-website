'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

const moved: Record<string, string> = { '#skills': '/experience#skills', '#scamshield': '/scamshield#try' }

/** Parts of the home page that have moved. Old links still lead to them. */
export function Moved() {
  const router = useRouter()
  useEffect(() => {
    const to = moved[location.hash]
    if (to) router.replace(to)
  }, [router])
  return null
}
