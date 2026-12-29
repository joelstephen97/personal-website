import type { ReactNode } from 'react'
import { Nav } from '../../shared/nav'
import '../../shared/base.css'

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body><Nav zone="docs" /><main>{children}</main></body></html>
}
