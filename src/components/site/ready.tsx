'use client'
import { useEffect } from 'react'

/** Tells the boot script that the page woke up. If it never does, the cards are shown as a plain page instead. */
export function Ready() {
  useEffect(() => {
    ;(window as { __ready?: boolean }).__ready = true
  }, [])
  return null
}
