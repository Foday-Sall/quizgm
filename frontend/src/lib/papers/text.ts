/**
 * Turns the text stored in the past-paper bank into plain text the quiz can show:
 * no HTML tags or entities, and formulas written with Unicode symbols
 * (H₂O, m², 10²³, α, Ω, ×, →, fractions as (a)/(b)).
 */

const SUPERSCRIPT: Record<string, string> = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾',
    a: 'ᵃ', b: 'ᵇ', c: 'ᶜ', d: 'ᵈ', e: 'ᵉ', f: 'ᶠ', g: 'ᵍ', h: 'ʰ', i: 'ⁱ', j: 'ʲ', k: 'ᵏ', l: 'ˡ', m: 'ᵐ',
    n: 'ⁿ', o: 'ᵒ', p: 'ᵖ', r: 'ʳ', s: 'ˢ', t: 'ᵗ', u: 'ᵘ', v: 'ᵛ', w: 'ʷ', x: 'ˣ', y: 'ʸ', z: 'ᶻ',
    A: 'ᴬ', B: 'ᴮ', D: 'ᴰ', E: 'ᴱ', G: 'ᴳ', H: 'ᴴ', I: 'ᴵ', J: 'ᴶ', K: 'ᴷ', L: 'ᴸ', M: 'ᴹ', N: 'ᴺ',
    O: 'ᴼ', P: 'ᴾ', R: 'ᴿ', T: 'ᵀ', U: 'ᵁ', V: 'ⱽ', W: 'ᵂ',
};

const SUBSCRIPT: Record<string, string> = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
    '+': '₊', '-': '₋', '−': '₋', '=': '₌', '(': '₍', ')': '₎',
    a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ',
};

/** Fractions that have a single-character form. */
const VULGAR: Record<string, string> = {
    '1/2': '½', '1/3': '⅓', '2/3': '⅔', '1/4': '¼', '3/4': '¾', '1/5': '⅕', '2/5': '⅖', '3/5': '⅗', '4/5': '⅘',
    '1/6': '⅙', '5/6': '⅚', '1/7': '⅐', '1/8': '⅛', '3/8': '⅜', '5/8': '⅝', '7/8': '⅞', '1/9': '⅑', '1/10': '⅒',
};

const SYMBOLS: Record<string, string> = {
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π',
    rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω', Omega: 'Ω', eta: 'η', nu: 'ν',
    times: '×', cdot: '·', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', approx: '≈', infty: '∞',
    to: '→', rightarrow: '→', leftarrow: '←', circ: '°', angle: '∠', Box: '□', sim: '~',
    log: 'log', ln: 'ln', exp: 'exp', sin: 'sin', cos: 'cos', tan: 'tan', cot: 'cot', sec: 'sec', csc: 'csc',
};

// Longest names first, so "lambda" is matched before "le" and "times" before "to".
const SYMBOL_PATTERN = Object.keys(SYMBOLS).sort((a, b) => b.length - a.length).join('|');

const BLACKBOARD: Record<string, string> = { R: 'ℝ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ', C: 'ℂ' };
/** Index of a root, as in \sqrt[3]{8}. */
const ROOTS: Record<string, string> = { '2': '√', '3': '∛', '4': '∜' };

const ENTITIES: Record<string, string> = {
    nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ordm: 'º', deg: '°', middot: '·',
    rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…',
    rarr: '→', larr: '←', times: '×', plusmn: '±', le: '≤', ge: '≥', ne: '≠', minus: '−', asymp: '≈', infin: '∞', ang: '∠',
    frac12: '½', frac14: '¼', frac34: '¾', sup2: '²', sup3: '³',
    iacute: 'í', eacute: 'é', szlig: 'ß',
    alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π',
    sigma: 'σ', omega: 'ω', Omega: 'Ω', rho: 'ρ', phi: 'φ',
};

// Tags the bank uses for layout. Anything else in angle brackets (such as the angle name <PQR) is left alone.
const KNOWN_TAGS = 'strong|em|b|i|u|span|div|p|table|tbody|tr|td|th|img';

function convertScript(inner: string, map: Record<string, string>): string | null {
    let out = '';
    for (const ch of inner.replace(/\s+/g, '')) {
        const mapped = map[ch];
        if (mapped === undefined) return null;
        out += mapped;
    }
    return out;
}

function superscript(inner: string): string {
    // A superscript "o" is a degree sign (e.g. 27<sup>o</sup>C).
    if (inner.trim() === 'o' || inner.trim() === 'O') return '°';
    const converted = convertScript(inner, SUPERSCRIPT);
    if (converted !== null) return converted;
    // A word such as "rms", or a symbol such as "V1" or "S", reads better plain than as a caret.
    if (/^[a-zA-Z]{2,}$/.test(inner.trim()) || /^[A-Z][A-Za-z0-9]*$/.test(inner.trim())) return inner.trim();
    return `^(${inner.trim()})`;
}

function subscript(inner: string): string {
    // Unmappable subscripts such as state symbols "(aq)" are shown as ordinary text.
    return convertScript(inner, SUBSCRIPT) ?? inner.trim();
}

const codePoint = (code: number, fallback: string) => (code >= 0 && code <= 0x10ffff ? String.fromCodePoint(code) : fallback);

function decodeEntities(text: string): string {
    return text.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|[a-zA-Z][a-zA-Z0-9]*);/g, (match, name: string) => {
        if (name.startsWith('#x')) return codePoint(parseInt(name.slice(2), 16), match);
        if (name.startsWith('#')) return codePoint(Number(name.slice(1)), match);
        return ENTITIES[name] ?? match;
    });
}

/** A closing brace with no opening brace before it is a leftover of the source's root and fraction markup. */
function dropUnmatchedClosers(text: string): string {
    let open = 0;
    let out = '';
    for (const ch of text) {
        if (ch === '{') open++;
        else if (ch === '}' && open === 0) continue;
        else if (ch === '}') open--;
        out += ch;
    }
    return out;
}

export function paperText(raw: string | null | undefined): string {
    if (!raw) return '';
    let s = raw;

    // Line breaks and table layout.
    s = s.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p\s*>/gi, '\n').replace(/<\/t[dh]\s*>/gi, ' ').replace(/<\/tr\s*>/gi, '\n');

    // Superscripts and subscripts, including the uppercase variants used in some rows.
    s = s.replace(/<sup\b[^>]*>([\s\S]*?)<\/sup\s*>/gi, (_, inner: string) => superscript(inner));
    // Malformed "<sup2</sup>" from the source: the tag's ">" is missing.
    s = s.replace(/<sup(\w+)<\/sup\s*>/gi, (_, inner: string) => superscript(inner));
    s = s.replace(/<supV(\d+)sup>/gi, (_, digits: string) => superscript('V' + digits));
    s = s.replace(/<sub\b[^>]*>([\s\S]*?)<\/sub\s*>/gi, (_, inner: string) => subscript(inner));

    // Remaining layout tags, and any stray sub/sup tags the pairs above did not match.
    s = s.replace(new RegExp(`</?(?:${KNOWN_TAGS})\\b[^>]*>`, 'gi'), '').replace(/<\/?(?:sub|sup)\b[^>]*>/gi, '');

    // Formulas: collapse doubled backslashes, then convert LaTeX to symbols.
    // Wrappers such as \text{...} come off first, so the fraction and root rules see plain text.
    // Each rule runs twice so one level of nesting (a root inside a fraction) is handled.
    s = s.replace(/\\\\(?=[a-zA-Z])/g, '\\');
    s = s.replace(/\t(?=ext\{|imes\b|heta|au\b|an\b)/g, '\\t').replace(/\f(?=rac\{)/g, '\\f').replace(/\x08(?=eta\b)/g, '\\b');
    s = s.replace(/\\+([%{}&#_])/g, '$1').replace(/\\+([()])/g, '$1');
    s = s.replace(/(^|[^\\])\\ /g, '$1 ');
    s = s.replace(/\\+mathbb\s*\{([^{}]*)\}/g, (_, letter: string) => BLACKBOARD[letter] ?? letter);
    s = s.replace(/(^|[\s(])ext\{([^{}]*)\}/g, '$1$2');
    s = s.replace(/\$([^$]*)\$/g, '$1');
    for (let pass = 0; pass < 2; pass++) {
        s = s.replace(/\\+(?:text|mathit|mathrm|overline|operatorname)\s*\{([^{}]*)\}/g, '$1');
    }
    // Table markup from LaTeX arrays: keep the cell text, drop the layout commands.
    s = s.replace(/\\+(?:begin|end)\s*\{[^{}]*\}(?:\s*\{[^{}]*\})?/g, '').replace(/\\+hline/g, '');
    s = s.replace(/\\\\/g, '\n');
    s = s.replace(/\^o(?![a-z])/g, '°').replace(/\^\(?°\)?/g, '°');
    s = s.replace(/([A-Za-z)])_(\d+)/g, (_, base: string, digits: string) => base + subscript(digits)).replace(/\b(log)_([a-z0-9])\b/g, (_, word: string, base: string) => word + subscript(base));
    s = s.replace(/\\+sqrt\s*\[(\d)\]\s*\{\}/g, (_, n: string) => ROOTS[n] ?? `${n}√`).replace(/\\+sqrt\s*\{\}/g, '√');
    s = s.replace(/(frac\s*\{)\{([^{}]*)\}\}/g, '$1$2}').replace(/(frac\s*\{[^{}]*)\}\}(\s*\{)/g, '$1}$2');
    for (let pass = 0; pass < 2; pass++) {
        s = s.replace(/\\+sqrt\s*\[(\d)\]\s*\{([^{}]*)\}/g, (_, n: string, inner: string) => `${ROOTS[n] ?? `${n}√`}(${inner})`);
        s = s.replace(/\\+sqrt\s*\{([^{}]*)\}/g, '√($1)');
        s = s.replace(/\\+frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)');
    }
    // Simple fractions become one character: "5 (1)/(4)" reads 5¼ and "(1)/(3)" reads ⅓.
    s = s.replace(/(\d)\s*\((\d+)\)\/\((\d+)\)/g, (m, whole: string, n: string, d: string) => {
        const glyph = VULGAR[`${n}/${d}`];
        return glyph ? whole + glyph : m;
    });
    s = s.replace(/\((\d+)\)\/\((\d+)\)/g, (m, n: string, d: string) => VULGAR[`${n}/${d}`] ?? m);
    // A fraction whose closing brace is missing in the source, such as frac{a}{b.
    s = s.replace(/\\*frac\s*\{([^{}]*)\}\s*\{([^{}\s]*?)([.,;]?)(?=\s|$)/g, '($1)/($2)$3');
    // Any root still written with braces, such as √{(2GM)/(R)}, gets brackets.
    s = s.replace(/√\{([^{}]*)\}/g, '√($1)').replace(/\\+sqrt/g, '√');
    s = s.replace(/\\n/g, ' ');

    s = s.replace(/\\+in\b/g, '∈');
    s = s.replace(new RegExp(`\\\\+(${SYMBOL_PATTERN})`, 'g'), (_, name: string) => SYMBOLS[name] ?? name);
    // A stray backslash before a plain word (\an) is a typo: show the word.
    s = s.replace(/\\([a-zA-Z]+)/g, '$1');
    s = s.replace(/\^\{([^{}]*)\}/g, (_, inner: string) => superscript(inner));
    s = s.replace(/\^(-?)\{([^{}]*)\}/g, (_, sign: string, inner: string) => superscript(sign + inner));
    s = s.replace(/\^(-?[0-9]+)/g, (_, inner: string) => superscript(inner));
    // Ion charges such as Na^+ and F^-.
    s = s.replace(/([A-Za-z)\u2080-\u2089])\^([+-])(?![0-9])/g, (_, base: string, sign: string) => base + superscript(sign));
    s = s.replace(/_\{([^{}]*)\}/g, (_, inner: string) => subscript(inner));
    s = s.replace(/([A-Za-z°)])\{(-?[0-9]+)\}/g, (_, base: string, inner: string) => base + superscript(inner));
    // Braces left around Unicode superscripts or subscripts, such as kg{⁻³}, are dropped.
    s = s.replace(/\{([\u00B2\u00B3\u00B9\u2070-\u209F\u1D2C-\u1D7F\u02B0-\u02FF\u2C7D]+)\}/g, '$1');

    s = dropUnmatchedClosers(s);
    // Markdown emphasis marks (a multiplication sign with spaces around it is left alone), and the importer's note about a missing diagram.
    s = s.replace(/\*{2,}/g, '').replace(/(^|[\s(])\*(?=[A-Za-z\"'‘“])/g, '$1');
    s = s.replace(/\(figure file missing at the source:[^\n]*\)/g, '(The diagram for this question is not available.)');

    // Entities last, so a decoded "<" is never read as a tag.
    s = decodeEntities(s);

    // A stray full stop before the first word (".An inductor") is a typo.
    s = s.replace(/^\s*\.(?!\.)\s*(?=\S)/, '');

    return s
        .split('\n')
        .map((line) => line.replace(/[ \t\u00a0]+/g, ' ').trim())
        .filter((line, i, lines) => line !== '' || (i > 0 && lines[i - 1] !== ''))
        .join('\n')
        .trim();
}

/** An option's text without its own letter label ("A. Lavoisier" shows as "Lavoisier" under the letter A). */
export function paperOption(raw: string | null | undefined): string {
    return paperText(raw).replace(/^[A-Ea-e][.)]\s+/, '');
}
