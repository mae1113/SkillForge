# SkillForge — Interactive Learning & Quiz Hub

**SkillForge** is a responsive, client-side micro-learning and quiz web application for COMP3421 (Web Application Design and Development). Designed for students and self-paced learners studying web fundamentals—including HTML foundations, CSS layouts, and interactive JavaScript—it pairs focused lessons with instant quiz feedback and local progress persistence in the browser without requiring a backend server.

---

## Overview & Core Features

SkillForge is organized into three main views backed by client-side `localStorage`:

* **Course Dashboard (`index.html`)**
* Shows overall lesson completion metrics, progress bars, and module cards with status badges, lesson counts, and best quiz scores.
* Provides direct navigation to start, resume, or review lessons and launch module quizzes.


* **Lesson Reader (`lesson.html`)**
* Presents structured, distraction-free lessons with reading time, step indicators, section navigation, key takeaway callouts, and copyable code snippets.
* Lets learners mark lessons completed and move between lessons or over to the module quiz.


* **Interactive Quiz Hub (`quiz.html`)**
* Runs module-based multiple-choice quizzes with live scoring, progress tracking, instant answer feedback and explanations, and a summary screen displaying best recorded scores and a retry option.


* **Client-Side Persistence (`localStorage`)**
* Stores `Modules` and `UserProgress` locally in the browser across sessions and viewports.





---

## Prerequisites

To run or inspect SkillForge locally, you need:

* A modern web browser (such as Google Chrome) with `localStorage` and JavaScript enabled.
* *(Optional)* A local static HTTP server (such as Python's `http.server` or VS Code Live Server) for clean local serving.

---

## Installation & Setup

1. Obtain the project files (or extract the submission archive) containing the HTML views, stylesheets (`css/`), and JavaScript files (`js/`).
2. No external package installation (`npm install`) is required for this client-side build.

---

## Environment Variables & Database Setup

* **Environment Variables:** None required. SkillForge runs entirely on the client side and uses no backend API keys or `.env` configuration.
* **Database Setup:** None required. Rather than an external relational/NoSQL database, SkillForge persists `Modules` and `UserProgress` data in browser `localStorage` (`skillforge_modules_v1` and `skillforge_user_progress_v1`).



---

## Running the Application

1. Open `index.html` directly in your browser, or serve the project directory from a local static server and open the local URL in your browser.
2. Navigate between **Dashboard** (`index.html`), **Lessons** (`lesson.html`), and **Quiz Hub** (`quiz.html`) to study modules, mark lessons completed, and take quizzes.

### Resetting Progress / Test State

* Progress is saved in `localStorage` under `skillforge_user_progress_v1`.


* To reset back to a clean starting state, remove `skillforge_user_progress_v1` (or clear site storage for the page origin) in browser DevTools (**Application → Local Storage**) and refresh, while keeping `createDefaultProgress()` free of pre-seeded progress if you want a blank slate.

---

## Test Accounts & Sample Data

* **Test Accounts:** Not applicable (no login or user accounts are used).
* **Sample / Seed Data:** Module content and initial progress/quiz state are defined client-side in the app's data and storage scripts (`DEFAULT_MODULES` and `UserProgress` in `localStorage`) so you can test lessons, quiz grading, score recording, and reload persistence immediately.



---

## Deployment URL

* **Public Deployment URL:** Not deployed to a public hosting URL 

---

## Known Limitations & Future Work

* **Client-side storage only:** Because data lives in browser `localStorage`, progress is tied to the current browser and origin/device rather than synced to a central database or user account.
* **No backend or server-side validation:** All state updates, scoring, and data persistence occur on the client.
* **Potential enhancements:** Adding server-side persistence/accounts, richer interactive coding exercises, or expanded quiz question banks in future iterations.
