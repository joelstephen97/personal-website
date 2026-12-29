import Image from 'next/image'
import { Vote } from './vote'

export default function Page() {
  return <><h1>Getting started</h1><Image src="/docs-static/map.png" alt="" width={64} height={64} /><p><Vote /></p></>
}
