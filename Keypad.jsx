/**
 * Reusable calculator button with semantic styling variants and keyboard hints.
 */
export function CalcButton({
  label,
  ariaLabel,
  variant = 'number',
  onClick,
  className = '',
}) {
  return (
    <button
      type="button"
      className={`calc-btn btn-${variant} ${className}`}
      onClick={onClick}
      aria-label={ariaLabel || label}
    >
      <span>{label}</span>
    </button>
  )
}

/**
 * Standard and Scientific keypads built with reusable CalcButton components.
 */
export function Keypad({
  isScientific,
  onInput,
  onClear,
  onDelete,
  onToggleSign,
  onEvaluate,
}) {
  const scientificButtons = [
    { label: 'sin', token: 'sin(', aria: 'Sine' },
    { label: 'cos', token: 'cos(', aria: 'Cosine' },
    { label: 'tan', token: 'tan(', aria: 'Tangent' },
    { label: '√', token: '√(', aria: 'Square root' },
    { label: 'log', token: 'log(', aria: 'Logarithm base 10' },
    { label: 'ln', token: 'ln(', aria: 'Natural logarithm' },
    { label: 'x²', token: '^2', aria: 'Square' },
    { label: 'xʸ', token: '^', aria: 'Power' },
    { label: '(', token: '(', aria: 'Open parenthesis' },
    { label: ')', token: ')', aria: 'Close parenthesis' },
    { label: 'π', token: 'π', aria: 'Pi constant' },
    { label: 'e', token: 'e', aria: 'Euler number e' },
  ]

  return (
    <div className="keypad-wrapper">
      {isScientific && (
        <div
          className="keypad-grid scientific-grid"
          role="group"
          aria-label="Scientific functions"
        >
          {scientificButtons.map((btn) => (
            <CalcButton
              key={btn.label}
              label={btn.label}
              ariaLabel={btn.aria}
              variant={btn.token === 'π' || btn.token === 'e' ? 'constant' : 'sci'}
              onClick={() => onInput(btn.token)}
            />
          ))}
        </div>
      )}

      <div className="keypad-grid standard-grid" role="group" aria-label="Calculator keys">
        <CalcButton label="AC" ariaLabel="Clear all" variant="danger" onClick={onClear} />
        <CalcButton label="DEL" ariaLabel="Delete last" variant="utility" onClick={onDelete} />
        <CalcButton label="%" ariaLabel="Percentage" variant="utility" onClick={() => onInput('%')} />
        <CalcButton label="÷" ariaLabel="Divide" variant="operator" onClick={() => onInput('÷')} />

        <CalcButton label="7" variant="number" onClick={() => onInput('7')} />
        <CalcButton label="8" variant="number" onClick={() => onInput('8')} />
        <CalcButton label="9" variant="number" onClick={() => onInput('9')} />
        <CalcButton label="×" ariaLabel="Multiply" variant="operator" onClick={() => onInput('×')} />

        <CalcButton label="4" variant="number" onClick={() => onInput('4')} />
        <CalcButton label="5" variant="number" onClick={() => onInput('5')} />
        <CalcButton label="6" variant="number" onClick={() => onInput('6')} />
        <CalcButton label="−" ariaLabel="Subtract" variant="operator" onClick={() => onInput('-')} />

        <CalcButton label="1" variant="number" onClick={() => onInput('1')} />
        <CalcButton label="2" variant="number" onClick={() => onInput('2')} />
        <CalcButton label="3" variant="number" onClick={() => onInput('3')} />
        <CalcButton label="+" ariaLabel="Add" variant="operator" onClick={() => onInput('+')} />

        <CalcButton label="+/-" ariaLabel="Toggle positive or negative" variant="utility" onClick={onToggleSign} />
        <CalcButton label="0" variant="number" onClick={() => onInput('0')} />
        <CalcButton label="." ariaLabel="Decimal point" variant="number" onClick={() => onInput('.')} />
        <CalcButton label="=" ariaLabel="Equals" variant="equals" onClick={onEvaluate} />
      </div>
    </div>
  )
}
