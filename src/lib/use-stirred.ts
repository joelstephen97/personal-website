'use client'
import { useEffect, useState } from 'react'
import { stirred } from './stirred'

/** True from the first sign of a person. */
export function useStirred() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    let alive = true
    void stirred().then(() => alive && setOn(true))
    return () => {
      alive = false
    }
  }, [])
  return on
}
