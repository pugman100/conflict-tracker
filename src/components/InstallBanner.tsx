import { useState } from 'react'

const KEY = 'installBannerDismissed'

function isIOS(): boolean {
  const ua = navigator.userAgent
  // iPadOS reports itself as a Mac, so also check for a touch screen.
  return /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

function isInstalled(): boolean {
  return (
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches
  )
}

/** Shown to iPhone visitors in the browser until they dismiss it or open the installed app. */
export default function InstallBanner() {
  const [show, setShow] = useState(() => isIOS() && !isInstalled() && !localStorage.getItem(KEY))
  const [open, setOpen] = useState(false)

  if (!show) return null

  const dismiss = () => {
    localStorage.setItem(KEY, '1')
    setShow(false)
  }

  return (
    <aside className="install" aria-label="Add to Home Screen">
      <div className="install-head">
        <img src={`${import.meta.env.BASE_URL}apple-touch-icon.png`} alt="" className="install-icon" />
        <div className="install-text">
          <strong>Add to your Home Screen</strong>
          <span>Conflict Tracker is designed to be used like an app, full screen and one tap away at all times.</span>
        </div>
        <button className="install-close" aria-label="Close" onClick={dismiss}>×</button>
      </div>

      {!open ? (
        <button className="install-toggle" onClick={() => setOpen(true)}>Show me how</button>
      ) : (
        <ol className="install-steps">
          <li>
            <div>
              Tap the <b>Share</b> button in Safari's bottom bar.
              <Pic><ShareGlyph /></Pic>
            </div>
          </li>
          <li>
            <div>
              Scroll down and tap <b>Add to Home Screen</b>.
              <small>Can't see it? Tap <b>View More</b> first.</small>
              <Pic wide><MenuRow /></Pic>
            </div>
          </li>
          <li>
            <div>
              Leave <b>Open as Web App</b> switched on and tap <b>Add</b>. The name and icon are already
              filled in, so there's nothing to type.
              <Pic wide><AddSheet /></Pic>
            </div>
          </li>
        </ol>
      )}
    </aside>
  )
}

function Pic({ children, wide }: { children: React.ReactNode; wide?: boolean }) {
  return <div className={'install-pic' + (wide ? ' wide' : '')} aria-hidden="true">{children}</div>
}

const BLUE = '#0a84ff'

const ShareGlyph = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke={BLUE} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 16h-3v17h18V16h-3" />
    <path d="M20 6v18M14.5 11.5 20 6l5.5 5.5" />
  </svg>
)

const MenuRow = () => (
  <svg width="190" height="40" viewBox="0 0 190 40">
    <rect x="1" y="1" width="188" height="38" rx="10" fill="#fff" stroke="#e5e5ea" />
    <text x="12" y="25" fontSize="11.5" fontFamily="-apple-system, system-ui, sans-serif" fill="#1c1c1e">Add to Home Screen</text>
    <g fill="none" stroke="#1c1c1e" strokeWidth="1.6" strokeLinecap="round">
      <rect x="162" y="11" width="17" height="17" rx="4" />
      <path d="M170.5 15v9M166 19.5h9" />
    </g>
  </svg>
)

const AddSheet = () => (
  <svg width="190" height="40" viewBox="0 0 190 40" fontFamily="-apple-system, system-ui, sans-serif">
    <rect x="1" y="1" width="188" height="38" rx="10" fill="#fff" stroke="#e5e5ea" />
    <text x="10" y="24.5" fontSize="10.5" fill="#1c1c1e">Open as Web App</text>
    <rect x="114" y="12" width="28" height="16" rx="8" fill="#34c759" />
    <circle cx="134" cy="20" r="6.5" fill="#fff" />
    <rect x="149" y="9" width="35" height="22" rx="11" fill={BLUE} />
    <text x="166.5" y="24" textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#fff">Add</text>
  </svg>
)
