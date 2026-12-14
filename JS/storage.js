/* =========================================
   SKILLFORGE — LOCALSTORAGE PERSISTENCE
   Manages Modules & UserProgress entities
   ========================================= */

const STORAGE_KEYS = Object.freeze({
  MODULES: 'skillforge_modules_v1',
  PROGRESS: 'skillforge_user_progress_v1',
});

/**
 * Builds a clean default UserProgress object for the given modules.
 */
function createDefaultProgress(modules = []) {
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

/**
 * Safely parses JSON from localStorage with a fallback value.
 */
function safeParse(rawValue, fallback) {
  if (!rawValue) return fallback;
  try {
    return JSON.parse(rawValue);
  } catch (err) {
    console.warn('SkillForge storage parse warning:', err);
    return fallback;
  }
}

/**
 * Loads Modules from localStorage if cached, otherwise falls back to fallbackModules.
 */
function loadModules(fallbackModules = []) {
  const parsed = safeParse(localStorage.getItem(STORAGE_KEYS.MODULES), null);
  if (Array.isArray(parsed) && parsed.length > 0) {
    return parsed;
  }
  return fallbackModules;
}

/**
 * Saves Modules catalog to localStorage.
 */
function saveModules(modules) {
  try {
    localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(modules));
    return true;
  } catch (err) {
    console.error('Failed to save Modules to localStorage:', err);
    return false;
  }
}

/**
 * Loads UserProgress from localStorage and merges with defaults so missing keys
 * from older versions never break the app.
 */
function loadUserProgress(modules = []) {
  const defaults = createDefaultProgress(modules);
  const parsed = safeParse(localStorage.getItem(STORAGE_KEYS.PROGRESS), null);

  if (!parsed || typeof parsed !== 'object') {
    return defaults;
  }

  const mergedCompleted = { ...defaults.completedLessons };
  if (parsed.completedLessons && typeof parsed.completedLessons === 'object') {
    Object.keys(mergedCompleted).forEach((modId) => {
      if (Array.isArray(parsed.completedLessons[modId])) {
        mergedCompleted[modId] = [...new Set(parsed.completedLessons[modId])];
      }
    });
  }

  const mergedScores = { ...defaults.quizScores };
  if (parsed.quizScores && typeof parsed.quizScores === 'object') {
    Object.keys(mergedScores).forEach((modId) => {
      const entry = parsed.quizScores[modId];
      if (entry && typeof entry.score === 'number' && typeof entry.total === 'number') {
        mergedScores[modId] = { score: entry.score, total: entry.total };
      }
    });
  }

  return {
    lastActiveModuleId:
      typeof parsed.lastActiveModuleId === 'string'
        ? parsed.lastActiveModuleId
        : defaults.lastActiveModuleId,
    completedLessons: mergedCompleted,
    quizScores: mergedScores,
  };
}

/**
 * Saves UserProgress to localStorage.
 */
function saveUserProgress(progress) {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
    return true;
  } catch (err) {
    console.error('Failed to save UserProgress to localStorage:', err);
    return false;
  }
}

/**
 * Toggles a lesson's completion status for a module and persists UserProgress.
 * Returns the updated UserProgress object.
 */
function toggleLessonCompleted(progress, moduleId, lessonId) {
  const current = Array.isArray(progress.completedLessons[moduleId])
    ? progress.completedLessons[moduleId]
    : [];

  const exists = current.includes(lessonId);
  const updatedList = exists
    ? current.filter((id) => id !== lessonId)
    : [...current, lessonId];

  const updatedProgress = {
    ...progress,
    lastActiveModuleId: moduleId,
    completedLessons: {
      ...progress.completedLessons,
      [moduleId]: updatedList,
    },
  };

  saveUserProgress(updatedProgress);
  return updatedProgress;
}

/**
 * Records the best quiz score for a module and persists UserProgress.
 * Returns the updated UserProgress object.
 */
function recordQuizScore(progress, moduleId, score, total) {
  const previous = progress.quizScores[moduleId];
  const bestScore = previous ? Math.max(previous.score, score) : score;

  const updatedProgress = {
    ...progress,
    lastActiveModuleId: moduleId,
    quizScores: {
      ...progress.quizScores,
      [moduleId]: { score: bestScore, total },
    },
  };

  saveUserProgress(updatedProgress);
  return updatedProgress;
}

/**
 * Resets UserProgress back to clean defaults and saves to localStorage.
 */
function resetUserProgress(modules = []) {
  const freshProgress = createDefaultProgress(modules);
  saveUserProgress(freshProgress);
  return freshProgress;
}

// Expose helpers on window for multi-file classic <script> usage
window.SkillForgeStorage = {
  STORAGE_KEYS,
  createDefaultProgress,
  loadModules,
  saveModules,
  loadUserProgress,
  saveUserProgress,
  toggleLessonCompleted,
  recordQuizScore,
  resetUserProgress,
};