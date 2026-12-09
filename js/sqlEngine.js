/**
 * Slide-to-Variant — Deterministic Browser-Local SQL WHERE Parser & Evaluator
 * Zero-eval recursive-descent AST evaluator supporting:
 *   AND, OR, NOT, (...), =, !=, <>, >, >=, <, <=, CONTAINS, NOT CONTAINS, LIKE, IN (...)
 */

export const ALLOWED_SQL_COLUMNS = [
  'specimen_id',
  'entity',
  'entity_family',
  'grade',
  'age_years',
  'location',
  'morphology',
  'morphology_tag',
  'driver',
  'gene_class',
  'driver_tag',
  'fusion',
  'cnv_flags',
  'ihc',
  'methylation_class',
  'median_os_months',
  'os_months',
  'os_event',
  'purity_pct',
  'max_vaf_pct',
  'variants'
];

export class SqlParseError extends Error {
  constructor(message, position = 0) {
    super(message);
    this.name = 'SqlParseError';
    this.position = position;
  }
}

export function tokenizeSql(input) {
  const tokens = [];
  let i = 0;
  const n = input.length;

  while (i < n) {
    const ch = input[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (ch === '(' || ch === ')' || ch === ',') {
      tokens.push({ type: ch, value: ch, pos: i });
      i += 1;
      continue;
    }

    const twoChar = input.slice(i, i + 2);
    if (twoChar === '>=' || twoChar === '<=' || twoChar === '!=' || twoChar === '<>') {
      tokens.push({ type: 'OP', value: twoChar, pos: i });
      i += 2;
      continue;
    }

    if (ch === '=' || ch === '>' || ch === '<') {
      tokens.push({ type: 'OP', value: ch, pos: i });
      i += 1;
      continue;
    }

    if (ch === "'" || ch === '"') {
      const quote = ch;
      const start = i;
      i += 1;
      let str = '';
      let closed = false;
      while (i < n) {
        if (input[i] === '\\' && i + 1 < n) {
          str += input[i + 1];
          i += 2;
          continue;
        }
        if (input[i] === quote && input[i + 1] === quote) {
          str += quote;
          i += 2;
          continue;
        }
        if (input[i] === quote) {
          closed = true;
          i += 1;
          break;
        }
        str += input[i];
        i += 1;
      }
      if (!closed) {
        throw new SqlParseError(`Unterminated string literal at character ${start + 1}`, start);
      }
      tokens.push({ type: 'STRING', value: str, pos: start });
      continue;
    }

    if (/[0-9]/.test(ch) || (ch === '-' && /[0-9]/.test(input[i + 1] || ''))) {
      const start = i;
      i += 1;
      while (i < n && /[0-9.]/.test(input[i])) {
        i += 1;
      }
      const raw = input.slice(start, i);
      const num = Number(raw);
      if (Number.isNaN(num)) {
        throw new SqlParseError(`Invalid numeric literal '${raw}'`, start);
      }
      tokens.push({ type: 'NUMBER', value: num, pos: start });
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      const start = i;
      i += 1;
      while (i < n && /[A-Za-z0-9_.]/.test(input[i])) {
        i += 1;
      }
      const word = input.slice(start, i);
      const upper = word.toUpperCase();
      if (upper === 'AND' || upper === 'OR' || upper === 'NOT' || upper === 'CONTAINS' || upper === 'LIKE' || upper === 'IN' || upper === 'IS' || upper === 'NULL') {
        tokens.push({ type: 'KW', value: upper, pos: start });
      } else {
        tokens.push({ type: 'IDENT', value: word, pos: start });
      }
      continue;
    }

    throw new SqlParseError(`Unexpected character '${ch}' at position ${i + 1}`, i);
  }

  return tokens;
}

function stripLeadingSelectWhere(raw) {
  const trimmed = raw.trim();
  const selectMatch = trimmed.match(/^SELECT\s+\*\s+FROM\s+[A-Za-z0-9_]+\s+WHERE\s+([\s\S]+)$/i);
  if (selectMatch) return selectMatch[1].trim();
  const whereMatch = trimmed.match(/^WHERE\s+([\s\S]+)$/i);
  if (whereMatch) return whereMatch[1].trim();
  return trimmed;
}

export function parseSqlWhere(rawSql) {
  const cleaned = stripLeadingSelectWhere(String(rawSql || ''));
  if (!cleaned) {
    return null;
  }

  const tokens = tokenizeSql(cleaned);
  let cursor = 0;

  function peek(offset = 0) {
    return tokens[cursor + offset] || null;
  }

  function consume() {
    const tok = tokens[cursor];
    cursor += 1;
    return tok;
  }

  function parseOr() {
    let left = parseAnd();
    while (peek() && peek().type === 'KW' && peek().value === 'OR') {
      consume();
      const right = parseAnd();
      left = { type: 'OR', left, right };
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (peek() && peek().type === 'KW' && peek().value === 'AND') {
      consume();
      const right = parseNot();
      left = { type: 'AND', left, right };
    }
    return left;
  }

  function parseNot() {
    if (peek() && peek().type === 'KW' && peek().value === 'NOT') {
      consume();
      return { type: 'NOT', operand: parseNot() };
    }
    return parsePrimary();
  }

  function parseValueLiteral() {
    const tok = peek();
    if (!tok) {
      throw new SqlParseError('Expected value literal at end of SQL query', cleaned.length);
    }
    if (tok.type === 'STRING' || tok.type === 'NUMBER') {
      consume();
      return tok.value;
    }
    if (tok.type === 'IDENT') {
      consume();
      return tok.value;
    }
    throw new SqlParseError(`Expected string or number literal near '${tok.value}'`, tok.pos);
  }

  function parsePrimary() {
    const tok = peek();
    if (!tok) {
      throw new SqlParseError('Unexpected end of SQL expression', cleaned.length);
    }

    if (tok.type === '(') {
      consume();
      const inner = parseOr();
      const close = peek();
      if (!close || close.type !== ')') {
        throw new SqlParseError("Missing closing ')' in SQL expression", tok.pos);
      }
      consume();
      return inner;
    }

    if (tok.type !== 'IDENT') {
      throw new SqlParseError(`Expected column name near '${tok.value}'`, tok.pos);
    }

    const colTok = consume();
    const colName = colTok.value.toLowerCase();

    const opTok = peek();
    if (!opTok) {
      throw new SqlParseError(`Expected operator after column '${colTok.value}'`, colTok.pos);
    }

    // Handle NOT CONTAINS / NOT LIKE / NOT IN
    if (opTok.type === 'KW' && opTok.value === 'NOT') {
      consume();
      const nextKw = peek();
      if (!nextKw || nextKw.type !== 'KW' || !['CONTAINS', 'LIKE', 'IN'].includes(nextKw.value)) {
        throw new SqlParseError(`Expected CONTAINS, LIKE, or IN after NOT near '${colTok.value}'`, opTok.pos);
      }
      const subNode = parsePredicateAfterColumn(colName, nextKw);
      return { type: 'NOT', operand: subNode };
    }

    return parsePredicateAfterColumn(colName, opTok);
  }

  function parsePredicateAfterColumn(colName, opTok) {
    if (opTok.type === 'OP') {
      consume();
      const value = parseValueLiteral();
      return { type: 'CMP', col: colName, op: opTok.value, value };
    }

    if (opTok.type === 'KW' && (opTok.value === 'CONTAINS' || opTok.value === 'LIKE')) {
      consume();
      const value = parseValueLiteral();
      return { type: 'CMP', col: colName, op: opTok.value, value };
    }

    if (opTok.type === 'KW' && opTok.value === 'IN') {
      consume();
      const open = peek();
      if (!open || open.type !== '(') {
        throw new SqlParseError("Expected '(' after IN", opTok.pos);
      }
      consume();
      const list = [];
      while (peek() && peek().type !== ')') {
        list.push(parseValueLiteral());
        if (peek() && peek().type === ',') {
          consume();
        } else {
          break;
        }
      }
      const close = peek();
      if (!close || close.type !== ')') {
        throw new SqlParseError("Expected ')' closing IN (...) list", open.pos);
      }
      consume();
      return { type: 'IN', col: colName, values: list };
    }

    if (opTok.type === 'KW' && opTok.value === 'IS') {
      consume();
      let negated = false;
      if (peek() && peek().type === 'KW' && peek().value === 'NOT') {
        consume();
        negated = true;
      }
      const nullTok = peek();
      if (!nullTok || nullTok.type !== 'KW' || nullTok.value !== 'NULL') {
        throw new SqlParseError('Expected NULL after IS / IS NOT', opTok.pos);
      }
      consume();
      return { type: 'IS_NULL', col: colName, negated };
    }

    throw new SqlParseError(`Unsupported operator '${opTok.value}' after '${colName}'`, opTok.pos);
  }

  const ast = parseOr();
  if (cursor < tokens.length) {
    const leftover = tokens[cursor];
    throw new SqlParseError(`Unexpected token '${leftover.value}' at position ${leftover.pos + 1}`, leftover.pos);
  }

  return { ast, normalizedSql: cleaned };
}

function getColumnValue(row, col) {
  switch (col) {
    case 'id':
    case 'specimen_id':
      return row.specimen_id;
    case 'diagnosis':
    case 'entity':
      return row.entity;
    case 'family':
    case 'entity_family':
      return row.entity_family;
    case 'median_os_months':
    case 'os_months':
      return row.median_os_months ?? row.os_months;
    case 'tumor_purity':
    case 'purity_pct':
      return row.purity_pct;
    case 'morphology_pattern':
    case 'morphology':
      return row.morphology;
    case 'ihc_profile':
    case 'ihc':
      return row.ihc;
    case 'variants':
      return (row.variants || [])
        .map((v) => `${v.gene} ${v.hgvs_c} ${v.hgvs_p} ${v.rsid} ${v.coord}`)
        .join(' | ');
    default:
      return row[col];
  }
}

export function evaluateSqlAst(node, row) {
  if (!node) return true;

  switch (node.type) {
    case 'AND':
      return evaluateSqlAst(node.left, row) && evaluateSqlAst(node.right, row);
    case 'OR':
      return evaluateSqlAst(node.left, row) || evaluateSqlAst(node.right, row);
    case 'NOT':
      return !evaluateSqlAst(node.operand, row);
    case 'IS_NULL': {
      const val = getColumnValue(row, node.col);
      const isNull = val === null || val === undefined || String(val).trim() === '' || String(val).toLowerCase() === 'none';
      return node.negated ? !isNull : isNull;
    }
    case 'IN': {
      const raw = getColumnValue(row, node.col);
      const rawNorm = String(raw ?? '').toLowerCase();
      return node.values.some((item) => {
        if (typeof raw === 'number' && typeof item === 'number') {
          return raw === item;
        }
        return rawNorm === String(item).toLowerCase();
      });
    }
    case 'CMP': {
      const lhs = getColumnValue(row, node.col);
      const rhs = node.value;

      if (node.op === 'CONTAINS') {
        return String(lhs ?? '').toLowerCase().includes(String(rhs ?? '').toLowerCase());
      }

      if (node.op === 'LIKE') {
        const escaped = String(rhs ?? '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '.*').replace(/_/g, '.');
        return new RegExp(`^${escaped}$`, 'i').test(String(lhs ?? ''));
      }

      const lhsNum = typeof lhs === 'number' ? lhs : Number(lhs);
      const rhsNum = typeof rhs === 'number' ? rhs : Number(rhs);
      const bothNumeric = lhs !== '' && rhs !== '' && !Number.isNaN(lhsNum) && !Number.isNaN(rhsNum);

      if (bothNumeric) {
        switch (node.op) {
          case '=':
            return lhsNum === rhsNum;
          case '!=':
          case '<>':
            return lhsNum !== rhsNum;
          case '>':
            return lhsNum > rhsNum;
          case '>=':
            return lhsNum >= rhsNum;
          case '<':
            return lhsNum < rhsNum;
          case '<=':
            return lhsNum <= rhsNum;
          default:
            return false;
        }
      }

      const lStr = String(lhs ?? '').toLowerCase();
      const rStr = String(rhs ?? '').toLowerCase();
      switch (node.op) {
        case '=':
          return lStr === rStr;
        case '!=':
        case '<>':
          return lStr !== rStr;
        case '>':
          return lStr > rStr;
        case '>=':
          return lStr >= rStr;
        case '<':
          return lStr < rStr;
        case '<=':
          return lStr <= rStr;
        default:
          return false;
      }
    }
    default:
      return false;
  }
}

export function filterCohortBySql(cohort, rawSql) {
  const trimmed = String(rawSql || '').trim();
  if (!trimmed) {
    return { matches: cohort.slice(), error: null, normalizedSql: '', parsedAst: null };
  }

  try {
    const parsed = parseSqlWhere(trimmed);
    if (!parsed) {
      return { matches: cohort.slice(), error: null, normalizedSql: '', parsedAst: null };
    }
    const matches = cohort.filter((row) => evaluateSqlAst(parsed.ast, row));
    return {
      matches,
      error: null,
      normalizedSql: parsed.normalizedSql,
      parsedAst: parsed.ast
    };
  } catch (err) {
    return {
      matches: null,
      error: err instanceof Error ? err.message : String(err),
      normalizedSql: trimmed,
      parsedAst: null
    };
  }
}
