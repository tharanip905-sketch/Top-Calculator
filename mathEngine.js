/**
 * Safe Scientific Math Engine for TOP CALCULATOR.
 * Parses and evaluates mathematical expressions without eval().
 */

const FUNCTIONS = new Set(['sin', 'cos', 'tan', 'log', 'ln', '√'])
const BINARY_OPS = new Set(['+', '-', '×', '÷', '*', '/', '^'])
const FUNCTION_PREFIXES = ['sin(', 'cos(', 'tan(', 'log(', 'ln(', '√(']

/**
 * Normalize display symbols and insert implicit multiplication tokens
 * (e.g., 2π -> 2 * π, 2(3+4) -> 2 * (3+4), (2)(3) -> (2) * (3)).
 */
function tokenize(expression) {
  const rawTokens = []
  let i = 0
  const len = expression.length

  while (i < len) {
    const ch = expression[i]

    if (ch === ' ' || ch === '\t') {
      i += 1
      continue
    }

    // Match number literals including decimals and scientific notation (e.g., 1.5e-7)
    if (/[0-9.]/.test(ch)) {
      const numMatch = expression
        .slice(i)
        .match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/)
      if (!numMatch) {
        throw new Error('Invalid number format')
      }
      const value = Number(numMatch[0])
      if (Number.isNaN(value)) {
        throw new Error('Invalid number')
      }
      rawTokens.push({ type: 'number', value })
      i += numMatch[0].length
      continue
    }

    // Match function names: sin, cos, tan, log, ln, √
    if (ch === '√') {
      rawTokens.push({ type: 'function', value: '√' })
      i += 1
      continue
    }

    if (/[a-zA-Z]/.test(ch)) {
      const wordMatch = expression.slice(i).match(/^[a-zA-Z]+/)
      const word = wordMatch[0]

      if (word === 'e') {
        rawTokens.push({ type: 'number', value: Math.E })
        i += 1
        continue
      }

      if (FUNCTIONS.has(word)) {
        rawTokens.push({ type: 'function', value: word })
        i += word.length
        continue
      }

      throw new Error(`Unknown symbol "${word}"`)
    }

    if (ch === 'π') {
      rawTokens.push({ type: 'number', value: Math.PI })
      i += 1
      continue
    }

    if (ch === '(') {
      rawTokens.push({ type: 'lparen', value: '(' })
      i += 1
      continue
    }

    if (ch === ')') {
      rawTokens.push({ type: 'rparen', value: ')' })
      i += 1
      continue
    }

    if (ch === '%') {
      rawTokens.push({ type: 'percent', value: '%' })
      i += 1
      continue
    }

    if (ch === '+' || ch === '-' || ch === '×' || ch === '*' || ch === '÷' || ch === '/' || ch === '^') {
      const normalized =
        ch === '*' ? '×' : ch === '/' ? '÷' : ch
      rawTokens.push({ type: 'operator', value: normalized })
      i += 1
      continue
    }

    throw new Error(`Invalid character "${ch}"`)
  }

  // Insert implicit multiplication where appropriate
  const tokens = []
  for (let idx = 0; idx < rawTokens.length; idx += 1) {
    const prev = tokens[tokens.length - 1]
    const curr = rawTokens[idx]

    const prevProducesValue =
      prev &&
      (prev.type === 'number' || prev.type === 'rparen' || prev.type === 'percent')
    const currStartsValue =
      curr.type === 'number' || curr.type === 'lparen' || curr.type === 'function'

    if (prevProducesValue && currStartsValue) {
      tokens.push({ type: 'operator', value: '×' })
    }

    tokens.push(curr)
  }

  return tokens
}

/**
 * Clean near-zero floating point noise (e.g., Math.sin(Math.PI) -> 0).
 */
function cleanFloat(num) {
  if (!Number.isFinite(num)) return num
  if (Math.abs(num) < 1e-12) return 0
  const rounded = Number(num.toPrecision(12))
  return rounded === 0 ? 0 : rounded
}

/**
 * Recursive descent parser respecting standard mathematical precedence:
 *   expression  -> term (('+' | '-') term)*
 *   term        -> power (('×' | '÷') power)*
 *   power       -> unary ('^' power)?          (right-associative)
 *   unary       -> ('+' | '-') unary | postfix
 *   postfix     -> primary ('%')*
 *   primary     -> NUMBER | '(' expression ')' | FUNCTION '(' expression ')'
 */
function parseAndEvaluate(tokens, angleMode = 'DEG') {
  let pos = 0

  const peek = () => tokens[pos]
  const consume = () => {
    const t = tokens[pos]
    pos += 1
    return t
  }

  function parseExpression() {
    let left = parseTerm()
    while (peek() && peek().type === 'operator' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value
      const right = parseTerm()
      left = op === '+' ? left + right : left - right
    }
    return left
  }

  function parseTerm() {
    let left = parsePower()
    while (peek() && peek().type === 'operator' && (peek().value === '×' || peek().value === '÷')) {
      const op = consume().value
      const right = parsePower()
      if (op === '÷') {
        if (right === 0) {
          throw new Error('Cannot divide by zero')
        }
        left = left / right
      } else {
        left = left * right
      }
    }
    return left
  }

  function parsePower() {
    const base = parseUnary()
    if (peek() && peek().type === 'operator' && peek().value === '^') {
      consume()
      const exponent = parsePower() // Right-associative: 2^3^2 = 2^(3^2)
      if (base === 0 && exponent < 0) {
        throw new Error('Cannot divide by zero')
      }
      const result = Math.pow(base, exponent)
      if (Number.isNaN(result)) {
        throw new Error('Invalid power operation')
      }
      return result
    }
    return base
  }

  function parseUnary() {
    if (peek() && peek().type === 'operator' && (peek().value === '+' || peek().value === '-')) {
      const op = consume().value
      const value = parseUnary()
      return op === '-' ? -value : value
    }
    return parsePostfix()
  }

  function parsePostfix() {
    let value = parsePrimary()
    while (peek() && peek().type === 'percent') {
      consume()
      value = value / 100
    }
    return value
  }

  function parsePrimary() {
    const token = peek()
    if (!token) {
      throw new Error('Incomplete expression')
    }

    if (token.type === 'number') {
      consume()
      return token.value
    }

    if (token.type === 'lparen') {
      consume()
      if (peek() && peek().type === 'rparen') {
        throw new Error('Empty parentheses')
      }
      const inner = parseExpression()
      if (!peek() || peek().type !== 'rparen') {
        throw new Error('Missing closing parenthesis')
      }
      consume()
      return inner
    }

    if (token.type === 'function') {
      const fnName = consume().value
      if (!peek() || peek().type !== 'lparen') {
        throw new Error(`Expected "(" after ${fnName}`)
      }
      consume()
      if (peek() && peek().type === 'rparen') {
        throw new Error(`Empty argument in ${fnName}()`)
      }
      const arg = parseExpression()
      if (!peek() || peek().type !== 'rparen') {
        throw new Error('Missing closing parenthesis')
      }
      consume()

      return applyFunction(fnName, arg, angleMode)
    }

    throw new Error('Invalid syntax')
  }

  const result = parseExpression()
  if (pos < tokens.length) {
    throw new Error('Unexpected trailing input')
  }
  return result
}

function applyFunction(name, arg, angleMode) {
  const toRadians = (val) => (angleMode === 'DEG' ? (val * Math.PI) / 180 : val)

  switch (name) {
    case 'sin':
      return cleanFloat(Math.sin(toRadians(arg)))
    case 'cos':
      return cleanFloat(Math.cos(toRadians(arg)))
    case 'tan': {
      const rad = toRadians(arg)
      const cosVal = cleanFloat(Math.cos(rad))
      if (cosVal === 0) {
        throw new Error(`tan(${arg}${angleMode === 'DEG' ? '°' : ''}) is undefined`)
      }
      return cleanFloat(Math.tan(rad))
    }
    case '√':
      if (arg < 0) {
        throw new Error('Cannot take √ of a negative number')
      }
      return cleanFloat(Math.sqrt(arg))
    case 'log':
      if (arg <= 0) {
        throw new Error('Logarithm input must be > 0')
      }
      return cleanFloat(Math.log10(arg))
    case 'ln':
      if (arg <= 0) {
        throw new Error('Natural log input must be > 0')
      }
      return cleanFloat(Math.log(arg))
    default:
      throw new Error(`Unsupported function "${name}"`)
  }
}

/**
 * Count unclosed opening parentheses and optionally auto-close them.
 */
export function autoCloseParentheses(expression) {
  let openCount = 0
  for (const ch of expression) {
    if (ch === '(') openCount += 1
    else if (ch === ')' && openCount > 0) openCount -= 1
  }
  return openCount > 0 ? expression + ')'.repeat(openCount) : expression
}

/**
 * Format a numeric result nicely for the calculator display.
 */
export function formatResult(value) {
  if (!Number.isFinite(value)) {
    throw new Error('Result is out of range')
  }
  const cleaned = cleanFloat(value)
  if (cleaned === 0) return '0'

  const abs = Math.abs(cleaned)
  if (abs >= 1e12 || (abs > 0 && abs < 1e-8)) {
    return cleaned.toExponential(6).replace(/\.?0+e/, 'e')
  }
  return String(Number(cleaned.toFixed(10)))
}

/**
 * Evaluate a mathematical expression safely.
 * Returns { ok: true, value, formatted, normalizedExpr } or { ok: false, error }.
 */
export function evaluateExpression(expression, angleMode = 'DEG', { autoClose = true } = {}) {
  const trimmed = expression.trim()
  if (!trimmed) {
    return { ok: false, error: '' }
  }

  try {
    const balanced = autoClose ? autoCloseParentheses(trimmed) : trimmed
    const tokens = tokenize(balanced)
    if (tokens.length === 0) {
      return { ok: false, error: '' }
    }
    const rawValue = parseAndEvaluate(tokens, angleMode)
    if (!Number.isFinite(rawValue)) {
      return { ok: false, error: 'Result is out of range' }
    }
    const formatted = formatResult(rawValue)
    return {
      ok: true,
      value: cleanFloat(rawValue),
      formatted,
      normalizedExpr: balanced,
    }
  } catch (err) {
    return {
      ok: false,
      error: err.message || 'Invalid expression',
    }
  }
}

/**
 * Smartly append a digit, decimal, operator, constant, or function to the expression.
 */
export function appendToExpression(expr, token, justEvaluated = false) {
  const isSquare = token === '^2'
  const isBinaryOp = BINARY_OPS.has(token)

  // If user just pressed "=" and now types a number/function/constant, start fresh
  let base = expr
  if (justEvaluated) {
    if (isBinaryOp || isSquare || token === '%') {
      base = expr
    } else {
      base = ''
    }
  }

  // Handle x² cleanly: only valid after a value (digit, ')', '%', 'π', or 'e')
  if (isSquare) {
    if (!/[0-9)πe%]$/.test(base)) {
      return base
    }
    return `${base}^2`
  }

  // Prevent starting with invalid binary operators (except '-' for negative numbers)
  if (base === '' && (token === '+' || token === '×' || token === '÷' || token === '^' || token === '%')) {
    return ''
  }

  // Prevent multiple decimal points inside the current number segment
  if (token === '.') {
    const lastSegment = base.split(/[^0-9.]/).pop() || ''
    if (lastSegment.includes('.')) {
      return base
    }
    if (lastSegment === '' || /[+\-×÷^(]$/.test(base)) {
      return `${base}0.`
    }
  }

  // Replace redundant leading zero like "0" + "5" -> "5" (keep "0.")
  if (/^[0-9]$/.test(token)) {
    const match = base.match(/(^|[+\-×÷^(])0$/)
    if (match) {
      return `${base.slice(0, -1)}${token}`
    }
  }

  // Handle consecutive binary operators cleanly
  const lastChar = base.slice(-1)
  if (isBinaryOp) {
    if (lastChar === '' && token === '-') return '-'
    if (lastChar === '(' && token !== '-') return base
    if (BINARY_OPS.has(lastChar)) {
      // Allow negative exponent or negative factor after ×, ÷, ^
      if (token === '-' && (lastChar === '×' || lastChar === '÷' || lastChar === '^')) {
        return `${base}-`
      }
      // Prevent replacing '×-' with '×+' blindly; strip trailing operators first
      const stripped = base.replace(/[+\-×÷^]+$/, '')
      if (stripped === '' || stripped.endsWith('(')) {
        return token === '-' ? `${stripped}-` : stripped
      }
      return `${stripped}${token}`
    }
  }

  // Prevent closing parenthesis when there is nothing to close or right after operator
  if (token === ')') {
    let open = 0
    for (const ch of base) {
      if (ch === '(') open += 1
      else if (ch === ')' && open > 0) open -= 1
    }
    if (open === 0 || lastChar === '(' || BINARY_OPS.has(lastChar)) {
      return base
    }
  }

  // Prevent '%' unless preceded by a number, ')', 'π', or 'e'
  if (token === '%') {
    if (!/[0-9)πe]$/.test(base)) {
      return base
    }
  }

  return `${base}${token}`
}

/**
 * Smart backspace: deletes whole function prefixes like "sin(" or "√(" in one press.
 */
export function deleteLastToken(expr) {
  if (!expr) return ''
  for (const prefix of FUNCTION_PREFIXES) {
    if (expr.endsWith(prefix)) {
      return expr.slice(0, -prefix.length)
    }
  }
  return expr.slice(0, -1)
}

/**
 * Toggle positive/negative sign of the trailing number or parenthesized negative.
 */
export function toggleSignInExpression(expr) {
  if (!expr) return '-'
  if (expr === '-') return ''

  // If ends with "(-123.4)" or "(-1.5e-9)" -> unwrap to positive
  const wrappedNegMatch = expr.match(/\(-(\d+\.?\d*(?:[eE][+-]?\d+)?)\)$/)
  if (wrappedNegMatch) {
    return `${expr.slice(0, -wrappedNegMatch[0].length)}${wrappedNegMatch[1]}`
  }

  // If entire expression is "-123.4" or "-1.5e-9" -> unwrap to positive
  const leadingNegMatch = expr.match(/^-(\d+\.?\d*(?:[eE][+-]?\d+)?)$/)
  if (leadingNegMatch) {
    return leadingNegMatch[1]
  }

  // If ends with a positive number (including scientific notation) -> negate it
  const numMatch = expr.match(/(\d+\.?\d*(?:[eE][+-]?\d+)?)$/)
  if (numMatch) {
    const startIdx = expr.length - numMatch[0].length
    if (startIdx === 0) {
      return `-${numMatch[0]}`
    }
    return `${expr.slice(0, startIdx)}(-${numMatch[0]})`
  }

  return expr
}
