/* =========================================
   SKILLFORGE — MODULES & QUIZ CATALOG
   Source of truth for Modules, Lessons & Quizzes
   ========================================= */

const SKILLFORGE_DEFAULT_MODULES = [
  {
    id: 'html',
    code: 'Module 1',
    shortLabel: 'Module 1: HTML Foundations',
    title: 'HTML Foundations',
    description: 'Semantic structure, accessible forms, landmarks, and clean document architecture.',
    lessons: [
      {
        id: 'html-1',
        title: 'Semantic HTML & Document Landmarks',
        readTime: '6 min read',
        sections: [
          {
            id: 'why-semantic-html',
            heading: '1. Why Semantic Elements Matter',
            paragraphs: [
              'Semantic tags like <header>, <nav>, <main>, <article>, and <section> communicate structural meaning to browsers, search engines, and assistive technologies.',
              'Instead of wrapping every block in a generic <div>, semantic landmarks help learners and screen readers navigate pages faster.'
            ],
            callout: 'Accessible structure makes your markup easier to style and maintain as your project grows.',
            code: {
              file: 'index.html',
              snippet: `<main class="main-content">\n  <section aria-labelledby="modules-heading">\n    <h2 id="modules-heading">Learning Modules</h2>\n  </section>\n</main>`
            }
          },
          {
            id: 'heading-hierarchy',
            heading: '2. Clear Heading Hierarchy',
            paragraphs: [
              'Keep one primary <h1> per view and step down logically through <h2> and <h3> headings so document outlines stay predictable.'
            ]
          }
        ]
      },
      {
        id: 'html-2',
        title: 'Accessible Forms & Input Controls',
        readTime: '7 min read',
        sections: [
          {
            id: 'labels-and-inputs',
            heading: '1. Pairing Labels With Inputs',
            paragraphs: [
              'Every form control should have an explicit <label> so clicking the label text focuses or selects the input reliably.'
            ],
            code: {
              file: 'quiz.html',
              snippet: `<label class="option-item">\n  <input type="radio" name="quizOption" value="b" />\n  <span class="option-text">Flexbox</span>\n</label>`
            }
          }
        ]
      }
    ],
    quiz: {
      title: 'HTML Foundations Check',
      questions: [
        {
          id: 'q-html-1',
          tag: 'Multiple Choice',
          prompt: 'Which HTML element best represents the primary standalone content of a page?',
          options: [
            { key: 'a', text: '<aside>' },
            { key: 'b', text: '<main>' },
            { key: 'c', text: '<hr>' },
            { key: 'd', text: '<small>' }
          ],
          correct: 'b',
          explanation: '<main> wraps the dominant content unique to the document and should appear once per page.'
        },
        {
          id: 'q-html-2',
          tag: 'Multiple Choice',
          prompt: 'Why should you avoid using <div> for every layout container?',
          options: [
            { key: 'a', text: '<div> cannot hold CSS classes' },
            { key: 'b', text: '<div> breaks JavaScript event listeners' },
            { key: 'c', text: '<div> carries no semantic meaning on its own' },
            { key: 'd', text: '<div> is deprecated in HTML5' }
          ],
          correct: 'c',
          explanation: '<div> is a generic container with no built-in semantic or landmark role.'
        }
      ]
    }
  },
  {
    id: 'css',
    code: 'Module 2',
    shortLabel: 'Module 2: CSS Layouts',
    title: 'CSS Layouts & Styling',
    description: 'CSS variables, responsive Flexbox alignments, CSS Grid systems, and media queries.',
    lessons: [
      {
        id: 'css-1',
        title: 'Flexbox Alignment & Navigation Bars',
        readTime: '7 min read',
        sections: [
          {
            id: 'flexbox-axes',
            heading: '1. Main Axis vs. Cross Axis',
            paragraphs: [
              'Flexbox excels at one-dimensional distribution along a row or column using justify-content and align-items.'
            ],
            code: {
              file: 'css/styles.css',
              snippet: `.page-header {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 1rem;\n}`
            }
          }
        ]
      },
      {
        id: 'css-2',
        title: 'CSS Grid Systems & Responsive Layouts',
        readTime: '8 min read',
        sections: [
          {
            id: 'introduction-to-css-grid',
            heading: '1. Introduction to CSS Grid',
            paragraphs: [
              'Unlike Flexbox, which is designed for one-dimensional layouts (rows or columns), CSS Grid is a two-dimensional layout system.',
              'It handles columns and rows together, making it ideal for dashboard card grids and multi-column layouts.'
            ],
            callout: 'Use Flexbox for single-axis alignment (like navbars or button groups) and CSS Grid for two-dimensional grids.',
            code: {
              file: 'css/styles.css',
              snippet: `.modules-grid {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));\n  gap: 1.5rem;\n}`
            }
          },
          {
            id: 'defining-a-grid-container',
            heading: '2. Defining a Grid Container',
            paragraphs: [
              'Set display: grid and define tracks with grid-template-columns and auto-fill so cards adapt cleanly across viewports.'
            ]
          },
          {
            id: 'managing-grid-items',
            heading: '3. Managing Grid Items',
            paragraphs: [
              'Child elements automatically fill grid cells in source order unless you specify explicit row or column spans.'
            ]
          }
        ]
      }
    ],
    quiz: {
      title: 'CSS Grid & Flexbox Check',
      questions: [
        {
          id: 'q-css-1',
          tag: 'Multiple Choice',
          prompt: 'Which CSS layout system is best suited for aligning items along a single row or column?',
          options: [
            { key: 'a', text: 'CSS Grid' },
            { key: 'b', text: 'Flexbox' },
            { key: 'c', text: 'Float only' },
            { key: 'd', text: 'Position: fixed' }
          ],
          correct: 'b',
          explanation: 'Flexbox is designed for one-dimensional layouts along either a horizontal row or vertical column.'
        },
        {
          id: 'q-css-2',
          tag: 'Multiple Choice',
          prompt: 'What does repeat(auto-fill, minmax(290px, 1fr)) accomplish in a card grid?',
          options: [
            { key: 'a', text: 'Locks the grid to 1 fixed column on all screens' },
            { key: 'b', text: 'Automatically fits responsive columns of at least 290px that share remaining space' },
            { key: 'c', text: 'Disables gap spacing between cards' },
            { key: 'd', text: 'Converts grid items into inline text' }
          ],
          correct: 'b',
          explanation: 'auto-fill with minmax() creates as many tracks as fit and stretches each column evenly using 1fr.'
        },
        {
          id: 'q-css-3',
          tag: 'Multiple Choice',
          prompt: 'Where should reusable colors and radii be stored so all views stay consistent?',
          options: [
            { key: 'a', text: 'Inline style attributes on every tag' },
            { key: 'b', text: 'CSS custom properties inside :root' },
            { key: 'c', text: 'Inside <title> tags' },
            { key: 'd', text: 'Only inside @media print blocks' }
          ],
          correct: 'b',
          explanation: 'Defining design tokens as CSS variables in :root gives every component a single source of truth.'
        }
      ]
    }
  },
  {
    id: 'js',
    code: 'Module 3',
    shortLabel: 'Module 3: Interactive JS',
    title: 'Interactive JavaScript',
    description: 'DOM manipulation, event listeners, modular data structures, and localStorage state.',
    lessons: [
      {
        id: 'js-1',
        title: 'DOM Rendering & Event Delegation',
        readTime: '7 min read',
        sections: [
          {
            id: 'querying-and-rendering',
            heading: '1. Updating UI From State',
            paragraphs: [
              'Keep your application state in a clean object or array, then render DOM elements from that state so the UI stays in sync.'
            ],
            code: {
              file: 'js/app.js',
              snippet: `const container = document.getElementById('modules-container');\nif (container) {\n  container.innerHTML = renderModuleCards(modules, progress);\n}`
            }
          }
        ]
      },
      {
        id: 'js-2',
        title: 'Persisting State With localStorage',
        readTime: '6 min read',
        sections: [
          {
            id: 'json-serialization',
            heading: '1. Saving and Loading JSON',
            paragraphs: [
              'localStorage stores strings, so use JSON.stringify() when saving structured objects like UserProgress and JSON.parse() when reading them back.'
            ],
            callout: 'Always wrap JSON.parse() in a try/catch block so malformed storage data falls back safely to defaults.'
          }
        ]
      }
    ],
    quiz: {
      title: 'JavaScript Essentials Check',
      questions: [
        {
          id: 'q-js-1',
          tag: 'Multiple Choice',
          prompt: 'Which method adds a new item to the end of an array?',
          options: [
            { key: 'a', text: 'skills.pop("JavaScript")' },
            { key: 'b', text: 'skills.push("JavaScript")' },
            { key: 'c', text: 'skills.shift("JavaScript")' },
            { key: 'd', text: 'skills.length("JavaScript")' }
          ],
          correct: 'b',
          explanation: 'push() adds one or more items to the end of an array. pop() does the opposite: it removes the last item.'
        },
        {
          id: 'q-js-2',
          tag: 'Multiple Choice',
          prompt: 'Why is wrapping JSON.parse() in try/catch good defensive practice?',
          options: [
            { key: 'a', text: 'It speeds up CSS transitions' },
            { key: 'b', text: 'It prevents runtime crashes if stored data is corrupted or invalid JSON' },
            { key: 'c', text: 'It automatically creates a backend database' },
            { key: 'd', text: 'It bypasses browser storage limits' }
          ],
          correct: 'b',
          explanation: 'If localStorage contains invalid JSON, JSON.parse() throws a SyntaxError unless caught.'
        }
      ]
    }
  }
];

function getDefaultModules() {
  return SKILLFORGE_DEFAULT_MODULES.map((mod) => ({
    ...mod,
    lessons: mod.lessons.map((lesson) => ({
      ...lesson,
      sections: lesson.sections.map((sec) => ({
        ...sec,
        paragraphs: [...sec.paragraphs],
        code: sec.code ? { ...sec.code } : undefined,
      })),
    })),
    quiz: {
      ...mod.quiz,
      questions: mod.quiz.questions.map((q) => ({
        ...q,
        options: q.options.map((opt) => ({ ...opt })),
      })),
    },
  }));
}

function getModuleById(moduleId, modules = SKILLFORGE_DEFAULT_MODULES) {
  return modules.find((mod) => mod.id === moduleId) || modules[0] || null;
}

window.SkillForgeData = {
  SKILLFORGE_DEFAULT_MODULES,
  getDefaultModules,
  getModuleById,
};