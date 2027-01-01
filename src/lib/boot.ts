export const KEY = 'theme'
/** The colour of the browser's own bar on a phone: the same as the page. */
export const bar = { light: '#eceff5', dark: '#0c121f' }

/**
 * Runs before the first paint: sets the theme, and tells CSS that JavaScript is here to place the cards.
 * If a script fails, the cards are shown as a plain page. A slow script gets its time, so nothing jumps under someone who is reading.
 */
export const boot = `(()=>{const d=document.documentElement,c=d.classList;let t;try{t=localStorage.getItem('${KEY}')}catch{}c.toggle('dark',t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches);c.add('js');const p=()=>{window.__ready||c.remove('js')};addEventListener('error',e=>{e.target.tagName==='SCRIPT'&&e.target.src.includes('/_next/')&&p()},true);addEventListener('load',()=>setTimeout(p,4000));setTimeout(p,25000)})()`
