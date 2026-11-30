(() => {
  'use strict';

  /* ---------- 1. Question Bank ---------- */
  const QUESTIONS = [
    {
      id: 'html-1',
      topic: 'html-a11y',
      topicLabel: 'HTML & Accessibility',
      prompt: 'Why should you avoid referencing a hidden error message via aria-describedby in initial HTML markup?',
      options: [
        'Screen readers announce text referenced by aria-describedby even while it is visually hidden.',
        'Browsers ignore aria-describedby on form inputs unless JavaScript sets it.',
        'It disables native HTML5 constraint validation popups.',
        'It causes CSS :user-invalid selectors to stop matching.'
      ],
      answer: 0,
      explanation: 'Elements referenced by aria-describedby are computed into the accessible description even when hidden with display: none, causing premature error announcements before interaction.'
    },
    {
      id: 'html-2',
      topic: 'html-a11y',
      topicLabel: 'HTML & Accessibility',
      prompt: 'Which element and method combination gives you native top-layer focus trapping, inert background content, and Esc dismissal?',
      options: [
        '<div role="dialog" aria-modal="true"> with display: flex',
        '<dialog> opened via dialog.showModal()',
        '<dialog> opened via dialog.show()',
        '<section popover="manual"> opened via showPopover()'
      ],
      answer: 1,
      explanation: 'Calling showModal() on a native <dialog> promotes it to the top layer, makes background content inert, traps focus, and wires Esc dismissal automatically.'
    },
    {
      id: 'html-3',
      topic: 'html-a11y',
      topicLabel: 'HTML & Accessibility',
      prompt: 'When building a sortable data table, where should the aria-sort attribute be placed?',
      options: [
        'On the <button> inside the header cell',
        'On the <table> element itself',
        'On the <th> of the currently sorted column only',
        'On every <th> with aria-sort="none" for unsorted columns'
      ],
      answer: 2,
      explanation: 'Set aria-sort="ascending" or "descending" exclusively on the active column’s <th> element and remove it from other headers.'
    },
    {
      id: 'html-4',
      topic: 'html-a11y',
      topicLabel: 'HTML & Accessibility',
      prompt: 'In a destructive confirmation modal (<dialog>), which button should receive the autofocus attribute?',
      options: [
        'The destructive Delete button so the user can confirm quickly',
        'The safe Cancel / Keep button to prevent accidental data loss',
        'The modal heading element using tabindex="-1"',
        'No element should receive focus when opening a modal'
      ],
      answer: 1,
      explanation: 'Placing autofocus on the safe action (like Cancel or Keep) protects users from accidentally confirming a destructive action with an extra Enter or Space press.'
    },
    {
      id: 'css-1',
      topic: 'css',
      topicLabel: 'Modern CSS',
      prompt: 'Why should color-scheme: light dark be declared on :root or html rather than only on body?',
      options: [
        'CSS custom properties cannot inherit from body.',
        'The root element controls the viewport canvas background and root scrollbars.',
        'light-dark() throws a syntax error when used inside body.',
        'prefers-color-scheme media queries only evaluate on :root.'
      ],
      answer: 1,
      explanation: 'Browsers inspect the root element (:root / html) to theme viewport-level UI like the initial canvas background and root scrollbars.'
    },
    {
      id: 'css-2',
      topic: 'css',
      topicLabel: 'Modern CSS',
      prompt: 'Which CSS pseudo-class styles invalid form fields only after the user has modified and left the field (or attempted submit)?',
      options: [
        ':invalid',
        ':focus-visible',
        ':user-invalid',
        ':placeholder-shown'
      ],
      answer: 2,
      explanation: ':user-invalid defers error styling until after user interaction or submission, avoiding distracting red borders on initial page load or mid-typing.'
    },
    {
      id: 'css-3',
      topic: 'css',
      topicLabel: 'Modern CSS',
      prompt: 'What happens if you declare animation-timeline: view() BEFORE the animation shorthand on the same rule?',
      options: [
        'The animation shorthand resets animation-timeline back to auto.',
        'The browser ignores the keyframes completely.',
        'The element automatically switches to prefers-reduced-motion.',
        'Nothing—property order never affects CSS shorthands.'
      ],
      answer: 0,
      explanation: 'Because the animation shorthand resets sub-properties it does not specify, animation-timeline and animation-range must be declared after animation.'
    },
    {
      id: 'css-4',
      topic: 'css',
      topicLabel: 'Modern CSS',
      prompt: 'How does CSS container-type: inline-size improve responsive data tables or cards inside dashboards?',
      options: [
        'It forces horizontal scrollbars to stay hidden on mobile.',
        'It lets @container rules adapt based on the component’s own width rather than the viewport.',
        'It automatically converts <table> elements into CSS Grid layouts.',
        'It prevents text wrapping inside table headers.'
      ],
      answer: 1,
      explanation: '@container queries measure the enclosing container’s inline size, so a widget adapts cleanly whether it sits in a narrow sidebar or a full-width panel.'
    },
    {
      id: 'js-1',
      topic: 'js',
      topicLabel: 'JavaScript & DOM',
      prompt: 'Why is Intl.Collator preferred over calling string.localeCompare() inside a large Array.sort() comparator?',
      options: [
        'localeCompare() only supports ASCII strings.',
        'Intl.Collator reuses the locale configuration once, avoiding repeated setup overhead on every comparison.',
        'Intl.Collator sorts numbers without converting strings.',
        'localeCompare() mutates the original strings.'
      ],
      answer: 1,
      explanation: 'Instantiating one Intl.Collator(undefined, { numeric: true, sensitivity: "base" }) outside the sort loop is much faster and handles natural numeric ordering cleanly.'
    },
    {
      id: 'js-2',
      topic: 'js',
      topicLabel: 'JavaScript & DOM',
      prompt: 'What is the advantage of reordering existing <tr> DOM nodes (via moveBefore or append) instead of rebuilding tbody.innerHTML on table sort?',
      code: 'for (const row of sortedRows) tbody.append(row);',
      options: [
        'It preserves row element identity, internal input state, focus, and enables view transitions.',
        'It automatically persists the sorted order into localStorage.',
        'It prevents browsers from firing click events on buttons.',
        'It bypasses CSS styling rules on <tbody>.'
      ],
      answer: 0,
      explanation: 'Moving existing DOM nodes keeps focus, checkbox/input state, and element identity intact, whereas innerHTML destroys and recreates every row.'
    },
    {
      id: 'js-3',
      topic: 'js',
      topicLabel: 'JavaScript & DOM',
      prompt: 'When implementing a two-state dark mode toggle, what should happen if the user switches back to the scheme that currently matches their OS preference?',
      options: [
        'Store that scheme explicitly in localStorage so it never changes.',
        'Remove the stored override from localStorage so the site follows future OS changes.',
        'Reload the page to reset CSS variables.',
        'Disable matchMedia listeners permanently.'
      ],
      answer: 1,
      explanation: 'Removing the stored value when the target matches the current system preference returns the site to automatic system mode without locking out future OS transitions.'
    },
    {
      id: 'js-4',
      topic: 'js',
      topicLabel: 'JavaScript & DOM',
      prompt: 'Why should you feature-detect "commandForElement" in HTMLButtonElement.prototype before adding a click fallback for invoker commands?',
      options: [
        'Invoker commands only work on <a> elements.',
        'In supporting browsers, a button click already fires the command event—an unconditional click listener would run the action twice.',
        'Feature detection automatically loads a polyfill from npm.',
        'Clicking a button with commandfor throws a TypeError in modern browsers.'
      ],
      answer: 1,
      explanation: 'Native invoker commands dispatch a command event on activation, so adding an unconditional click handler would double-trigger (for example, toggling sort twice).'
    }
  ];

  /* ---------- 2. Theme Toggle ---------- */
  const THEME_KEY = 'quiz-color-scheme';
  const STATS_KEY = 'quiz-best-stats';
  const metaTheme = document.querySelector('meta[name="color-scheme"]');
  const darkMatcher = window.matchMedia('(prefers-color-scheme: dark)');

  function applyStoredScheme(value) {
    metaTheme.content = value ?? 'light dark';
  }

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    const rendered =
      metaTheme.content === 'light' || metaTheme.content === 'dark'
        ? metaTheme.content
        : darkMatcher.matches
          ? 'dark'
          : 'light';
    const target = rendered === 'dark' ? 'light' : 'dark';
    const system = darkMatcher.matches ? 'dark' : 'light';
    try {
      if (target === system) {
        localStorage.removeItem(THEME_KEY);
        applyStoredScheme(null);
      } else {
        localStorage.setItem(THEME_KEY, target);
        applyStoredScheme(target);
      }
    } catch {
      applyStoredScheme(target === system ? null : target);
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === THEME_KEY) applyStoredScheme(e.newValue);
  });

  /* ---------- 3. Dialog Fallbacks & Invoker Fallback ---------- */
  const helpDialog = document.getElementById('help-dialog');
  const quitDialog = document.getElementById('quit-dialog');

  if (!('commandForElement' in HTMLButtonElement.prototype)) {
    document.querySelectorAll('button[command="show-modal"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.getElementById(btn.getAttribute('commandfor'))?.showModal();
      });
    });
  }

  if (helpDialog && !('closedBy' in HTMLDialogElement.prototype)) {
    let pressedOutside = false;
    const isOutside = (e) => {
      const r = helpDialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    helpDialog.addEventListener('pointerdown', (e) => { pressedOutside = isOutside(e); });
    helpDialog.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e)) helpDialog.close();
    });
  }

  helpDialog?.addEventListener('close', () => { helpDialog.returnValue = ''; });

  /* ---------- 4. Persistent Stats ---------- */
  function loadStats() {
    try {
      return JSON.parse(localStorage.getItem(STATS_KEY)) || { bestAccuracy: null, completed: 0, bestStreak: 0 };
    } catch {
      return { bestAccuracy: null, completed: 0, bestStreak: 0 };
    }
  }

  function saveStats(stats) {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(stats));
    } catch {
      /* Ignore */
    }
  }

  function renderBestStats() {
    const stats = loadStats();
    document.getElementById('best-accuracy').textContent =
      stats.bestAccuracy === null ? '—' : `${stats.bestAccuracy}%`;
    document.getElementById('quizzes-completed').textContent = String(stats.completed);
    document.getElementById('best-streak').textContent = String(stats.bestStreak);
  }

  /* ---------- 5. Quiz State & Elements ---------- */
  const setupScreen = document.getElementById('setup-screen');
  const quizScreen = document.getElementById('quiz-screen');
  const resultsScreen = document.getElementById('results-screen');

  const setupForm = document.getElementById('setup-form');
  const questionForm = document.getElementById('question-form');
  const questionCounter = document.getElementById('question-counter');
  const topicBadge = document.getElementById('topic-badge');
  const scorePill = document.getElementById('score-pill');
  const timerPill = document.getElementById('timer-pill');
  const timerDisplay = document.getElementById('timer-display');
  const pauseBtn = document.getElementById('pause-btn');
  const quitBtn = document.getElementById('quit-btn');
  const quizProgress = document.getElementById('quiz-progress');
  const questionText = document.getElementById('question-text');
  const questionCode = document.getElementById('question-code');
  const optionsContainer = document.getElementById('options-container');
  const feedbackBanner = document.getElementById('feedback-banner');
  const feedbackTitle = document.getElementById('feedback-title');
  const feedbackExplanation = document.getElementById('feedback-explanation');
  const submitAnswerBtn = document.getElementById('submit-answer-btn');
  const nextQuestionBtn = document.getElementById('next-question-btn');

  let session = null;
  let timerId = null;

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function showScreen(target) {
    setupScreen.hidden = target !== 'setup';
    quizScreen.hidden = target !== 'quiz';
    resultsScreen.hidden = target !== 'results';
  }

  function stopTimer() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function updateTimerUI() {
    if (!session) return;
    if (session.secondsPerQuestion === 0) {
      timerDisplay.textContent = 'Untimed';
      timerPill.classList.remove('is-warning', 'is-urgent');
      return;
    }
    timerDisplay.textContent = session.paused ? `${session.remaining}s (Paused)` : `${session.remaining}s`;
    timerPill.classList.toggle('is-warning', session.remaining <= 10 && session.remaining > 5);
    timerPill.classList.toggle('is-urgent', session.remaining <= 5);
  }

  function startTimer() {
    stopTimer();
    if (!session || session.secondsPerQuestion === 0 || session.answered) return;
    timerId = setInterval(() => {
      if (!session || session.paused || session.answered) return;
      session.remaining -= 1;
      updateTimerUI();
      if (session.remaining <= 0) {
        stopTimer();
        lockQuestion(null, true);
      }
    }, 1000);
  }

  function startQuiz(config) {
    const pool = config.topic === 'all'
      ? QUESTIONS
      : QUESTIONS.filter((q) => q.topic === config.topic);
    const picked = shuffle(pool).slice(0, Math.min(config.count, pool.length));

    session = {
      config,
      questions: picked,
      index: 0,
      score: 0,
      streak: 0,
      bestStreak: 0,
      secondsPerQuestion: config.seconds,
      remaining: config.seconds,
      questionStartMs: Date.now(),
      paused: false,
      answered: false,
      history: []
    };

    showScreen('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    const q = session.questions[session.index];
    session.answered = false;
    session.paused = false;
    session.remaining = session.secondsPerQuestion;
    session.questionStartMs = Date.now();

    pauseBtn.hidden = session.secondsPerQuestion === 0;
    pauseBtn.setAttribute('aria-pressed', 'false');
    pauseBtn.textContent = 'Pause';

    questionCounter.textContent = `Question ${session.index + 1} of ${session.questions.length}`;
    topicBadge.textContent = q.topicLabel;
    scorePill.textContent = `Score: ${session.score}`;
    quizProgress.max = session.questions.length;
    quizProgress.value = session.index + 1;

    questionText.textContent = q.prompt;
    if (q.code) {
      questionCode.hidden = false;
      questionCode.textContent = q.code;
    } else {
      questionCode.hidden = true;
      questionCode.textContent = '';
    }

    feedbackBanner.hidden = true;
    feedbackBanner.classList.remove('is-correct', 'is-wrong');
    submitAnswerBtn.hidden = false;
    submitAnswerBtn.disabled = true;
    nextQuestionBtn.hidden = true;
    nextQuestionBtn.textContent =
      session.index === session.questions.length - 1 ? 'See Results →' : 'Next Question →';

    optionsContainer.replaceChildren(
      ...q.options.map((optText, idx) => {
        const label = document.createElement('label');
        label.className = 'answer-option';

        const radio = document.createElement('input');
        radio.type = 'radio';
        radio.name = 'answer';
        radio.value = String(idx);

        const keyBadge = document.createElement('span');
        keyBadge.className = 'option-key';
        keyBadge.setAttribute('aria-hidden', 'true');
        keyBadge.textContent = String(idx + 1);

        const textSpan = document.createElement('span');
        textSpan.className = 'option-label';
        textSpan.textContent = optText;

        const stateSpan = document.createElement('span');
        stateSpan.className = 'option-state';

        label.append(radio, keyBadge, textSpan, stateSpan);
        return label;
      })
    );

    updateTimerUI();
    startTimer();
  }

  function lockQuestion(selectedIndex, timedOut = false) {
    if (!session || session.answered) return;
    session.answered = true;
    stopTimer();

    const q = session.questions[session.index];
    const elapsedSec =
      session.secondsPerQuestion > 0
        ? Math.max(1, session.secondsPerQuestion - session.remaining)
        : Math.max(1, Math.round((Date.now() - session.questionStartMs) / 1000));

    const isCorrect = selectedIndex === q.answer;
    if (isCorrect) {
      session.score += 1;
      session.streak += 1;
      session.bestStreak = Math.max(session.bestStreak, session.streak);
    } else {
      session.streak = 0;
    }

    session.history.push({
      question: q,
      selectedIndex,
      isCorrect,
      timedOut,
      elapsedSec
    });

    scorePill.textContent = `Score: ${session.score}`;

    const optionLabels = [...optionsContainer.querySelectorAll('.answer-option')];
    optionLabels.forEach((label, idx) => {
      label.classList.add('is-locked');
      const radio = label.querySelector('input');
      const stateSpan = label.querySelector('.option-state');
      radio.disabled = true;

      if (idx === q.answer) {
        label.classList.add('is-correct');
        stateSpan.textContent = '✓ Correct';
      } else if (idx === selectedIndex && !isCorrect) {
        label.classList.add('is-wrong');
        stateSpan.textContent = '✕ Your choice';
      }
    });

    feedbackBanner.hidden = false;
    feedbackBanner.classList.toggle('is-correct', isCorrect);
    feedbackBanner.classList.toggle('is-wrong', !isCorrect);

    if (timedOut) {
      feedbackTitle.textContent = '⏱ Time is up!';
    } else if (isCorrect) {
      feedbackTitle.textContent = '✓ Correct!';
    } else {
      feedbackTitle.textContent = '✕ Not quite';
    }
    feedbackExplanation.textContent = q.explanation;

    submitAnswerBtn.hidden = true;
    nextQuestionBtn.hidden = false;
    nextQuestionBtn.focus();
  }

  optionsContainer.addEventListener('change', () => {
    if (!session?.answered) {
      submitAnswerBtn.disabled = false;
    }
  });

  questionForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (session?.answered) return;
    const checked = questionForm.querySelector('input[name="answer"]:checked');
    if (!checked) return;
    lockQuestion(Number(checked.value), false);
  });

  nextQuestionBtn.addEventListener('click', () => {
    if (!session) return;
    if (session.index < session.questions.length - 1) {
      session.index += 1;
      renderQuestion();
    } else {
      showResults();
    }
  });

  pauseBtn.addEventListener('click', () => {
    if (!session || session.answered) return;
    session.paused = !session.paused;
    pauseBtn.setAttribute('aria-pressed', String(session.paused));
    pauseBtn.textContent = session.paused ? 'Resume' : 'Pause';
    updateTimerUI();
  });

  quitBtn.addEventListener('click', () => {
    if (!quitDialog) return;
    if (session && !session.answered) {
      session.paused = true;
      updateTimerUI();
    }
    quitDialog.showModal();
  });

  quitDialog?.addEventListener('close', () => {
    const choice = quitDialog.returnValue;
    quitDialog.returnValue = '';
    if (choice === 'quit') {
      stopTimer();
      session = null;
      showScreen('setup');
      renderBestStats();
    } else if (session && !session.answered) {
      session.paused = false;
      pauseBtn.setAttribute('aria-pressed', 'false');
      pauseBtn.textContent = 'Pause';
      updateTimerUI();
    }
  });

  /* ---------- 6. Keyboard Shortcuts (1-4 & Enter) ---------- */
  document.addEventListener('keydown', (e) => {
    if (quizScreen.hidden || helpDialog?.open || quitDialog?.open || !session) return;

    if (!session.answered && ['1', '2', '3', '4'].includes(e.key)) {
      const idx = Number(e.key) - 1;
      const radio = optionsContainer.querySelector(`input[value="${idx}"]`);
      if (radio) {
        radio.checked = true;
        radio.focus();
        submitAnswerBtn.disabled = false;
      }
    } else if (e.key === 'Enter' && session.answered && document.activeElement !== nextQuestionBtn) {
      e.preventDefault();
      nextQuestionBtn.click();
    }
  });

  /* ---------- 7. Results & Review ---------- */
  function showResults() {
    stopTimer();
    showScreen('results');

    const total = session.questions.length;
    const accuracy = Math.round((session.score / total) * 100);
    const totalSec = session.history.reduce((sum, item) => sum + item.elapsedSec, 0);
    const avgSec = Math.round(totalSec / total);

    const circumference = 2 * Math.PI * 52;
    const ringFill = document.getElementById('ring-fill');
    ringFill.style.strokeDashoffset = String(circumference * (1 - accuracy / 100));
    document.getElementById('ring-percent').textContent = `${accuracy}%`;

    const verdict =
      accuracy >= 80
        ? 'Outstanding mastery!'
        : accuracy >= 60
          ? 'Solid foundation!'
          : 'Great practice run!';
    document.getElementById('results-verdict-pill').textContent =
      accuracy >= 80 ? 'Top Tier' : accuracy >= 60 ? 'Proficient' : 'Keep Practicing';
    document.getElementById('results-heading').textContent = verdict;
    document.getElementById('results-subtitle').textContent =
      `You answered ${session.score} out of ${total} questions correctly.`;

    document.getElementById('final-score').textContent = `${session.score} / ${total}`;
    document.getElementById('final-streak').textContent = String(session.bestStreak);
    document.getElementById('final-avg-time').textContent = `${avgSec}s`;

    const stats = loadStats();
    stats.completed += 1;
    stats.bestAccuracy = stats.bestAccuracy === null ? accuracy : Math.max(stats.bestAccuracy, accuracy);
    stats.bestStreak = Math.max(stats.bestStreak, session.bestStreak);
    saveStats(stats);

    const reviewList = document.getElementById('review-list');
    reviewList.replaceChildren(
      ...session.history.map((entry, idx) => {
        const li = document.createElement('li');
        li.className = 'review-item';
        li.dataset.correct = String(entry.isCorrect);

        const head = document.createElement('div');
        head.className = 'review-item-head';

        const qTitle = document.createElement('span');
        qTitle.textContent = `${idx + 1}. ${entry.question.prompt}`;

        const badge = document.createElement('span');
        badge.className = `status-tag ${entry.isCorrect ? 'ok' : 'bad'}`;
        badge.textContent = entry.isCorrect ? '✓ Correct' : entry.timedOut ? '⏱ Timed Out' : '✕ Missed';

        head.append(qTitle, badge);

        const ans = document.createElement('div');
        ans.className = 'review-answers';
        const chosenText =
          entry.selectedIndex === null ? 'No answer selected' : entry.question.options[entry.selectedIndex];
        const correctText = entry.question.options[entry.question.answer];
        ans.textContent = entry.isCorrect
          ? `Your answer: ${chosenText}`
          : `Your answer: ${chosenText} · Correct answer: ${correctText}`;

        const exp = document.createElement('p');
        exp.className = 'review-exp';
        exp.textContent = entry.question.explanation;

        li.append(head, ans, exp);
        return li;
      })
    );

    // Reset review filter to All
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      const active = chip.dataset.reviewFilter === 'all';
      chip.classList.toggle('is-active', active);
      chip.setAttribute('aria-pressed', String(active));
    });
  }

  document.querySelectorAll('.filter-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const mode = chip.dataset.reviewFilter;
      document.querySelectorAll('.filter-chip').forEach((c) => {
        const active = c === chip;
        c.classList.toggle('is-active', active);
        c.setAttribute('aria-pressed', String(active));
      });
      document.querySelectorAll('.review-item').forEach((item) => {
        item.hidden = mode === 'incorrect' && item.dataset.correct === 'true';
      });
    });
  });

  document.getElementById('retry-btn')?.addEventListener('click', () => {
    if (session?.config) startQuiz(session.config);
  });

  document.getElementById('change-topic-btn')?.addEventListener('click', () => {
    showScreen('setup');
    renderBestStats();
  });

  /* ---------- 8. Setup Form ---------- */
  setupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const formData = new FormData(setupForm);
    startQuiz({
      topic: String(formData.get('topic') || 'all'),
      count: Number(formData.get('count') || 5),
      seconds: Number(formData.get('seconds') ?? 30)
    });
  });

  renderBestStats();
})();
