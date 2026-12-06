```text
Dailylife- / repository
$ cat README.md
```

# 🚀 Student Productivity Dashboard

A **single-file, no-setup productivity system** designed for students who want structure without complexity.

This isn’t just a tracker.
It’s a **lightweight accountability engine** that adapts to your consistency and pushes you to improve daily.

---

## ✨ Features

### 🧠 Core System

* Daily tracking (DSA, Aptitude, English, Workout, Subjects, Project)
* Smart completion feedback
* Personalized greeting with live date & time
* Realistic daily routine (college + cooking friendly)

---

### 🔥 Consistency Engine

* Current streak tracking
* All-time best streak
* Weekly progress (last 7 days)
* Mini visual progress chart

---

### 🎯 Adaptive Target System

* Targets auto-adjust based on your performance
* Prevents burnout and stagnation
* Keeps you in the “challenging but achievable” zone

---

### 😵 Bad Day Mode

* Minimal survival targets:

  * 1 DSA
  * 5 Aptitude
  * English
* Designed to **protect your streak**, not break you

---

### 📅 Phase Tracking (April → July)

* Structured placement preparation phases:

  * April → Habit building + project
  * May → Exam-focused maintenance
  * June → Intensive placement prep
  * July → Interview performance mode
* Progress bars for:

  * DSA
  * Aptitude
  * Workout consistency

---

### ✅ CS Checklist

* Persistent checklist for core subjects:

  * OS, DBMS, CN, OOP, etc.
* Saves automatically in localStorage

---

### 🌓 UI & Experience

* Dark / Light mode (persisted)
* Smooth interactions
* Clean, minimal UI using Tailwind CSS

---

## ⚙️ Adaptive Target Logic

Targets are stored in `localStorage`:

```json
{
  "dsa": 2,
  "aptitude": 10
}
```

### 📊 Evaluation Rules

* A **successful day**:

  * `dsa >= target.dsa`
  * `aptitude >= target.aptitude`

* System evaluates last **7 days**

### 🚀 Upgrade Condition

* If success ≥ **5/7 days**:

  * `dsa +1`
  * `aptitude +5`

### ⚖️ Downgrade Condition

* If failure ≥ **4/7 days**:

  * `dsa -1` (min: 1)
  * `aptitude -5` (min: 5)

### 🧠 Stability Rule

* Runs **once per day only**
* Prevents noisy or erratic changes

---

## 🕒 Daily Routine (Reality Mode)

Built for actual student life, not unrealistic schedules.

* **Morning:** 6:30 AM – 9:00 AM
* **College:** 9:00 AM – 5:00 PM
* **Evening:** 5:30 PM – 11:30 PM

Includes:

* Cooking
* Workout
* Study blocks (DSA + Aptitude)
* English practice
* Subject revision
* Planning + sleep

---

## 🧭 Phase Progress System

Accessible via **Phase Progress tab**

Each phase includes:

* Defined goals
* Progress tracking
* Visual feedback

| Phase | Focus                         |
| ----- | ----------------------------- |
| April | Habits + Project + DSA basics |
| May   | Exams + maintenance           |
| June  | Placement build phase         |
| July  | Interview performance         |

---

## 💾 LocalStorage Structure

| Key                    | Purpose                    |
| ---------------------- | -------------------------- |
| `tasks_YYYY-MM-DD`     | Daily tracking data        |
| `targets`              | Adaptive targets           |
| `adaptive_meta`        | Target evaluation metadata |
| `best_streak_all_time` | Highest streak             |
| `bad_day_mode`         | Bad day toggle             |
| `cs_checklist`         | Checklist state            |
| `daily_routine`        | Routine data               |
| `routine_version`      | Version control            |
| `theme`                | UI theme preference        |

---

## ▶️ Getting Started

No setup. No install. No excuses.

1. Open `index.html` in your browser
2. Go to **Daily Tracker**
3. Start logging your day
4. Watch your streak build (or collapse, depending on choices)

---

## 🛠 Tech Stack

* HTML
* Tailwind CSS (CDN)
* Vanilla JavaScript
* Font Awesome

---

## ⚠️ Philosophy

This dashboard is built on one idea:

> Consistency beats intensity.

* It adapts when you're improving
* It reduces pressure when you're struggling
* It never expects perfection

---

## 🧠 Final Note

This tool will not magically make you disciplined.

But if you use it daily, it will:

* expose your habits
* reinforce consistency
* and make progress visible

Which is… uncomfortably effective.

---

# Dailylife-
