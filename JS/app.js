/* =========================================
   SKILLFORGE — CLIENT-SIDE APP ENGINE
   Entities: Modules & UserProgress (localStorage)
   ========================================= */

function createDefaultProgress(modules) {
  const completedLessons = {};
  const quizScores = {};

  modules.forEach((mod) => {
    completedLessons[mod.id] = [];
    quizScores[mod.id] = null;
  });

  return {
    lastActiveModuleId: modules[0]?.id || null,
    completedLessons,
    quizScores,
  };
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function loadState() {
  let modules = DEFAULT_MODULES;
  try {
    const savedModules = localStorage.getItem(STORAGE_KEYS.MODULES);
    if (savedModules) {
      const parsed = JSON.parse(savedModules);
      if (Array.isArray(parsed) && parsed.length > 0) {
        modules = parsed;
      }
    }
  } catch (err) {
    console.warn('Resetting modules to default:', err);
  }

  let progress = createDefaultProgress(modules);
  try {
    const savedProgress = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (savedProgress) {
      const parsed = JSON.parse(savedProgress);
      progress = {
        ...progress,
        ...parsed,
        completedLessons: {
          ...progress.completedLessons,
          ...(parsed.completedLessons || {}),
        },
        quizScores: {
          ...progress.quizScores,
          ...(parsed.quizScores || {}),
        },
      };
    }
  } catch (err) {
    console.warn('Resetting user progress to default:', err);
  }

  return { modules, progress };
}

function saveProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  } catch (err) {
    console.error('Failed to save UserProgress:', err);
  }
}

function getModuleStats(mod, progress) {
  const totalLessons = mod.lessons.length;
  const doneIds = Array.isArray(progress.completedLessons[mod.id])
    ? progress.completedLessons[mod.id]
    : [];
  const validDoneCount = mod.lessons.filter((lesson) => doneIds.includes(lesson.id)).length;
  const percent = totalLessons > 0 ? Math.round((validDoneCount / totalLessons) * 100) : 0;

  let statusLabel = 'Up Next';
  let badgeClass = 'badge-pending';
  let ctaLabel = 'Start Lesson';

  if (totalLessons > 0 && validDoneCount === totalLessons) {
    statusLabel = 'Completed';
    badgeClass = 'badge-complete';
    ctaLabel = 'Review Lessons';
  } else if (validDoneCount > 0) {
    statusLabel = 'In Progress';
    badgeClass = 'badge-progress';
    ctaLabel = 'Resume';
  }

  return {
    completedCount: validDoneCount,
    totalLessons,
    percent,
    statusLabel,
    badgeClass,
    ctaLabel,
  };
}

function getOverallStats(modules, progress) {
  let completedLessons = 0;
  let totalLessons = 0;

  modules.forEach((mod) => {
    const stats = getModuleStats(mod, progress);
    completedLessons += stats.completedCount;
    totalLessons += stats.totalLessons;
  });

  const percent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  return { completedLessons, totalLessons, percent };
}

function renderSidebarStreak(progress) {
  const streakTitle = document.querySelector('.streak-title');
  if (streakTitle && typeof progress.streakDays === 'number') {
    streakTitle.textContent = `${progress.streakDays}-Day Streak`;
  }
}

/* =========================================
   1. DASHBOARD VIEW (index.html)
   ========================================= */
function initDashboard(modules, progress) {
  const container = document.getElementById('modules-container');
  const overallText = document.getElementById('overall-progress-text');
  const overallBar = document.getElementById('overall-progress-bar');
  const overallTrack = overallBar ? overallBar.closest('[role="progressbar"]') : null;
  const continueBtn = document.querySelector('.page-header .btn-primary');

  if (!container) return;

  const overall = getOverallStats(modules, progress);
  if (overallText) {
    overallText.textContent = `${overall.completedLessons} / ${overall.totalLessons} Lessons Completed`;
  }
  if (overallBar) {
    overallBar.style.width = `${overall.percent}%`;
  }
  if (overallTrack) {
    overallTrack.setAttribute('aria-valuenow', String(overall.percent));
  }
  if (continueBtn) {
    const targetMod = progress.lastActiveModuleId || modules[0]?.id || 'html';
    continueBtn.setAttribute('href', `lesson.html?module=${encodeURIComponent(targetMod)}`);
  }

  container.innerHTML = modules
    .map((mod) => {
      const stats = getModuleStats(mod, progress);
      const quizResult = progress.quizScores[mod.id];
      const quizMeta = quizResult
        ? ` • Best Quiz: ${quizResult.score}/${quizResult.total}`
        : '';

      return `
        <article class="module-card" data-module-id="${escapeHtml(mod.id)}">
          <div class="card-top">
            <span class="badge ${stats.badgeClass}">${escapeHtml(stats.statusLabel)}</span>
            <span class="lesson-count">${stats.completedCount} / ${stats.totalLessons} Lessons${escapeHtml(quizMeta)}</span>
          </div>
          <h3>${escapeHtml(mod.title)}</h3>
          <p>${escapeHtml(mod.description)}</p>
          <div class="card-progress">
            <div class="progress-track small">
              <div class="progress-fill" style="width: ${stats.percent}%;"></div>
            </div>
          </div>
          <div class="card-actions">
            <a href="lesson.html?module=${encodeURIComponent(mod.id)}" class="${stats.completedCount > 0 && stats.completedCount < stats.totalLessons ? 'btn-primary' : 'btn-secondary'}">${escapeHtml(stats.ctaLabel)}</a>
            <a href="quiz.html?module=${encodeURIComponent(mod.id)}" class="btn-outline">Take Quiz</a>
          </div>
        </article>
      `;
    })
    .join('');
}

/* =========================================
   2. LESSON READER VIEW (lesson.html)
   ========================================= */
function initLessonReader(modules, progress) {
  const articleEl = document.querySelector('.lesson-article');
  if (!articleEl) return;

  const params = new URLSearchParams(window.location.search);
  const requestedModId = params.get('module') || progress.lastActiveModuleId || modules[0].id;
  let currentModule = modules.find((m) => m.id === requestedModId) || modules[0];

  const completedList = progress.completedLessons[currentModule.id] || [];
  const firstIncompleteIndex = currentModule.lessons.findIndex((l) => !completedList.includes(l.id));
  let currentLessonIndex = firstIncompleteIndex >= 0 ? firstIncompleteIndex : 0;

  progress.lastActiveModuleId = currentModule.id;
  saveProgress(progress);

  const badgeEl = articleEl.querySelector('.lesson-meta .badge');
  const titleEl = articleEl.querySelector('.lesson-header h1');
  const subtitleEl = articleEl.querySelector('.lesson-subtitle');
  const infoBarEl = articleEl.querySelector('.lesson-info-bar');
  const contentEl = articleEl.querySelector('.lesson-content');
  const footerNavEl = articleEl.querySelector('.lesson-footer-nav');
  const tocListEl = document.querySelector('.toc-sidebar nav ul');
  const tocBarEl = document.querySelector('.toc-progress-card .progress-fill');
  const tocSummaryEl = document.querySelector('.toc-progress-card .streak-sub');

  function renderLesson() {
    const lesson = currentModule.lessons[currentLessonIndex] || currentModule.lessons[0];
    const doneIds = progress.completedLessons[currentModule.id] || [];
    const isCompleted = doneIds.includes(lesson.id);
    const modStats = getModuleStats(currentModule, progress);

    if (badgeEl) {
      badgeEl.textContent = currentModule.shortLabel;
      badgeEl.className = `badge ${modStats.badgeClass}`;
    }
    if (titleEl) {
      titleEl.textContent = lesson.title;
    }
    if (subtitleEl) {
      subtitleEl.textContent = currentModule.description;
    }
    if (infoBarEl) {
      infoBarEl.innerHTML = `
        <span>⏱️ ${escapeHtml(lesson.readTime)}</span>
        <span>•</span>
        <span>Lesson ${currentLessonIndex + 1} of ${currentModule.lessons.length}</span>
      `;
    }

    if (contentEl) {
      contentEl.innerHTML = lesson.sections
        .map((sec, idx) => {
          const paragraphsHtml = sec.paragraphs
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join('');

          const calloutHtml = sec.callout
            ? `
              <div class="callout-box">
                <span class="callout-icon">💡</span>
                <p><strong>Key Takeaway:</strong> ${escapeHtml(sec.callout)}</p>
              </div>
            `
            : '';

          const codeHtml = sec.code
            ? `
              <div class="code-block-wrapper">
                <div class="code-header">
                  <span>${escapeHtml(sec.code.file)}</span>
                  <button type="button" class="copy-btn" data-code="${encodeURIComponent(sec.code.snippet)}">Copy</button>
                </div>
                <pre><code>${escapeHtml(sec.code.snippet)}</code></pre>
              </div>
            `
            : '';

          return `
            <section id="${escapeHtml(sec.id)}" ${idx === 0 ? 'class="first-section"' : ''}>
              <h2>${escapeHtml(sec.heading)}</h2>
              ${paragraphsHtml}
              ${calloutHtml}
              ${codeHtml}
            </section>
          `;
        })
        .join('');

      contentEl.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const rawCode = decodeURIComponent(btn.getAttribute('data-code') || '');
          try {
            await navigator.clipboard.writeText(rawCode);
            btn.textContent = 'Copied!';
            setTimeout(() => {
              btn.textContent = 'Copy';
            }, 1500);
          } catch {
            btn.textContent = 'Select manually';
          }
        });
      });
    }

    if (tocListEl) {
      tocListEl.innerHTML = lesson.sections
        .map((sec, idx) => `
          <li>
            <a href="#${escapeHtml(sec.id)}" class="toc-link ${idx === 0 ? 'active' : ''}">${escapeHtml(sec.heading)}</a>
          </li>
        `)
        .join('');

      tocListEl.querySelectorAll('.toc-link').forEach((link) => {
        link.addEventListener('click', () => {
          tocListEl.querySelectorAll('.toc-link').forEach((l) => l.classList.remove('active'));
          link.classList.add('active');
        });
      });
    }

    if (tocBarEl) {
      tocBarEl.style.width = `${modStats.percent}%`;
    }
    if (tocSummaryEl) {
      tocSummaryEl.textContent = `${modStats.completedCount} of ${modStats.totalLessons} lessons finished`;
    }

    if (footerNavEl) {
      const hasPrev = currentLessonIndex > 0;
      const prevLabel = hasPrev
        ? `← Previous: ${currentModule.lessons[currentLessonIndex - 1].title}`
        : '← Dashboard';
      const prevHref = hasPrev ? '#prev-lesson' : 'index.html';

      footerNavEl.innerHTML = `
        <a href="${prevHref}" id="prev-lesson-link" class="btn-secondary">${escapeHtml(prevLabel)}</a>
        <button type="button" id="mark-complete-btn" class="btn-primary ${isCompleted ? 'completed' : ''}" style="${isCompleted ? 'background-color: #166534;' : ''}">
          ${isCompleted ? 'Completed! ✓' : 'Mark as Completed ✓'}
        </button>
        <a href="quiz.html?module=${encodeURIComponent(currentModule.id)}" class="btn-primary-outline">Next: Take Quiz →</a>
      `;

      const prevLink = document.getElementById('prev-lesson-link');
      if (prevLink && hasPrev) {
        prevLink.addEventListener('click', (e) => {
          e.preventDefault();
          currentLessonIndex -= 1;
          renderLesson();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        });
      }

      const completeBtn = document.getElementById('mark-complete-btn');
      if (completeBtn) {
        completeBtn.addEventListener('click', () => {
          const currentDone = progress.completedLessons[currentModule.id] || [];
          const exists = currentDone.includes(lesson.id);

          progress.completedLessons[currentModule.id] = exists
            ? currentDone.filter((id) => id !== lesson.id)
            : [...currentDone, lesson.id];

          saveProgress(progress);

          if (!exists && currentLessonIndex < currentModule.lessons.length - 1) {
            currentLessonIndex += 1;
          }
          renderLesson();
        });
      }
    }
  }

  renderLesson();
}

/* =========================================
   3. QUIZ HUB VIEW (quiz.html)
   ========================================= */
function initQuizHub(modules, progress) {
  const quizForm = document.getElementById('quiz-form');
  if (!quizForm) return;

  const selectEl = document.getElementById('module-select');
  const badgeEl = document.getElementById('quiz-module-badge');
  const titleEl = document.getElementById('quiz-title');
  const scoreDisplayEl = document.getElementById('quiz-score-display');
  const counterEl = document.getElementById('question-counter');
  const percentEl = document.getElementById('question-percent');
  const progressBarEl = document.getElementById('quiz-progress-bar');
  const tagEl = document.querySelector('.question-tag');
  const promptEl = document.getElementById('question-prompt');
  const feedbackEl = document.getElementById('quiz-feedback');
  const feedbackTitleEl = document.getElementById('feedback-title');
  const feedbackExplanationEl = document.getElementById('feedback-explanation');
  const checkBtn = document.getElementById('check-answer-btn');
  const nextBtn = document.getElementById('next-question-btn');
  const restartBtn = document.getElementById('restart-quiz-btn');

  const params = new URLSearchParams(window.location.search);
  const initialModId = params.get('module') || progress.lastActiveModuleId || modules[1]?.id || modules[0].id;

  let activeModule = modules.find((m) => m.id === initialModId) || modules[0];
  let questionIndex = 0;
  let score = 0;
  let answeredCurrent = false;

  if (selectEl) {
    selectEl.value = activeModule.id;
    selectEl.addEventListener('change', () => {
      activeModule = modules.find((m) => m.id === selectEl.value) || modules[0];
      resetQuiz();
    });
  }

  function resetQuiz() {
    questionIndex = 0;
    score = 0;
    answeredCurrent = false;
    renderQuestion();
  }

	  function submitCurrentAnswer() {
    if (answeredCurrent) return true;

    const currentQ = activeModule.quiz.questions[questionIndex];
    const selectedInput = quizForm.querySelector('input[name="quizOption"]:checked');

    if (!selectedInput) {
      if (feedbackEl && feedbackTitleEl && feedbackExplanationEl) {
          feedbackEl.hidden = false;
          feedbackEl.classList.add('is-error');
          feedbackTitleEl.textContent = 'Select an option first';
          feedbackExplanationEl.textContent = 'Choose an answer choice before continuing to the next question.';
      }
      return false;
    }

    answeredCurrent = true;
    const chosenKey = selectedInput.value;
    const isCorrect = chosenKey === currentQ.correct;

		const totalQuestions = activeModule.quiz.questions.length;

    if (isCorrect) {
			score += 1;
			if (scoreDisplayEl) {
				scoreDisplayEl.textContent = `${score} / ${totalQuestions}`;
			}
    }

    quizForm.querySelectorAll('.option-item').forEach((item) => {
			const key = item.getAttribute('data-option-key');
			const input = item.querySelector('input');
			if (input) input.disabled = true;
			item.classList.remove('is-selected');

			if (key === currentQ.correct) {
				item.classList.add('is-correct');
			} else if (key === chosenKey && !isCorrect) {
				item.classList.add('is-incorrect');
			}
    });

    if (feedbackEl && feedbackTitleEl && feedbackExplanationEl) {
			feedbackEl.hidden = false;
			feedbackEl.classList.toggle('is-error', !isCorrect);
			feedbackTitleEl.textContent = isCorrect ? 'Correct!' : 'Not quite right';
			feedbackExplanationEl.textContent = currentQ.explanation;
    }

    checkBtn.disabled = true;

		if (nextBtn) {
			nextBtn.hidden = false;
			nextBtn.disabled = false;
			nextBtn.removeAttribute('disabled');
			nextBtn.removeAttribute('aria-disabled');
			nextBtn.textContent =
				questionIndex === totalQuestions - 1 ? 'View Results →' : 'Next Question →';
		}
  }

  function renderQuestion() {
    const questions = activeModule.quiz.questions;
    const totalQ = questions.length;
    const isFinished = questionIndex >= totalQ;
    const currentQ = isFinished ? questions[totalQ - 1] : questions[questionIndex];
    const stepNumber = isFinished ? totalQ : questionIndex + 1;
    const pct = Math.round((stepNumber / totalQ) * 100);

    if (badgeEl) badgeEl.textContent = activeModule.shortLabel;
    if (titleEl) titleEl.textContent = activeModule.quiz.title;
    if (scoreDisplayEl) scoreDisplayEl.textContent = `${score} / ${totalQ}`;
    if (counterEl) {
      counterEl.textContent = isFinished
        ? `Quiz Completed (${totalQ} of ${totalQ})`
        : `Question ${questionIndex + 1} of ${totalQ}`;
    }
    if (percentEl) percentEl.textContent = `${pct}%`;
    if (progressBarEl) progressBarEl.style.width = `${pct}%`;

    if (feedbackEl) {
      feedbackEl.hidden = true;
      feedbackEl.classList.remove('is-error');
    }

		if (nextBtn) {
			nextBtn.hidden = true;                 // hide until answered
			nextBtn.disabled = true;
			nextBtn.setAttribute('disabled', '');
			nextBtn.setAttribute('aria-disabled', 'true');
		}

    if (isFinished) {
      const savedBest = progress.quizScores[activeModule.id];
      const bestScore = savedBest ? Math.max(savedBest.score, score) : score;
      progress.quizScores[activeModule.id] = { score: bestScore, total: totalQ };
      saveProgress(progress);

      if (tagEl) tagEl.textContent = 'Summary';
      if (promptEl) {
        promptEl.textContent = `You scored ${score} out of ${totalQ} on "${activeModule.quiz.title}".`;
      }
      quizForm.innerHTML = `
        <div class="callout-box">
          <span class="callout-icon">🏆</span>
          <p><strong>Best Recorded Score for ${escapeHtml(activeModule.title)}:</strong> ${bestScore} / ${totalQ}. Your progress is saved locally.</p>
        </div>
      `;
			if (checkBtn) {
        checkBtn.hidden = true;
        checkBtn.disabled = true;
        checkBtn.setAttribute('aria-disabled', 'true');
      }
      if (nextBtn) {
        nextBtn.hidden = true;
        nextBtn.disabled = true;
        nextBtn.setAttribute('aria-disabled', 'true');
				nextBtn.textContent =
    			questionIndex === totalQ - 1 ? 'View Results →' : 'Next Question →';
      }
      if (restartBtn) {
        restartBtn.hidden = false;
        restartBtn.disabled = false;
        restartBtn.removeAttribute('aria-disabled');
      }
      return;
    }

    answeredCurrent = false;
    if (tagEl) tagEl.textContent = currentQ.tag || 'Multiple Choice';
    if (promptEl) promptEl.textContent = currentQ.prompt;
    if (checkBtn) {
      checkBtn.hidden = false;
      checkBtn.disabled = false;
    }
    if (nextBtn) nextBtn.hidden = true;
    if (restartBtn) restartBtn.hidden = true;

    quizForm.innerHTML = currentQ.options
      .map((opt) => `
        <label class="option-item" data-option-key="${escapeHtml(opt.key)}">
          <input type="radio" name="quizOption" value="${escapeHtml(opt.key)}" />
          <span class="option-key">${escapeHtml(opt.key.toUpperCase())}</span>
          <span class="option-text">${escapeHtml(opt.text)}</span>
        </label>
      `)
      .join('');

    quizForm.querySelectorAll('.option-item').forEach((label) => {
      label.addEventListener('click', () => {
        if (answeredCurrent) return;
        quizForm.querySelectorAll('.option-item').forEach((item) => item.classList.remove('is-selected'));
        label.classList.add('is-selected');
      });
    });
  }

  if (checkBtn) {
    checkBtn.addEventListener('click', () => {
      submitCurrentAnswer();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (!answeredCurrent) return;
      questionIndex += 1;
      renderQuestion();
    });
  }

  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      resetQuiz();
    });
  }

  renderQuestion();
}

/* =========================================
   BOOTSTRAP
   ========================================= */
document.addEventListener('DOMContentLoaded', () => {
  const defaultModules = window.SkillForgeData
    ? window.SkillForgeData.getDefaultModules()
    : [];

  const modules = window.SkillForgeStorage
    ? window.SkillForgeStorage.loadModules(defaultModules)
    : defaultModules;

  const progress = window.SkillForgeStorage
    ? window.SkillForgeStorage.loadUserProgress(modules)
    : createDefaultProgress(modules);

  renderSidebarStreak(progress);
  initDashboard(modules, progress);
  initLessonReader(modules, progress);
  initQuizHub(modules, progress);
});