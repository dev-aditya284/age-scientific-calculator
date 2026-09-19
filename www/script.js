(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // -----------------------------
  // Exact age calculator
  // -----------------------------
  const age = {
    dob: $('#dob'),
    calculate: $('#age-calculate'),
    error: $('#age-error'),
    years: $('#age-years'),
    months: $('#age-months'),
    days: $('#age-days'),
    born: $('#age-born'),
    nextBirthday: $('#next-birthday'),
    daysUntil: $('#days-until'),
    countdown: $('#birthday-countdown')  
  };

  function pad2(n) { return String(n).padStart(2, '0'); }
  function parseDateInput(value) {
  if (!/^\d{2}-\d{2}-\d{4}$/.test(value)) return null;

  const [d, m, y] = value.split('-').map(Number);
  const date = new Date(y, m - 1, d);

  if (
    date.getFullYear() !== y ||
    date.getMonth() !== m - 1 ||
    date.getDate() !== d
  ) {
    return null;
  }

  date.setHours(0, 0, 0, 0);
  return date;
}

  function localToday() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function daysInMonth(year, monthIndex) {
    return new Date(year, monthIndex + 1, 0).getDate();
  }

  function ageAsOf(birth, today) {
    if (birth > today) throw new Error('Date of birth cannot be in the future.');

    let years = today.getFullYear() - birth.getFullYear();
    const birthdayMonth = birth.getMonth();
    const birthdayDay = birth.getDate();
    const effectiveBirthdayDay = birthdayMonth === 1 && birthdayDay === 29 && !isLeapYear(today.getFullYear()) ? 28 : birthdayDay;

    if (today.getMonth() < birthdayMonth ||
      (today.getMonth() === birthdayMonth && today.getDate() < effectiveBirthdayDay)) {
      years--;
    }

    const anniversary = new Date(today.getFullYear() - years, birthdayMonth, effectiveBirthdayDay);
    let months = today.getMonth() - anniversary.getMonth();
    let days = today.getDate() - anniversary.getDate();

    if (days < 0) {
      months--;
      const previousMonth = new Date(today.getFullYear(), today.getMonth(), 0);
      days += previousMonth.getDate();
    }
    if (months < 0) months += 12;

    return { years, months, days };
  }

  function isLeapYear(year) {
    return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  }

  function formatLongDate(date) {
    return new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'long', year: 'numeric' }).format(date);
  }

  function nextBirthdayInfo(birth, today) {
    const thisYear = today.getFullYear();
    let next = new Date(thisYear, birth.getMonth(), birth.getDate());
    if (birth.getMonth() === 1 && birth.getDate() === 29 && next.getMonth() !== 1) {
      next = new Date(thisYear, 1, 28);
    }
    if (next < today) {
      const nextYear = thisYear + 1;
      next = new Date(nextYear, birth.getMonth(), birth.getDate());
      if (birth.getMonth() === 1 && birth.getDate() === 29 && next.getMonth() !== 1) {
        next = new Date(nextYear, 1, 28);
      } 
    }
    const days = Math.max(0, Math.round((next - today) / 86400000));
    return { next, days };
  }
  let birthdayTimer = null;

function startBirthdayCountdown(birth) {
  if (birthdayTimer) {
    clearInterval(birthdayTimer);
  }

  function updateCountdown() {
    const now = new Date();
    const year = now.getFullYear();

    let next = new Date(
      year,
      birth.getMonth(),
      birth.getDate(),
      0, 0, 0, 0
    );

    // Handle February 29 birthdays
    if (
      birth.getMonth() === 1 &&
      birth.getDate() === 29 &&
      next.getMonth() !== 1
    ) {
      next = new Date(year, 1, 28, 0, 0, 0, 0);
    }

    if (next <= now) {
      const nextYear = year + 1;

      next = new Date(
        nextYear,
        birth.getMonth(),
        birth.getDate(),
        0, 0, 0, 0
      );

      if (
        birth.getMonth() === 1 &&
        birth.getDate() === 29 &&
        next.getMonth() !== 1
      ) {
        next = new Date(nextYear, 1, 28, 0, 0, 0, 0);
      }
    }

    const difference = Math.max(0, next - now);

    const totalSeconds = Math.floor(difference / 1000);

    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    age.countdown.textContent =
      `${days}d ${pad2(hours)}h ${pad2(minutes)}m ${pad2(seconds)}s`;
  }

  updateCountdown();
  birthdayTimer = setInterval(updateCountdown, 1000);
}

  function updateAge() {
    age.error.textContent = '';
    const birth = parseDateInput(age.dob.value);
    const today = localToday();
    if (!birth) {
      age.error.textContent = 'Please enter a valid date of birth.';
      return;
    }
    if (birth > today) {
      age.error.textContent = 'Date of birth cannot be in the future.';
      return;
    }
    try {
      const exact = ageAsOf(birth, today);
      const next = nextBirthdayInfo(birth, today);
      age.years.textContent = exact.years;
      age.months.textContent = exact.months;
      age.days.textContent = exact.days;
      age.born.textContent = formatLongDate(birth);
      age.nextBirthday.textContent = formatLongDate(next.next);
      age.daysUntil.textContent = `${next.days} ${next.days === 1 ? 'day' : 'days'}`;
      startBirthdayCountdown(birth);
    } catch (err) {
      age.error.textContent = 'Unable to calculate this date. Please check the input.';
    }
  }

  age.calculate.addEventListener('click', updateAge);;
  const dobPicker = $('#dob-picker');
const dobCalendarBtn = $('#dob-calendar-btn');

dobCalendarBtn.addEventListener('click', () => {
  if (typeof dobPicker.showPicker === 'function') {
    dobPicker.showPicker();
  } else {
    dobPicker.click();
  }
});

dobPicker.addEventListener('change', () => {
  if (!dobPicker.value) return;

  const [year, month, day] = dobPicker.value.split('-');

  age.dob.value = `${day}-${month}-${year}`;
});
  

    // -----------------------------
  // Safe scientific expression parser
  // -----------------------------
  class CalculatorError extends Error {
    constructor(message) {
      super(message);
      this.name = 'CalculatorError';
    }
  }

  function tokenize(input) {
    const s = input.replace(/\s+/g, '');
    const tokens = [];
    let i = 0;

    while (i < s.length) {
      const ch = s[i];

      // Numbers
      if (/\d|\./.test(ch)) {
        const start = i;
        let dots = 0;

        while (i < s.length && /[\d.]/.test(s[i])) {
          if (s[i] === '.') dots++;
          i++;
        }

        const raw = s.slice(start, i);

        if (dots > 1 || raw === '.') {
          throw new CalculatorError('Invalid number.');
        }

        tokens.push({
          type: 'number',
          value: Number(raw)
        });

        continue;
      }

      // Constants
      if (ch === 'π') {
        tokens.push({ type: 'const', value: Math.PI });
        i++;
        continue;
      }

      if (ch === 'e') {
        tokens.push({ type: 'const', value: Math.E });
        i++;
        continue;
      }

      // Operators
      // IMPORTANT: ÷ is included.
      if ('()+−-×÷*/%^'.includes(ch)) {
        tokens.push({
          type: 'op',
          value: ch === '-' ? '−' : ch
        });

        i++;
        continue;
      }

      // Functions
      const wordMatch = s
        .slice(i)
        .match(/^(asin|acos|atan|sqrt|sin|cos|tan|log|ln|abs)/i);

      if (wordMatch) {
        tokens.push({
          type: 'func',
          value: wordMatch[1].toLowerCase()
        });

        i += wordMatch[1].length;
        continue;
      }

      throw new CalculatorError(`Unsupported symbol: ${ch}`);
    }

    return insertImplicitMultiplication(tokens);
  }

  function insertImplicitMultiplication(tokens) {
    const out = [];

    const canEndValue = t =>
      t &&
      (
        t.type === 'number' ||
        t.type === 'const' ||
        (
          t.type === 'op' &&
          (t.value === ')' || t.value === '%')
        )
      );

    const canStartValue = t =>
      t &&
      (
        t.type === 'number' ||
        t.type === 'const' ||
        t.type === 'func' ||
        (
          t.type === 'op' &&
          t.value === '('
        )
      );

    for (let i = 0; i < tokens.length; i++) {
      const prev = out[out.length - 1];
      const curr = tokens[i];

      if (canEndValue(prev) && canStartValue(curr)) {
        out.push({
          type: 'op',
          value: '×'
        });
      }

      out.push(curr);
    }

    return out;
  }

  function parseExpression(input, angleMode) {
    const tokens = tokenize(input);
    let pos = 0;

    const peek = () => tokens[pos];
    const take = () => tokens[pos++];

    function expect(value) {
      if (!peek() || peek().value !== value) {
        throw new CalculatorError('Invalid parentheses.');
      }

      take();
    }

    // DEG / RAD conversion
    const toRad = x =>
      angleMode === 'DEG'
        ? x * Math.PI / 180
        : x;

    const fromRad = x =>
      angleMode === 'DEG'
        ? x * 180 / Math.PI
        : x;

    function factorial(n) {
      if (
        !Number.isFinite(n) ||
        n < 0 ||
        !Number.isInteger(n) ||
        n > 170
      ) {
        throw new CalculatorError(
          'Factorial needs a whole number from 0 to 170.'
        );
      }

      let result = 1;

      for (let i = 2; i <= n; i++) {
        result *= i;
      }

      return result;
    }

    function primary() {
      const t = peek();

      if (!t) {
        throw new CalculatorError('Incomplete expression.');
      }

      // Number / constant
      if (
        t.type === 'number' ||
        t.type === 'const'
      ) {
        take();
        return t.value;
      }

      // Parentheses
      if (
        t.type === 'op' &&
        t.value === '('
      ) {
        take();

        const value = addSub();

        expect(')');

        return value;
      }

      // Functions
      if (t.type === 'func') {
        const fn = take().value;
        let arg;

        if (
          peek() &&
          peek().value === '('
        ) {
          take();

          arg = addSub();

          expect(')');
        } else {
          arg = unary();
        }

        switch (fn) {
          case 'sqrt':
            if (arg < 0) {
              throw new CalculatorError(
                'Square root needs a non-negative value.'
              );
            }

            return Math.sqrt(arg);

          case 'log':
            if (arg <= 0) {
              throw new CalculatorError(
                'Log needs a positive value.'
              );
            }

            return Math.log10(arg);

          case 'ln':
            if (arg <= 0) {
              throw new CalculatorError(
                'ln needs a positive value.'
              );
            }

            return Math.log(arg);

          case 'abs':
            return Math.abs(arg);

          case 'sin':
            return Math.sin(toRad(arg));

          case 'cos':
            return Math.cos(toRad(arg));

          case 'tan': {
            const radians = toRad(arg);

            if (
              Math.abs(Math.cos(radians)) < 1e-12
            ) {
              throw new CalculatorError(
                'tan is undefined at this angle.'
              );
            }

            return Math.tan(radians);
          }

          case 'asin':
            if (arg < -1 || arg > 1) {
              throw new CalculatorError(
                'sin⁻¹ needs a value from −1 to 1.'
              );
            }

            return fromRad(Math.asin(arg));

          case 'acos':
            if (arg < -1 || arg > 1) {
              throw new CalculatorError(
                'cos⁻¹ needs a value from −1 to 1.'
              );
            }

            return fromRad(Math.acos(arg));

          case 'atan':
            return fromRad(Math.atan(arg));

          default:
            throw new CalculatorError(
              'Unknown function.'
            );
        }
      }

      throw new CalculatorError(
        'Unexpected symbol.'
      );
    }

    function postfix() {
      let value = primary();

      // Percent
      while (
        peek() &&
        peek().type === 'op' &&
        peek().value === '%'
      ) {
        take();
        value /= 100;
      }

      return value;
    }

    function unary() {
      if (
        peek() &&
        peek().type === 'op' &&
        (
          peek().value === '−' ||
          peek().value === '+'
        )
      ) {
        const op = take().value;
        const value = unary();

        return op === '−'
          ? -value
          : value;
      }

      return postfix();
    }

    function power() {
      let left = unary();

      if (
        peek() &&
        peek().value === '^'
      ) {
        take();

        const right = power();

        left = Math.pow(left, right);
      }

      return left;
    }

    function mulDiv() {
      let left = power();

      while (
        peek() &&
        peek().type === 'op' &&
        ['×', '÷', '*', '/'].includes(
          peek().value
        )
      ) {
        const op = take().value;
        const right = power();

        if (
          (op === '÷' || op === '/') &&
          Math.abs(right) < 1e-15
        ) {
          throw new CalculatorError(
            'Cannot divide by zero.'
          );
        }

        if (
          op === '×' ||
          op === '*'
        ) {
          left *= right;
        } else {
          left /= right;
        }
      }

      return left;
    }

    function addSub() {
      let left = mulDiv();

      while (
        peek() &&
        peek().type === 'op' &&
        (
          peek().value === '+' ||
          peek().value === '−'
        )
      ) {
        const op = take().value;
        const right = mulDiv();

        if (op === '+') {
          left += right;
        } else {
          left -= right;
        }
      }

      return left;
    }

    const result = addSub();

    if (pos < tokens.length) {
      throw new CalculatorError(
        'Invalid expression.'
      );
    }

    if (!Number.isFinite(result)) {
      throw new CalculatorError(
        'Result is outside the supported range.'
      );
    }

    return result;
  }

  function cleanNumber(n) {
    const safe = Object.is(n, -0) ? 0 : n;

    const rounded =
      Math.abs(safe) < 1e-12
        ? 0
        : safe;

    return Number.parseFloat(
      rounded.toPrecision(12)
    );
  }

  function prettyNumber(n) {
    const c = cleanNumber(n);

    if (!Number.isFinite(c)) {
      return 'Error';
    }

    return new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 10,
      useGrouping: false
    }).format(c);
  }

  // -----------------------------
  // Calculator UI state
  // -----------------------------
  const calc = {
    expression: '',
    ans: null,
    angle: 'DEG',
    mode: 'basic',
    history: []
  };

  const display = $('#result-display');
  const expressionDisplay = $('#expression-display');
  const ansChip = $('#ans-chip');
  const scientificKeys = $('#scientific-keys');
  const historyPanel = $('#history-panel');
  const historyList = $('#history-list');

  function showError(message) {
    display.textContent = 'Error';

    expressionDisplay.textContent =
      message;

    display.classList.remove('flash');

    void display.offsetWidth;

    display.classList.add('flash');
  }

  function updateDisplay() {
    display.textContent =
      calc.expression
        ? calc.expression
        : '0';

    if (!calc.expression) {
      expressionDisplay.textContent =
        '\u00a0';
    }

    ansChip.textContent =
      calc.ans === null
        ? 'ANS: —'
        : `ANS: ${prettyNumber(calc.ans)}`;
  }

  function endsWithValue(expr) {
    return /[\d.)%πe]$/.test(expr);
  }

  function lastNumericChunk(expr) {
    const m = expr.match(
      /(?:^|[+−×÷^(])(-?(?:\d*\.)?\d*)$/
    );

    return m ? m[1] : '';
  }

  function appendToken(token) {
    if (calc.expression === 'Error') {
      calc.expression = '';
    }

    // 00
    if (token === '00') {
      const chunk =
        lastNumericChunk(
          calc.expression
        );

      if (
        !chunk ||
        chunk === '-'
      ) {
        return;
      }
    }

    // Decimal
    if (token === '.') {
      const chunk =
        lastNumericChunk(
          calc.expression
        );

      if (chunk.includes('.')) {
        return;
      }

      if (!chunk) {
        token = '0.';
      }
    }

    // Operators
    if (
      [
        '+',
        '−',
        '×',
        '÷',
        '%',
        '^'
      ].includes(token)
    ) {
      if (
        !calc.expression &&
        token !== '−'
      ) {
        return;
      }

      if (
        /[+−×÷^]$/.test(
          calc.expression
        )
      ) {
        calc.expression =
          calc.expression.slice(0, -1) +
          token;
      } else {
        calc.expression += token;
      }

      updateDisplay();
      return;
    }

    // Closing bracket
    if (token === ')') {
      const opens =
        (
          calc.expression.match(
            /\(/g
          ) || []
        ).length;

      const closes =
        (
          calc.expression.match(
            /\)/g
          ) || []
        ).length;

      if (
        closes >= opens ||
        !calc.expression ||
        /[+−×÷^(]$/.test(
          calc.expression
        )
      ) {
        return;
      }
    }

    // Implicit multiplication
    if (
      ['(', 'π', 'e'].includes(token) &&
      endsWithValue(
        calc.expression
      )
    ) {
      calc.expression += '×';
    }

    calc.expression += token;

    updateDisplay();
  }

  function clearCalc() {
    calc.expression = '';

    expressionDisplay.textContent =
      '\u00a0';

    updateDisplay();
  }

  function backspace() {
    calc.expression =
      calc.expression.slice(0, -1);

    updateDisplay();
  }

  function setFunction(action) {
    if (calc.expression === 'Error') {
      clearCalc();
    }

    const directMap = {
      sqrt: 'sqrt(',
      log: 'log(',
      ln: 'ln(',
      sin: 'sin(',
      cos: 'cos(',
      tan: 'tan(',
      asin: 'asin(',
      acos: 'acos(',
      atan: 'atan(',
      abs: 'abs('
    };

    if (directMap[action]) {
      if (
        endsWithValue(
          calc.expression
        )
      ) {
        calc.expression += '×';
      }

      calc.expression +=
        directMap[action];

      updateDisplay();
      return;
    }

    if (action === 'square') {
      if (!calc.expression) return;

      calc.expression += '^2';
    }

    if (action === 'cube') {
      if (!calc.expression) return;

      calc.expression += '^3';
    }

    if (action === 'power') {
      if (!calc.expression) return;

      calc.expression += '^';
    }

    if (action === 'reciprocal') {
      if (!calc.expression) {
        calc.expression = '1/';
      } else {
        calc.expression =
          `1/(${calc.expression})`;
      }
    }

    updateDisplay();
  }

  // -----------------------------
  // Factorial
  // -----------------------------
  function applyFactorial() {
    if (
      !calc.expression ||
      !endsWithValue(
        calc.expression
      )
    ) {
      return;
    }

    try {
      const value =
        parseExpression(
          calc.expression,
          calc.angle
        );

      if (
        !Number.isInteger(value) ||
        value < 0 ||
        value > 170
      ) {
        throw new CalculatorError(
          'Factorial needs a whole number from 0 to 170.'
        );
      }

      let result = 1;

      for (
        let i = 2;
        i <= value;
        i++
      ) {
        result *= i;
      }

      const oldExpression =
        calc.expression;

      calc.ans = result;

      calc.history.unshift({
        expr: `${oldExpression}!`,
        result
      });

      calc.history =
        calc.history.slice(0, 12);

      expressionDisplay.textContent =
        `${oldExpression}!`;

      calc.expression =
        prettyNumber(result);

      renderHistory();
      updateDisplay();

      expressionDisplay.textContent =
        `${oldExpression}!`;

    } catch (err) {
      showError(
        err instanceof CalculatorError
          ? err.message
          : 'Could not calculate factorial.'
      );

      calc.expression = '';
    }
  }

  function evaluateExpression(expr) {
    return cleanNumber(
      parseExpression(
        expr,
        calc.angle
      )
    );
  }

  // -----------------------------
  // Equals
  // -----------------------------
  function doEquals() {
    const expr = calc.expression;

    if (!expr) return;

    try {
      let normalized = expr;

      // Automatically close brackets.
      const opens =
        (
          normalized.match(
            /\(/g
          ) || []
        ).length;

      const closes =
        (
          normalized.match(
            /\)/g
          ) || []
        ).length;

      if (
        opens > closes &&
        !/[+−×÷^(]$/.test(
          normalized
        )
      ) {
        normalized += ')'.repeat(
          opens - closes
        );
      }

      const result =
        evaluateExpression(
          normalized
        );

      calc.ans = result;

      calc.history.unshift({
        expr: normalized,
        result
      });

      calc.history =
        calc.history.slice(0, 12);

      expressionDisplay.textContent =
        normalized;

      calc.expression =
        prettyNumber(result);

      display.textContent =
        calc.expression;

      display.classList.remove(
        'flash'
      );

      void display.offsetWidth;

      display.classList.add('flash');

      renderHistory();
      updateDisplay();

      expressionDisplay.textContent =
        normalized;

    } catch (err) {
      const message =
        err instanceof CalculatorError
          ? err.message
          : 'Could not calculate that expression.';

      showError(message);

      calc.expression = '';
    }
  }

  // -----------------------------
  // History
  // -----------------------------
  function renderHistory() {
    if (!calc.history.length) {
      historyList.innerHTML =
        '<div class="history-empty">No calculations yet.</div>';

      return;
    }

    historyList.innerHTML =
      calc.history
        .map(item =>
          `<div class="history-item">
            <span>${escapeHtml(item.expr)} =</span>
            <strong>${escapeHtml(prettyNumber(item.result))}</strong>
          </div>`
        )
        .join('');
  }

  function escapeHtml(value) {
    return String(value).replace(
      /[&<>"']/g,
      ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[ch])
    );
  }

  // -----------------------------
  // Basic / Scientific mode
  // -----------------------------
  function setMode(mode) {
    calc.mode = mode;

    $$('.mode-btn').forEach(btn => {
      const active =
        btn.dataset.mode === mode;

      btn.classList.toggle(
        'active',
        active
      );

      btn.setAttribute(
        'aria-pressed',
        String(active)
      );
    });

    scientificKeys.hidden =
      mode !== 'scientific';
  }

  // -----------------------------
  // DEG / RAD
  // -----------------------------
  function setAngle(angle) {
    calc.angle = angle;

    $$('.angle-btn').forEach(btn => {
      const active =
        btn.dataset.angle === angle;

      btn.classList.toggle(
        'active',
        active
      );

      btn.setAttribute(
        'aria-pressed',
        String(active)
      );
    });
  }

  $$('.mode-btn').forEach(btn => {
    btn.addEventListener(
      'click',
      () =>
        setMode(
          btn.dataset.mode
        )
    );
  });

  $$('.angle-btn').forEach(btn => {
    btn.addEventListener(
      'click',
      () =>
        setAngle(
          btn.dataset.angle
        )
    );
  });

  // -----------------------------
  // Calculator buttons
  // -----------------------------
  $$('.key').forEach(btn => {
    btn.addEventListener(
      'click',
      () => {
        const token =
          btn.dataset.token;

        const action =
          btn.dataset.action;

        if (token) {
          if (
            token === 'e' &&
            calc.expression.endsWith('e')
          ) {
            return;
          }

          appendToken(token);
          return;
        }

        if (action === 'clear') {
          clearCalc();
        } else if (
          action === 'backspace'
        ) {
          backspace();
        } else if (
          action === 'equals'
        ) {
          doEquals();
        } else if (
          action === 'factorial'
        ) {
          applyFactorial();
        } else {
          setFunction(action);
        }
      }
    );
  });

  // -----------------------------
  // History buttons
  // -----------------------------
  $('#history-toggle')
    .addEventListener(
      'click',
      () => {
        const hidden =
          historyPanel.hidden;

        historyPanel.hidden =
          !hidden;

        $('#history-toggle')
          .setAttribute(
            'aria-expanded',
            String(hidden)
          );
      }
    );

  $('#history-clear')
    .addEventListener(
      'click',
      () => {
        calc.history = [];
        renderHistory();
      }
    );

  // -----------------------------
  // Keyboard support
  // -----------------------------
  window.addEventListener(
  'keydown',
  event => {

    // Let form fields receive normal keyboard input
    if (
      event.target.matches('input, textarea, select') ||
      event.target.isContentEditable
    ) {
      return;
    }

    const key = event.key;

    const map = {
        '*': '×',
        '/': '÷',
        '-': '−'
      };

      if (/^\d$/.test(key)) {
        appendToken(key);
        event.preventDefault();
        return;
      }

      if (
        [
          '+',
          '*',
          '/',
          '-',
          '%',
          '(',
          ')',
          '.'
        ].includes(key)
      ) {
        appendToken(
          map[key] || key
        );

        event.preventDefault();
        return;
      }

      if (
        key === 'Enter' ||
        key === '='
      ) {
        doEquals();
        event.preventDefault();
        return;
      }

      if (key === 'Escape') {
        clearCalc();
        event.preventDefault();
        return;
      }

      if (key === 'Backspace') {
        backspace();
        event.preventDefault();
      }
    }
  );

  updateDisplay();
  renderHistory();

  // -----------------------------
  // Lightweight monochrome network background
  // -----------------------------
  const canvas = $('#network');
  const ctx = canvas.getContext(
    '2d',
    { alpha: true }
  );

  const reduceMotion =
    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

  let particles = [];
  let raf = 0;

  function resizeCanvas() {
    const dpr =
      Math.min(
        window.devicePixelRatio || 1,
        2
      );

    canvas.width =
      Math.floor(
        window.innerWidth * dpr
      );

    canvas.height =
      Math.floor(
        window.innerHeight * dpr
      );

    canvas.style.width =
      `${window.innerWidth}px`;

    canvas.style.height =
      `${window.innerHeight}px`;

    ctx.setTransform(
      dpr,
      0,
      0,
      dpr,
      0,
      0
    );

    const count =
      Math.min(
        95,
        Math.max(
          42,
          Math.floor(
            (
              window.innerWidth *
              window.innerHeight
            ) / 17000
          )
        )
      );

    particles =
      Array.from(
        { length: count },
        () => ({
          x:
            Math.random() *
            window.innerWidth,

          y:
            Math.random() *
            window.innerHeight,

          vx:
            (Math.random() - .5) *
            .16,

          vy:
            (Math.random() - .5) *
            .16,

          r:
            Math.random() *
            1.5 +
            .65
        })
      );
  }

  function drawNetwork() {
    ctx.clearRect(
      0,
      0,
      window.innerWidth,
      window.innerHeight
    );

    const maxDist =
      Math.min(
        210,
        Math.max(
          150,
          window.innerWidth * .16
        )
      );

    for (
      let i = 0;
      i < particles.length;
      i++
    ) {
      const p = particles[i];

      if (!reduceMotion) {
        p.x += p.vx;
        p.y += p.vy;

        if (
          p.x < -10 ||
          p.x >
            window.innerWidth + 10
        ) {
          p.vx *= -1;
        }

        if (
          p.y < -10 ||
          p.y >
            window.innerHeight + 10
        ) {
          p.vy *= -1;
        }
      }

      for (
        let j = i + 1;
        j < particles.length;
        j++
      ) {
        const q = particles[j];

        const dx =
          p.x - q.x;

        const dy =
          p.y - q.y;

        const d =
          Math.hypot(dx, dy);

        if (d < maxDist) {
          ctx.strokeStyle =
            `rgba(48,48,48,${
              (1 - d / maxDist) * .32
            })`;

          ctx.lineWidth = .7;

          ctx.beginPath();

          ctx.moveTo(
            p.x,
            p.y
          );

          ctx.lineTo(
            q.x,
            q.y
          );

          ctx.stroke();
        }
      }
    }

    particles.forEach(p => {
      ctx.fillStyle =
        'rgba(28,28,28,.68)';

      ctx.beginPath();

      ctx.arc(
        p.x,
        p.y,
        p.r,
        0,
        Math.PI * 2
      );

      ctx.fill();
    });

    if (!reduceMotion) {
      raf =
        requestAnimationFrame(
          drawNetwork
        );
    }
  }

  window.addEventListener(
    'resize',
    resizeCanvas,
    { passive: true }
  );

  resizeCanvas();
  drawNetwork();
})();
