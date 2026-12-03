import { Sun, Moon, History, FlaskConical, Calculator } from 'lucide-react'

/**
 * Top navigation header with the TOP CALCULATOR logo, mode toggles,
 * angle unit switcher, history toggle, and dark/light theme switcher.
 */
export function Header({
  isScientific,
  onToggleScientific,
  angleMode,
  onToggleAngleMode,
  theme,
  onToggleTheme,
  showHistory,
  onToggleHistory,
  historyCount,
}) {
  return (
    <header className="top-header">
      <div className="brand-group">
        <div className="logo-mark" aria-hidden="true">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <rect
              x="3"
              y="2.5"
              width="18"
              height="19"
              rx="5"
              stroke="currentColor"
              strokeWidth="2"
            />
            <rect x="6.5" y="6" width="11" height="4" rx="1.5" fill="currentColor" />
            <circle cx="8" cy="13.5" r="1.25" fill="currentColor" />
            <circle cx="12" cy="13.5" r="1.25" fill="currentColor" />
            <circle cx="16" cy="13.5" r="1.25" fill="currentColor" />
            <circle cx="8" cy="17.5" r="1.25" fill="currentColor" />
            <circle cx="12" cy="17.5" r="1.25" fill="currentColor" />
            <rect x="14.75" y="16.25" width="2.5" height="2.5" rx="0.75" fill="#A855F7" />
          </svg>
        </div>
        <div className="brand-text">
          <h1 className="brand-title">TOP CALCULATOR</h1>
          <span className="brand-subtitle">Scientific Precision</span>
        </div>
      </div>

      <div className="header-actions">
        <button
          type="button"
          className={`pill-btn ${isScientific ? 'is-active' : ''}`}
          onClick={onToggleScientific}
          aria-pressed={isScientific}
          title="Toggle Scientific Mode"
        >
          {isScientific ? <FlaskConical size={15} /> : <Calculator size={15} />}
          <span>{isScientific ? 'Scientific' : 'Standard'}</span>
        </button>

        {isScientific && (
          <button
            type="button"
            className="pill-btn angle-btn"
            onClick={onToggleAngleMode}
            title="Switch between Degrees and Radians"
          >
            {angleMode}
          </button>
        )}

        <button
          type="button"
          className={`pill-btn ${showHistory ? 'is-active' : ''}`}
          onClick={onToggleHistory}
          aria-pressed={showHistory}
          title="Toggle Calculation History"
        >
          <History size={15} />
          <span className="hide-xs">History</span>
          {historyCount > 0 && <span className="badge-count">{historyCount}</span>}
        </button>

        <button
          type="button"
          className="icon-toggle-btn"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  )
}
