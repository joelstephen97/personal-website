export const KEY = 'theme'

/** Runs before the first paint: sets the theme, and tells CSS that JavaScript is here to place the cards. */
export const boot = `(()=>{const d=document.documentElement,c=d.classList;let t;try{t=localStorage.getItem('${KEY}')}catch{}c.toggle('dark',t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches);c.add('js');setTimeout(()=>{window.__ready||c.remove('js')},8000)})()`
