// Prints cv/cv.html to public/Joel-Stephen-CV.pdf with the Edge or Chrome that is already installed.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const { ProgramFiles = '', 'ProgramFiles(x86)': x86 = '', BROWSER } = process.env
const browser = [
  BROWSER,
  join(x86, 'Microsoft/Edge/Application/msedge.exe'),
  join(ProgramFiles, 'Microsoft/Edge/Application/msedge.exe'),
  join(ProgramFiles, 'Google/Chrome/Application/chrome.exe'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p))
if (!browser) throw new Error('No Edge or Chrome found. Set BROWSER to one.')

const out = resolve('public/Joel-Stephen-CV.pdf')
const profile = mkdtempSync(join(tmpdir(), 'cv-'))
try {
  execFileSync(browser, ['--headless=new', '--disable-gpu', `--user-data-dir=${profile}`, '--allow-file-access-from-files', '--no-pdf-header-footer', `--print-to-pdf=${out}`, pathToFileURL(resolve('cv/cv.html')).href], { stdio: 'ignore' })
} finally {
  rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
}
console.log(`Wrote ${out}`)
