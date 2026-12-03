import { useState } from 'react'
import { Copy, Check, AlertCircle } from 'lucide-react'

/**
 * Calculator screen displaying the live expression, preview or final result,
 * mode badges, copy action, and clear math error messages.
 */
export function Display({
  expression,
  result,
  livePreview,
  error,
  isScientific,
  angleMode,
}) {
  const [copied, setCopied] = useState(false)

  const shownValue = error ? 'Error' : result || livePreview || '0'
  const isPreview = !error && !result && Boolean(livePreview)

  const handleCopy = async () => {
    if (error || (!result && !livePreview)) return
    try {
      await navigator.clipboard.writeText(result || livePreview)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="display-panel" aria-label="Calculator display">
      <div className="display-meta">
        <div className="display-badges">
          <span className="meta-chip">{isScientific ? 'SCI' : 'STD'}</span>
          {isScientific && <span className="meta-chip">{angleMode}</span>}
        </div>

        <button
          type="button"
          className="copy-btn"
          onClick={handleCopy}
          disabled={Boolean(error) || (!result && !livePreview)}
          aria-label="Copy result to clipboard"
          title="Copy result"
        >
          {copied ? <Check size={14} /> : <Copy size={14} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      <div className="expression-line" title={expression || '0'}>
        {expression || '0'}
      </div>

      <div
        className={`result-line ${isPreview ? 'is-preview' : ''} ${
          error ? 'is-error' : ''
        }`}
        aria-live="polite"
      >
        {shownValue}
      </div>

      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </section>
  )
}
