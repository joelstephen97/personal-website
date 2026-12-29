import type { ReactNode } from 'react'
import { Nav } from '../../shared/nav'
import '../../shared/base.css'
import { Rules } from './rules'

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><Nav zone="web" /><main>{children}</main><Rules /></body></html>
}
