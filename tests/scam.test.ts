import { describe, expect, it } from 'vitest'
import { check, hostOf } from '@/lib/scam/check'

describe('reading an address', () => {
  it('finds the host in whatever was typed', () => {
    expect(hostOf('https://www.Example.com/a?b#c')).toBe('www.example.com')
    expect(hostOf('paypal.com@evil.example/login')).toBe('evil.example')
    expect(hostOf('  example.com. ')).toBe('example.com')
    expect(hostOf('hello')).toBeNull()
    expect(hostOf('not an address')).toBeNull()
    expect(hostOf('')).toBeNull()
  })
})

describe('the verdict', () => {
  it.each(['paypa1-login.com', 'secure-netflix.account-check.top', 'arnazon.com', 'micros0ft-support.xyz', 'paypal.com.verify-account.click', 'faceb00k.com', 'whatsap.com'])('%s is dangerous', (a) => {
    expect(check(a)?.level).toBe('dangerous')
  })
  it.each(['paypal.com', 'www.paypal.com', 'github.com', 'joelstephen97.github.io', 'joelstephen.vercel.app', 'bbc.co.uk', 'pineapple.com', 'wikipedia.org', 'accounts.google.com', 'steamboat.com'])('%s is fine', (a) => {
    expect(check(a)?.level).toBe('safe')
  })
  it('names the brand being copied', () => {
    expect(check('paypa1-login.com')?.brand).toBe('PayPal')
    expect(check('arnazon.com')?.brand).toBe('Amazon')
  })
  it('points to an address that is itself fine', () => {
    for (const a of ['paypa1-login.com', 'stearn-login.com', 'faceb00k.com']) expect(check(check(a)!.home!)?.level).toBe('safe')
  })
  it('is only suspicious when the signs are weak', () => {
    expect(check('my-shop.xyz')?.level).toBe('suspicious')
  })
})
