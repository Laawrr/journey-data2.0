const OPERATOR_PRECEDENCE = {
  '+': 1,
  '-': 1,
  '*': 2,
  '/': 2
}

function isDigit(value) {
  return value >= '0' && value <= '9'
}

function isWhitespace(value) {
  return /\s/.test(value)
}

function isOperator(value) {
  return Object.prototype.hasOwnProperty.call(OPERATOR_PRECEDENCE, value)
}

function normalizeMathSource(value) {
  const rawValue = String(value || '').trim()

  if (!rawValue) {
    return ''
  }

  const candidate = rawValue.includes('=')
    ? rawValue
        .split('=')
        .map((item) => item.trim())
        .filter(Boolean)
        .slice(-1)[0] || ''
    : rawValue

  return candidate
    .replace(/[×xX]/g, '*')
    .replace(/[÷]/g, '/')
    .replace(/[−–—]/g, '-')
}

function tokenizeExpression(source) {
  const tokens = []
  let index = 0

  while (index < source.length) {
    const currentCharacter = source[index]

    if (isWhitespace(currentCharacter)) {
      index += 1
      continue
    }

    if (isOperator(currentCharacter) || currentCharacter === '(' || currentCharacter === ')') {
      tokens.push({
        type: currentCharacter === '(' || currentCharacter === ')' ? 'paren' : 'operator',
        value: currentCharacter
      })
      index += 1
      continue
    }

    if (isDigit(currentCharacter) || currentCharacter === '.') {
      let endIndex = index + 1

      while (
        endIndex < source.length &&
        (isDigit(source[endIndex]) || source[endIndex] === '.')
      ) {
        endIndex += 1
      }

      const numberValue = source.slice(index, endIndex)

      if (numberValue === '.' || Number.isNaN(Number(numberValue))) {
        throw new Error('Invalid number token.')
      }

      tokens.push({
        type: 'number',
        value: Number(numberValue)
      })
      index = endIndex
      continue
    }

    throw new Error('Unsupported math expression character.')
  }

  return tokens
}

function createParser(tokens) {
  let index = 0

  function peek() {
    return tokens[index] || null
  }

  function consume() {
    const token = tokens[index] || null
    index += 1
    return token
  }

  function parsePrimary() {
    const token = peek()

    if (!token) {
      throw new Error('Unexpected end of expression.')
    }

    if (token.type === 'operator' && (token.value === '+' || token.value === '-')) {
      consume()
      const value = parsePrimary()
      return token.value === '-' ? -value : value
    }

    if (token.type === 'number') {
      consume()
      return token.value
    }

    if (token.type === 'paren' && token.value === '(') {
      consume()
      const value = parseExpression()
      const closingToken = consume()

      if (!closingToken || closingToken.type !== 'paren' || closingToken.value !== ')') {
        throw new Error('Missing closing parenthesis.')
      }

      return value
    }

    throw new Error('Invalid expression.')
  }

  function parseTerm() {
    let value = parsePrimary()

    while (peek()?.type === 'operator' && ['*', '/'].includes(peek()?.value)) {
      const operator = consume().value
      const nextValue = parsePrimary()

      if (operator === '*') {
        value *= nextValue
      } else {
        if (nextValue === 0) {
          throw new Error('Division by zero.')
        }

        value /= nextValue
      }
    }

    return value
  }

  function parseExpression() {
    let value = parseTerm()

    while (peek()?.type === 'operator' && ['+', '-'].includes(peek()?.value)) {
      const operator = consume().value
      const nextValue = parseTerm()
      value = operator === '+' ? value + nextValue : value - nextValue
    }

    return value
  }

  return {
    parse() {
      const value = parseExpression()

      if (index < tokens.length) {
        throw new Error('Unexpected trailing tokens.')
      }

      return value
    }
  }
}

function roundMathValue(value) {
  const roundedValue = Math.round((value + Number.EPSILON) * 1000000000) / 1000000000
  return Object.is(roundedValue, -0) ? 0 : roundedValue
}

export function evaluateMathExpression(input) {
  const normalizedExpression = normalizeMathSource(input)

  if (!normalizedExpression) {
    return {
      valid: false,
      value: Number.NaN,
      normalizedExpression: '',
      error: 'Expression is empty.'
    }
  }

  try {
    const tokens = tokenizeExpression(normalizedExpression)

    if (!tokens.length) {
      throw new Error('Expression is empty.')
    }

    const parser = createParser(tokens)
    const evaluatedValue = parser.parse()

    if (!Number.isFinite(evaluatedValue)) {
      throw new Error('Expression did not evaluate to a finite number.')
    }

    return {
      valid: true,
      value: roundMathValue(evaluatedValue),
      normalizedExpression,
      error: ''
    }
  } catch (error) {
    return {
      valid: false,
      value: Number.NaN,
      normalizedExpression,
      error: error.message || 'Unable to evaluate expression.'
    }
  }
}

export function areMathValuesEquivalent(leftValue, rightValue, epsilon = 1e-9) {
  const leftResult = evaluateMathExpression(leftValue)
  const rightResult = evaluateMathExpression(rightValue)

  if (!leftResult.valid || !rightResult.valid) {
    return false
  }

  return Math.abs(leftResult.value - rightResult.value) <= epsilon
}

export function formatMathPreviewValue(value) {
  const numericValue = Number(value)

  if (!Number.isFinite(numericValue)) {
    return ''
  }

  if (Number.isInteger(numericValue)) {
    return String(numericValue)
  }

  return String(roundMathValue(numericValue))
}

