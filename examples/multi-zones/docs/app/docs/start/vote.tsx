'use client'
import { useState } from 'react'
import { vote } from './actions'

export function Vote() {
  const [said, setSaid] = useState('Was this helpful?')
  return <button onClick={async () => { try { setSaid(await vote()) } catch { setSaid('Refused') } }}>{said}</button>
}
