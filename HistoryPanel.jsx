import { Trash2, Clock, RotateCcw } from 'lucide-react'

/**
 * Reusable history sidebar/drawer displaying past calculations stored
 * in localStorage, allowing users to click an entry to reuse it.
 */
export function HistoryPanel({
  history,
  onSelectEntry,
  onDeleteEntry,
  onClearHistory,
}) {
  return (
    <aside className="history-card" aria-label="Calculation history">
      <div className="history-header">
        <div className="history-title-wrap">
          <Clock size={16} aria-hidden="true" />
          <h2>History</h2>
        </div>

        {history.length > 0 && (
          <button
            type="button"
            className="clear-history-btn"
            onClick={onClearHistory}
            title="Clear all calculation history"
          >
            <Trash2 size={14} />
            <span>Clear</span>
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div className="history-empty">
          <RotateCcw size={24} aria-hidden="true" />
          <p>No calculations yet.</p>
          <span>Press = or Enter to save results automatically.</span>
        </div>
      ) : (
        <ul className="history-list">
          {history.map((item) => (
            <li key={item.id} className="history-item">
              <button
                type="button"
                className="history-select-btn"
                onClick={() => onSelectEntry(item)}
                title="Click to load this calculation"
              >
                <span className="history-expr">{item.expression}</span>
                <span className="history-res">= {item.result}</span>
                <span className="history-meta">
                  {item.angleMode} • {item.timestamp}
                </span>
              </button>

              <button
                type="button"
                className="history-delete-btn"
                onClick={() => onDeleteEntry(item.id)}
                aria-label={`Delete ${item.expression}`}
                title="Delete entry"
              >
                <Trash2 size={14} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  )
}
