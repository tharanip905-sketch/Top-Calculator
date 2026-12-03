import { useState, useEffect, useMemo, useCallback } from 'react'
import { Header } from './components/Header'
import { Display } from './components/Display'
import { Keypad } from './components/Keypad'
import { HistoryPanel } from './components/HistoryPanel'
import {
  evaluateExpression,
  appendToExpression,
  deleteLastToken,
  toggleSignInExpression,
} from './utils/mathEngine'

const HISTORY_STORAGE_KEY = 'top_calculator_history_v1'
const THEME_STORAGE_KEY = 'top_calculator_theme_v1'

export default function App() {
  const [expression, setExpression] = useState('')
  const [result, setResult] = useState('')
  const [error, setError] = useState('')
  const [justEvaluated, setJustEvaluated] = useState(false)

  const [isScientific, setIsScientific] = useState(true)
  const [angleMode, setAngleMode] = useState('DEG')
  const [showHistory, setShowHistory] = useState(true)

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY)
      return saved === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })

  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(HISTORY_STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  // Persist theme and history in localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage errors
    }
  }, [theme])

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history))
    } catch {
      // Ignore storage errors
    }
  }, [history])

  // Live preview of valid expressions while typing
  const livePreview = useMemo(() => {
    if (!expression || justEvaluated) return ''
    const evalCheck = evaluateExpression(expression, angleMode, { autoClose: false })
    if (!evalCheck.ok) return ''
    // Avoid showing preview if expression is just a plain number
    if (/^-?\d+\.?\d*$/.test(expression)) return ''
    return evalCheck.formatted
  }, [expression, angleMode, justEvaluated])

  const handleInput = useCallback(
    (token) => {
      setError('')
      const baseExpr = justEvaluated && result ? result : expression
      const nextExpr = appendToExpression(baseExpr, token, justEvaluated)
      setExpression(nextExpr)
      setResult('')
      setJustEvaluated(false)
    },
    [expression, result, justEvaluated]
  )

  const handleClear = useCallback(() => {
    setExpression('')
    setResult('')
    setError('')
    setJustEvaluated(false)
  }, [])

  const handleDelete = useCallback(() => {
    setError('')
    if (justEvaluated) {
      setResult('')
      setJustEvaluated(false)
    }
    setExpression((prev) => deleteLastToken(prev))
  }, [justEvaluated])

  const handleToggleSign = useCallback(() => {
    setError('')
    if (justEvaluated && result) {
      const toggled = toggleSignInExpression(result)
      setExpression(toggled)
      setResult('')
      setJustEvaluated(false)
      return
    }
    setExpression((prev) => toggleSignInExpression(prev))
  }, [justEvaluated, result])

  const handleEvaluate = useCallback(() => {
    if (!expression) return

    const evaluated = evaluateExpression(expression, angleMode, { autoClose: true })
    if (!evaluated.ok) {
      setError(evaluated.error || 'Invalid expression')
      setResult('')
      return
    }

    setError('')
    setExpression(evaluated.normalizedExpr)
    setResult(evaluated.formatted)
    setJustEvaluated(true)

    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      expression: evaluated.normalizedExpr,
      result: evaluated.formatted,
      angleMode,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    setHistory((prev) => [entry, ...prev].slice(0, 30))
  }, [expression, angleMode])

  const handleSelectHistory = (item) => {
    setExpression(item.expression)
    setResult(item.result)
    setError('')
    setJustEvaluated(true)
  }

  const handleDeleteHistoryEntry = (id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id))
  }

  const handleClearHistory = () => {
    setHistory([])
  }

  // Full keyboard input support
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return

      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return

      const { key } = e

      if (/^[0-9.]$/.test(key) || key === '(' || key === ')' || key === '^' || key === '%') {
        e.preventDefault()
        handleInput(key)
        return
      }

      if (key === '+' || key === '-') {
        e.preventDefault()
        handleInput(key)
        return
      }

      if (key === '*') {
        e.preventDefault()
        handleInput('×')
        return
      }

      if (key === '/') {
        e.preventDefault()
        handleInput('÷')
        return
      }

      if (key === 'Enter' || key === '=') {
        e.preventDefault()
        handleEvaluate()
        return
      }

      if (key === 'Backspace') {
        e.preventDefault()
        handleDelete()
        return
      }

      if (key === 'Escape' || key === 'Delete') {
        e.preventDefault()
        handleClear()
        return
      }

      // Scientific keyboard shortcuts
      const lower = key.toLowerCase()
      const shortcuts = {
        p: 'π',
        e: 'e',
        r: '√(',
        s: 'sin(',
        c: 'cos(',
        t: 'tan(',
        l: 'log(',
        n: 'ln(',
      }
      if (shortcuts[lower]) {
        e.preventDefault()
        handleInput(shortcuts[lower])
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleInput, handleEvaluate, handleDelete, handleClear])

  return (
    <div className={`app-wrapper theme-${theme}`}>
      <div className="ambient-orb orb-1" aria-hidden="true" />
      <div className="ambient-orb orb-2" aria-hidden="true" />

      <div className="app-container">
        <Header
          isScientific={isScientific}
          onToggleScientific={() => setIsScientific((prev) => !prev)}
          angleMode={angleMode}
          onToggleAngleMode={() =>
            setAngleMode((prev) => (prev === 'DEG' ? 'RAD' : 'DEG'))
          }
          theme={theme}
          onToggleTheme={() =>
            setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
          }
          showHistory={showHistory}
          onToggleHistory={() => setShowHistory((prev) => !prev)}
          historyCount={history.length}
        />

        <main className={`workspace-grid ${showHistory ? 'with-history' : 'single-col'}`}>
          <section className="glass-card calculator-card" aria-label="Calculator">
            <Display
              expression={expression}
              result={result}
              livePreview={livePreview}
              error={error}
              isScientific={isScientific}
              angleMode={angleMode}
            />

            <Keypad
              isScientific={isScientific}
              onInput={handleInput}
              onClear={handleClear}
              onDelete={handleDelete}
              onToggleSign={handleToggleSign}
              onEvaluate={handleEvaluate}
            />

            <p className="keyboard-hint">
              Keyboard: <code>0–9</code>, <code>+ - * / ^ % ( )</code>,{' '}
              <code>Enter</code> (=), <code>Backspace</code> (DEL), <code>Esc</code> (AC)
            </p>
          </section>

          {showHistory && (
            <div className="glass-card history-wrapper">
              <HistoryPanel
                history={history}
                onSelectEntry={handleSelectHistory}
                onDeleteEntry={handleDeleteHistoryEntry}
                onClearHistory={handleClearHistory}
              />
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
