const resultEl = document.getElementById('result');
const expressionEl = document.getElementById('expression');
const keys = document.getElementById('keys');

let current = '0';
let previous = null;
let operator = null;
let awaitingNext = false;
let justEvaluated = false;
let expression = '';

const symbols = {'+': '+', '-': '-', '*': '×', '/': '÷'};

function updateDisplay() {
    resultEl.textContent = current;
    expressionEl.textContent = expression;
}

function calculate(a, b, op) {
    let r;
    if (op === '+') r = a + b;
    if (op === '-') r = a - b;
    if (op === '*') r = a * b;
    if (op === '/') r = b === 0 ? NaN : a/b;
    if (!isFinite(r)) return 'Error';

    return String(parseFloat(r.toFixed(10)));
}

function inputDigit(d) {
    if (current === 'Error' || justEvaluated) {
        current = '0'; expression = ''; justEvaluated = false;
    }
    if (awaitingNext) {current = '0'; awaitingNext = false; }
    if (current.replace(/[-.]/g,'').length >= 12) return;
    current = current === '0' ? d : current + d;
}

function inputDot() {
    if (current === 'Error' || justEvaluated) {
        current = '0'; expression = ''; justEvaluated = false;
    }
    if (awaitingNext) {current = '0'; awaitingNext = false;}
    if (!current.includes('.')) current += ',';
}

function inputOperator(op) {
    if (current === 'Error') return;

    if (awaitingNext) {
        operator = op;
        expression = expression.slice(0, -3) + `${symbols[op]}`;
        return;
    }

    if (justEvaluated) {expression = ''; justEvaluated = false;}

    expression += `${current} ${symbols[op]}`;

    if (operator !== null) {
        current = calculate(parseFloat(previous), parseFloat(current), operator);
        if (current === 'Error') {reset(false); current = 'Error'; return;}
    }

    previous = current;
    operator = op;
    awaitingNext = true;
}

function inputEquals() {
    if (operator === null || awaitingNext) return;
    const answer = calculate(parseFloat(previous), parseFloat(current), operator);
    expression += `${current} =`;
    current = answer;
    previous = null;
    operator = null;
    justEvaluated = true;
}

function inputSign() {
    if (current === 'Error' || current === '0') return;
    current = current.startsWith('-') ? current.slice(1): '-' + current;
}

function inputPercent() {
    if (current === 'Error') return;
    current = String(parseFloat((parseFloat(current) / 100).toFixed(10)));
}

function reset(redraw = true) {
    current = '0'; previous = null; operator = null;
    awaitingNext = false; justEvaluated = false; expression = '';
    if (redraw) updateDisplay();
}

keys.addEventListener('click', (e) => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const {type, value} = btn.dataset;

    if (type === 'digit') inputDigit(value);
    if (type === 'dot') inputDot();
    if (type === 'operator') inputOperator(value);
    if (type === 'equals') inputEquals();
    if (type === 'sign') inputSign();
    if (type === 'percent') inputPercent();
    if (type === 'clear') reset();
    updateDisplay();
});

document.addEventListener('keydown', (e) => {
    if (/^[0-9]$/.test(e.key)) inputDigit(e.key);
    else if (e.key === '.') inputDot();
    else if ('+-*/'.includes(e.key)) inputOperator(e.key);
    else if (e.key === 'Enter' || e.key === '=') {e.preventDefault(); inputEquals(); }
    else if (e.key === 'Escape') reset();
    else if (e.key === 'Backspace') {
        if (!awaitingNext && !justEvaluated && current !== 'Error') {
            current = current.length > 1 ? current.slice(0, -1) : '0';
            if (current === '-') current = '0';
        }
    } else return;
    updateDisplay();
});

const themeBtn = document.getElementById('theme-toggle');

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeBtn.textContent = theme === 'dark' ? '☀️' : '🌙';
    localStorage.setItem('theme', theme);
}

const savedTheme = localStorage.getItem('theme');
const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
setTheme(savedTheme || (systemDark ? 'dark' : 'light'));

themeBtn.addEventListener('click', () => {
    setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
});

updateDisplay();