/**
 * Student Productivity Dashboard - Product Upgrade
 * Sections: UI, Storage, Logic
 */

// --- 1) CONFIG ---
const DEFAULT_TARGETS = {
    dsa: 2,
    aptitude: 10
};

const TARGET_BOUNDS = {
    minDsa: 1,
    maxDsa: 10,
    minAptitude: 5,
    maxAptitude: 50
};

const DEFAULT_TODAY = {
    dsa: 0,
    aptitude: 0,
    workout: false,
    english: false,
    subjects: false,
    project: false
};

const ROUTINE_VERSION = 2;
const DEFAULT_ROUTINE = [
    { t: "06:30 - 06:45", task: "Wake up + freshen up" },
    { t: "06:45 - 07:20", task: "Workout (35 min, no excuses)" },
    { t: "07:20 - 08:00", task: "Cook + breakfast" },
    { t: "08:00 - 08:20", task: "English (listening / speaking)" },
    { t: "08:20 - 08:50", task: "Light DSA (1 problem or revision)" },
    { t: "09:00 - 05:00", task: "College: focus in class + small revisions in breaks" },
    { t: "05:30 - 06:30", task: "Cook + dinner" },
    { t: "06:30 - 08:00", task: "Deep Work (DSA / Project)" },
    { t: "08:00 - 08:40", task: "Aptitude (10-15 questions)" },
    { t: "08:40 - 09:10", task: "English (speaking / writing)" },
    { t: "09:10 - 10:00", task: "Subjects / revision" },
    { t: "10:00 - 10:30", task: "Chill / light content" },
    { t: "10:30 - 11:00", task: "Plan next day + wind down" },
    { t: "11:30", task: "Sleep" }
];

const PHASES = [
    {
        key: 'april',
        month: 3,
        title: 'Phase 1: April',
        focus: 'Build habits + finish project + start DSA basics',
        targets: { dsaMin: 40, dsaMax: 50, aptitudeMin: 300, aptitudeMax: 300, workoutDaysMin: 20 },
        rule: 'Consistency > intensity'
    },
    {
        key: 'may',
        month: 4,
        title: 'Phase 2: May',
        focus: 'Semester exams first, maintain streak only',
        targets: { dsaMin: 20, dsaMax: 25, aptitudeMin: 150, aptitudeMax: 150, workoutDaysMin: 15 },
        rule: "Don't break momentum"
    },
    {
        key: 'june',
        month: 5,
        title: 'Phase 3: June',
        focus: 'Serious placement prep + project MVP',
        targets: { dsaMin: 80, dsaMax: 100, aptitudeMin: 400, aptitudeMax: 450, workoutDaysMin: 20 },
        rule: 'This month decides everything'
    },
    {
        key: 'july',
        month: 6,
        title: 'Phase 4: July',
        focus: 'Mock interviews + revision + performance',
        targets: { dsaMin: 60, dsaMax: 70, aptitudeMin: 300, aptitudeMax: 450, workoutDaysMin: 18 },
        rule: 'Performance > learning'
    }
];

// --- 2) DOM CACHE ---
const DOM = {
    tabs: [...document.querySelectorAll('.tab-content')],
    navItems: [...document.querySelectorAll('.nav-item')],
    csChecks: [...document.querySelectorAll('.cs-check')],

    greeting: document.getElementById('greeting'),
    liveDate: document.getElementById('live-date'),
    completionBadge: document.getElementById('completion-badge'),
    completionPercentage: document.getElementById('completion-percentage'),
    targetFeedback: document.getElementById('target-feedback'),
    quickSummaryTitle: document.getElementById('quick-summary-title'),
    targetDsaText: document.getElementById('target-dsa-text'),
    targetAptitudeText: document.getElementById('target-aptitude-text'),
    todayTargetSummary: document.getElementById('today-target-summary'),
    panelTargetDsa: document.getElementById('panel-target-dsa'),
    panelTargetAptitude: document.getElementById('panel-target-aptitude'),
    panelTargetEnglish: document.getElementById('panel-target-english'),
    panelTargetWorkout: document.getElementById('panel-target-workout'),
    statusText: document.getElementById('status-text'),

    statDsa: document.getElementById('stat-dsa'),
    statDsaLabel: document.getElementById('stat-dsa-label'),
    statAptitude: document.getElementById('stat-aptitude'),
    statAptitudeLabel: document.getElementById('stat-aptitude-label'),
    statDsaBar: document.getElementById('stat-dsa-bar'),
    statAptitudeBar: document.getElementById('stat-aptitude-bar'),
    statStreak: document.getElementById('stat-streak'),
    bestStreak: document.getElementById('best-streak'),
    bestLabel: document.getElementById('best-label'),
    streakCaption: document.getElementById('streak-caption'),

    dsaPerc: document.getElementById('dsa-perc'),
    aptitudePerc: document.getElementById('apt-perc'),
    overallProgressBar: document.getElementById('overall-progress-bar'),

    weeklyChart: document.getElementById('weekly-chart'),
    weeklyDsa: document.getElementById('weekly-dsa'),
    weeklyAptitude: document.getElementById('weekly-aptitude'),

    insightText: document.getElementById('insight-text'),
    saveIndicator: document.getElementById('save-indicator'),
    routineGrid: document.getElementById('routine-grid'),
    phaseCards: document.getElementById('phase-cards'),
    phaseCurrentTag: document.getElementById('phase-current-tag'),

    inputDsa: document.getElementById('input-dsa'),
    inputAptitude: document.getElementById('input-aptitude'),
    checkWorkout: document.getElementById('check-workout'),
    checkEnglish: document.getElementById('check-english'),
    checkSubjects: document.getElementById('check-subjects'),
    checkProject: document.getElementById('check-project'),

    dsaContainer: document.getElementById('dsa-input-container'),
    aptitudeContainer: document.getElementById('aptitude-input-container'),
    englishLabel: document.getElementById('english-label'),
    badDayKnob: document.getElementById('bad-day-knob'),
    badDayMessage: document.getElementById('bad-day-message')
};

const APP_STATE = {
    previousStreak: 0,
    adaptiveAction: 'stable',
    activeTab: 'dashboard'
};

// --- 3) STORAGE ---
const Storage = {
    getTodayKey(date = new Date()) {
        return `tasks_${date.toISOString().split('T')[0]}`;
    },
    get(key, fallback = null) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },
    getTodayData() {
        const existing = Storage.get(Storage.getTodayKey(), null);
        return existing ? { ...DEFAULT_TODAY, ...existing } : null;
    },
    saveTodayData(data) {
        Storage.set(Storage.getTodayKey(), data);
    },
    getTargets() {
        const targets = Storage.get('targets', DEFAULT_TARGETS);
        return Logic.sanitizeTargets(targets);
    },
    setTargets(targets) {
        Storage.set('targets', Logic.sanitizeTargets(targets));
    },
    getAdaptiveMeta() {
        return Storage.get('adaptive_meta', {
            lastEvaluated: null,
            lastAction: 'stable'
        });
    },
    setAdaptiveMeta(meta) {
        Storage.set('adaptive_meta', meta);
    }
};

// --- 4) LOGIC ---
const Logic = {
    sanitizeTargets(targets) {
        return {
            dsa: Math.min(TARGET_BOUNDS.maxDsa, Math.max(TARGET_BOUNDS.minDsa, parseInt(targets?.dsa, 10) || DEFAULT_TARGETS.dsa)),
            aptitude: Math.min(TARGET_BOUNDS.maxAptitude, Math.max(TARGET_BOUNDS.minAptitude, parseInt(targets?.aptitude, 10) || DEFAULT_TARGETS.aptitude))
        };
    },

    clampPercent(value, target) {
        return Math.round(Math.min((value / target) * 100, 100));
    },

    hasAnyProgress(data) {
        if (!data) return false;
        return (
            data.dsa > 0 ||
            data.aptitude > 0 ||
            data.workout ||
            data.english ||
            data.subjects ||
            data.project
        );
    },

    // Progress calculation: core daily target = DSA + Aptitude + English.
    calculateDailyTargetCompletion(data, targets) {
        if (!data) return 0;
        const dsa = Logic.clampPercent(data.dsa, targets.dsa);
        const aptitude = Logic.clampPercent(data.aptitude, targets.aptitude);
        const english = data.english ? 100 : 0;
        return Math.round((dsa + aptitude + english) / 3);
    },

    isSuccessfulDay(data, fallbackTargets) {
        if (!data) return false;
        const dayTargets = Logic.sanitizeTargets(data.targetsSnapshot || fallbackTargets);
        return data.dsa >= dayTargets.dsa && data.aptitude >= dayTargets.aptitude;
    },

    evaluateAdaptiveTargets() {
        const todayKey = Storage.getTodayKey();
        const meta = Storage.getAdaptiveMeta();
        // Evaluate at most once per day to avoid noisy target changes.
        if (meta.lastEvaluated === todayKey) return meta.lastAction || 'stable';

        const currentTargets = Storage.getTargets();
        const todayData = Storage.get(Storage.getTodayKey(), null);
        const includeToday = Logic.hasAnyProgress(todayData);
        let successfulDays = 0;

        for (let i = 0; i < 7; i += 1) {
            const day = new Date();
            // If today has progress, include it; otherwise evaluate the previous 7 completed dates.
            day.setDate(day.getDate() - (includeToday ? i : i + 1));
            const data = Storage.get(Storage.getTodayKey(day), null);
            if (Logic.isSuccessfulDay(data, currentTargets)) successfulDays += 1;
        }

        const failedDays = 7 - successfulDays;
        let nextTargets = { ...currentTargets };
        let action = 'stable';

        if (successfulDays >= 5) {
            nextTargets.dsa += 1;
            nextTargets.aptitude += 5;
            action = 'upgraded';
        } else if (failedDays >= 4) {
            nextTargets.dsa -= 1;
            nextTargets.aptitude -= 5;
            action = 'downgraded';
        }

        nextTargets = Logic.sanitizeTargets(nextTargets);
        Storage.setTargets(nextTargets);
        Storage.setAdaptiveMeta({
            lastEvaluated: todayKey,
            lastAction: action
        });

        return action;
    },

    // Streak logic: count consecutive days with any tracked progress.
    getStreakStats() {
        let current = 0;
        const cursor = new Date();

        while (true) {
            const key = Storage.getTodayKey(cursor);
            const day = Storage.get(key, null);
            if (!Logic.hasAnyProgress(day)) break;
            current += 1;
            cursor.setDate(cursor.getDate() - 1);
        }

        // Best streak logic (all-time) is persisted independently.
        let best = Storage.get('best_streak_all_time', 0);
        if (current > best) {
            best = current;
            Storage.set('best_streak_all_time', best);
        }

        return { current, best };
    },

    getWeeklyData() {
        const items = [];
        let totalDsa = 0;
        let totalAptitude = 0;

        for (let i = 6; i >= 0; i -= 1) {
            const day = new Date();
            day.setDate(day.getDate() - i);
            const data = Storage.get(Storage.getTodayKey(day), DEFAULT_TODAY);
            const score = Math.round((data.dsa * 5) + data.aptitude + (data.english ? 10 : 0));

            totalDsa += data.dsa;
            totalAptitude += data.aptitude;
            items.push({
                label: day.toLocaleDateString('en-US', { weekday: 'short' }),
                score
            });
        }

        return { items, totalDsa, totalAptitude };
    },

    getMonthTotals(monthIndex, year = new Date().getFullYear()) {
        const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
        const totals = { dsa: 0, aptitude: 0, englishDays: 0, workoutDays: 0, projectDays: 0 };

        for (let day = 1; day <= daysInMonth; day += 1) {
            const date = new Date(year, monthIndex, day);
            const dateKey = `tasks_${date.toISOString().split('T')[0]}`;
            const data = Storage.get(dateKey, null);
            if (!data) continue;
            totals.dsa += data.dsa || 0;
            totals.aptitude += data.aptitude || 0;
            if (data.english) totals.englishDays += 1;
            if (data.workout) totals.workoutDays += 1;
            if (data.project) totals.projectDays += 1;
        }

        return totals;
    },

    getRangeProgress(value, minTarget, maxTarget) {
        const ceiling = Math.max(maxTarget, minTarget);
        return Math.min(100, Math.round((value / ceiling) * 100));
    },

    getChecklistProgress() {
        const saved = Storage.get('cs_checklist', {});
        const total = DOM.csChecks.length;
        const completed = DOM.csChecks.reduce((sum, check) => {
            const key = check.getAttribute('data-key');
            return sum + (saved[key] ? 1 : 0);
        }, 0);
        const pending = Math.max(total - completed, 0);
        const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
        return { completed, pending, total, percent };
    },

    getActivePhaseSnapshot() {
        const now = new Date();
        const phase = PHASES.find(item => item.month === now.getMonth()) || null;
        if (!phase) return null;
        const totals = Logic.getMonthTotals(phase.month, now.getFullYear());
        const dsaProgress = Logic.getRangeProgress(totals.dsa, phase.targets.dsaMin, phase.targets.dsaMax);
        const aptitudeProgress = Logic.getRangeProgress(totals.aptitude, phase.targets.aptitudeMin, phase.targets.aptitudeMax);
        return {
            phase,
            totals,
            percent: Math.round((dsaProgress + aptitudeProgress) / 2)
        };
    },

    getStatusText(completion, hasProgress, isBadDay) {
        if (!hasProgress) return "Start your day";
        if (isBadDay) return "Minimum survival mode active.";
        if (completion === 100) return "Maximum Efficiency Achieved!";
        if (completion >= 70) return "Strong momentum detected.";
        if (completion >= 35) return "Good grind in progress.";
        return "Low effort day. Push one more task.";
    },

    getInsight(data, completion, streakCurrent, isBadDay, adaptiveAction) {
        const hour = new Date().getHours();
        if (isBadDay) return "Minimum mode activated: Just survive today.";
        if (adaptiveAction === 'upgraded') return "You're improving - targets increased 🚀";
        if (adaptiveAction === 'downgraded') return "Resetting targets to keep you consistent ⚖️";
        if (adaptiveAction === 'stable') return "Stay consistent - you're building momentum 🔥";
        if (!Logic.hasAnyProgress(data) && hour >= 11) return "Low effort day so far - start minimum tasks now.";
        if (completion === 100) return "Great consistency today. Full target complete.";
        if (completion >= 70) return "Great consistency today. One final push and you are done.";
        if (streakCurrent > 0 && completion < 35 && hour >= 20) return "Streak at risk tomorrow unless you finish one core task now.";
        if (!Logic.hasAnyProgress(data)) return "Start your day with one DSA problem to create momentum.";
        return "Steady work today. Consistency beats intensity.";
    }
};

// --- 5) UI ---
const UI = {
    updateHeader() {
        const now = new Date();
        const h = now.getHours();
        const name = "Rupam Bhardwaj";
        const greeting = h < 12 ? `Good Morning, ${name}` :
            h < 17 ? `Good Afternoon, ${name}` :
            h < 21 ? `Good Evening, ${name}` : `Still grinding, ${name}`;

        DOM.greeting.textContent = greeting;
        DOM.liveDate.textContent = now.toLocaleDateString('en-US', {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    showSaveIndicator() {
        DOM.saveIndicator.style.opacity = '1';
        DOM.saveIndicator.style.transform = 'translate(-50%, 0)';
        window.clearTimeout(UI._saveTimeout);
        UI._saveTimeout = setTimeout(() => {
            DOM.saveIndicator.style.opacity = '0';
            DOM.saveIndicator.style.transform = 'translate(-50%, -10px)';
        }, 1500);
    },

    animateCheckbox(container) {
        if (!container) return;
        container.classList.remove('checkbox-pop');
        void container.offsetWidth;
        container.classList.add('checkbox-pop');
    },

    renderTargets(targets) {
        DOM.targetDsaText.textContent = `${targets.dsa} Problems`;
        DOM.targetAptitudeText.textContent = `${targets.aptitude} Questions`;
        DOM.todayTargetSummary.textContent = `Today's Target: DSA ${targets.dsa} • Aptitude ${targets.aptitude}`;
    },

    renderDailyTargetPanel(targets) {
        DOM.panelTargetDsa.textContent = `${targets.dsa} Problems`;
        DOM.panelTargetAptitude.textContent = `${targets.aptitude} Questions`;
        DOM.panelTargetEnglish.textContent = 'Required';
        DOM.panelTargetWorkout.textContent = 'Required';
    },

    renderPrimaryStats(data, targets) {
        const hasProgress = Logic.hasAnyProgress(data);
        const dsaPercent = Logic.clampPercent(data.dsa, targets.dsa);
        const aptitudePercent = Logic.clampPercent(data.aptitude, targets.aptitude);

        DOM.statDsaBar.style.width = `${dsaPercent}%`;
        DOM.statAptitudeBar.style.width = `${aptitudePercent}%`;
        DOM.dsaPerc.textContent = `${dsaPercent}%`;
        DOM.aptitudePerc.textContent = `${aptitudePercent}%`;

        if (!hasProgress) {
            DOM.statDsa.textContent = "Start";
            DOM.statAptitude.textContent = "Start";
            return;
        }

        DOM.statDsa.textContent = String(data.dsa);
        DOM.statAptitude.textContent = String(data.aptitude);
    },

    renderCompletion(data, targets) {
        const isBadDay = localStorage.getItem('bad_day_mode') === 'true';
        const hasProgress = Logic.hasAnyProgress(data);
        const completion = Logic.calculateDailyTargetCompletion(data, targets);

        DOM.overallProgressBar.style.width = `${completion}%`;
        DOM.statusText.textContent = Logic.getStatusText(completion, hasProgress, isBadDay);

        if (!hasProgress) {
            DOM.completionPercentage.textContent = "--";
            DOM.completionBadge.textContent = "Start your day";
            DOM.targetFeedback.textContent = "You completed 0% of today's target";
            return completion;
        }

        DOM.completionPercentage.textContent = `${completion}%`;
        DOM.completionBadge.textContent = `${completion}% Completed`;
        DOM.targetFeedback.textContent = `You completed ${completion}% of today's target`;
        return completion;
    },

    renderStreak() {
        const { current, best } = Logic.getStreakStats();
        DOM.statStreak.innerHTML = `${current} <span class="text-lg opacity-60">Days</span>`;
        DOM.bestStreak.textContent = `${best} Days`;

        if (current > APP_STATE.previousStreak) {
            DOM.statStreak.classList.remove('streak-bump');
            void DOM.statStreak.offsetWidth;
            DOM.statStreak.classList.add('streak-bump');
        }
        APP_STATE.previousStreak = current;

        return { current, best };
    },

    renderTopStripContext(today, targets) {
        const tab = APP_STATE.activeTab;
        const completion = Logic.calculateDailyTargetCompletion(today, targets);
        const routine = Storage.get('daily_routine', DEFAULT_ROUTINE);
        const habitsDone = (today.workout ? 1 : 0) + (today.english ? 1 : 0);

        // Baseline labels (overview/tracker behavior).
        DOM.targetDsaText.textContent = `${targets.dsa} Problems`;
        DOM.targetAptitudeText.textContent = `${targets.aptitude} Questions`;
        DOM.statDsaLabel.textContent = 'DSA Solved';
        DOM.statAptitudeLabel.textContent = 'Aptitude Today';
        DOM.quickSummaryTitle.textContent = 'Overall Efficiency';
        DOM.bestLabel.textContent = 'All-Time Best';
        DOM.streakCaption.textContent = 'Current Streak';

        if (tab === 'routine') {
            DOM.targetDsaText.textContent = 'Daily Timeline';
            DOM.targetAptitudeText.textContent = 'Core Habits';
            DOM.statDsa.textContent = String(routine.length);
            DOM.statAptitude.textContent = String(habitsDone);
            DOM.statDsaLabel.textContent = 'Routine Blocks';
            DOM.statAptitudeLabel.textContent = 'Habits Checked';
            DOM.statDsaBar.style.width = `${Math.min(100, Math.round((routine.length / 14) * 100))}%`;
            DOM.statAptitudeBar.style.width = `${Math.round((habitsDone / 2) * 100)}%`;
            DOM.quickSummaryTitle.textContent = 'Routine Alignment';
            DOM.targetFeedback.textContent = `You completed ${completion}% of today's target`;
            return;
        }

        if (tab === 'checklist') {
            const checklist = Logic.getChecklistProgress();
            DOM.targetDsaText.textContent = 'CS Checklist';
            DOM.targetAptitudeText.textContent = 'Pending Skills';
            DOM.statDsa.textContent = String(checklist.completed);
            DOM.statAptitude.textContent = String(checklist.pending);
            DOM.statDsaLabel.textContent = 'Skills Completed';
            DOM.statAptitudeLabel.textContent = 'Skills Pending';
            DOM.statDsaBar.style.width = `${checklist.percent}%`;
            DOM.statAptitudeBar.style.width = `${100 - checklist.percent}%`;
            DOM.completionPercentage.textContent = `${checklist.percent}%`;
            DOM.overallProgressBar.style.width = `${checklist.percent}%`;
            DOM.quickSummaryTitle.textContent = 'Checklist Completion';
            DOM.targetFeedback.textContent = `${checklist.completed}/${checklist.total} checklist items completed`;
            DOM.bestLabel.textContent = 'Checklist Score';
            DOM.bestStreak.textContent = `${checklist.percent}%`;
            DOM.statStreak.innerHTML = `${checklist.completed} <span class="text-lg opacity-60">Done</span>`;
            DOM.streakCaption.textContent = 'Skill Shield';
            return;
        }

        if (tab === 'phase') {
            const phaseSnapshot = Logic.getActivePhaseSnapshot();
            if (phaseSnapshot) {
                DOM.targetDsaText.textContent = phaseSnapshot.phase.title;
                DOM.targetAptitudeText.textContent = 'Monthly Aptitude';
                DOM.statDsa.textContent = String(phaseSnapshot.totals.dsa);
                DOM.statAptitude.textContent = String(phaseSnapshot.totals.aptitude);
                DOM.statDsaLabel.textContent = 'DSA This Month';
                DOM.statAptitudeLabel.textContent = 'Aptitude This Month';
                DOM.quickSummaryTitle.textContent = 'Current Phase Execution';
                DOM.completionPercentage.textContent = `${phaseSnapshot.percent}%`;
                DOM.overallProgressBar.style.width = `${phaseSnapshot.percent}%`;
                DOM.targetFeedback.textContent = `${phaseSnapshot.phase.title} progress at ${phaseSnapshot.percent}%`;
                DOM.bestLabel.textContent = 'Phase Rule';
                DOM.bestStreak.textContent = phaseSnapshot.phase.rule;
                DOM.statStreak.innerHTML = `${phaseSnapshot.percent} <span class="text-lg opacity-60">%</span>`;
                DOM.streakCaption.textContent = 'Execution Score';
            }
            return;
        }

        if (tab === 'tracker') {
            DOM.quickSummaryTitle.textContent = "Today's Target Progress";
            DOM.streakCaption.textContent = 'Consistency Streak';
        }
    },

    renderWeeklyChart() {
        const { items, totalDsa, totalAptitude } = Logic.getWeeklyData();
        const maxScore = Math.max(...items.map(item => item.score), 1);
        const hasWeeklyProgress = items.some(item => item.score > 0);

        DOM.weeklyDsa.textContent = hasWeeklyProgress ? String(totalDsa) : "Start your day";
        DOM.weeklyAptitude.textContent = hasWeeklyProgress ? String(totalAptitude) : "Start your day";

        if (!hasWeeklyProgress) {
            DOM.weeklyChart.innerHTML = `
                <div class="w-full h-full flex items-center justify-center rounded-3xl bg-themeLightest/20 dark:bg-gray-800/30 border border-dashed border-themeLight/30">
                    <p class="text-xs font-black text-themeLight dark:text-gray-500 uppercase tracking-widest">Start your day</p>
                </div>
            `;
            return;
        }

        DOM.weeklyChart.innerHTML = items.map(item => {
            const height = Math.max((item.score / maxScore) * 100, item.score === 0 ? 3 : 12);
            return `
                <div class="flex flex-col items-center space-y-3 w-full group">
                    <div class="relative w-8 lg:w-10 bg-themeLightest dark:bg-gray-800 rounded-xl h-full flex flex-col justify-end overflow-hidden">
                        <div class="bg-gradient-to-t from-themePrimary to-themeLight w-full transition-all duration-700" style="height: ${height}%"></div>
                        <div class="absolute inset-0 bg-white opacity-0 group-hover:opacity-10 transition-opacity"></div>
                    </div>
                    <span class="text-[9px] font-black text-themeLight dark:text-gray-500 uppercase tracking-tighter">${item.label}</span>
                </div>
            `;
        }).join('');
    },

    renderInsight(data, completion, streakCurrent) {
        const isBadDay = localStorage.getItem('bad_day_mode') === 'true';
        const insight = Logic.getInsight(data, completion, streakCurrent, isBadDay, APP_STATE.adaptiveAction);
        DOM.insightText.textContent = `"${insight}"`;
    },

    renderPhaseProgress() {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const activePhase = PHASES.find(phase => phase.month === currentMonth);
        DOM.phaseCurrentTag.textContent = activePhase ? `${activePhase.title} Active` : 'Custom Month';

        DOM.phaseCards.innerHTML = PHASES.map(phase => {
            const totals = Logic.getMonthTotals(phase.month, currentYear);
            const dsaProgress = Logic.getRangeProgress(totals.dsa, phase.targets.dsaMin, phase.targets.dsaMax);
            const aptitudeProgress = Logic.getRangeProgress(totals.aptitude, phase.targets.aptitudeMin, phase.targets.aptitudeMax);
            const workoutProgress = Logic.getRangeProgress(totals.workoutDays, phase.targets.workoutDaysMin, phase.targets.workoutDaysMin);
            const isActive = phase.month === currentMonth;

            return `
                <div class="p-6 rounded-[2rem] border ${isActive ? 'border-themePrimary/40 bg-themeLightest/30 dark:bg-themePrimary/10' : 'border-themeLight/10 bg-themeLightest/10 dark:bg-gray-800/20'}">
                    <div class="flex items-center justify-between mb-4">
                        <h4 class="text-sm font-black text-themeDark dark:text-white uppercase tracking-wider">${phase.title}</h4>
                        <span class="text-[10px] font-black uppercase tracking-widest ${isActive ? 'text-themePrimary' : 'text-themeLight dark:text-gray-500'}">${isActive ? 'Current' : 'Planned'}</span>
                    </div>
                    <p class="text-xs font-bold text-themeLight dark:text-gray-400 mb-4">${phase.focus}</p>

                    <div class="space-y-3">
                        <div>
                            <div class="flex justify-between text-[10px] font-black uppercase tracking-wider mb-1">
                                <span>DSA (${phase.targets.dsaMin}-${phase.targets.dsaMax})</span><span>${totals.dsa}</span>
                            </div>
                            <div class="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden"><div class="h-full bg-themePrimary progress-fill" style="width:${dsaProgress}%"></div></div>
                        </div>
                        <div>
                            <div class="flex justify-between text-[10px] font-black uppercase tracking-wider mb-1">
                                <span>Aptitude (${phase.targets.aptitudeMin}-${phase.targets.aptitudeMax})</span><span>${totals.aptitude}</span>
                            </div>
                            <div class="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden"><div class="h-full bg-yellow-500 progress-fill" style="width:${aptitudeProgress}%"></div></div>
                        </div>
                        <div>
                            <div class="flex justify-between text-[10px] font-black uppercase tracking-wider mb-1">
                                <span>Workout Days (${phase.targets.workoutDaysMin}+)</span><span>${totals.workoutDays}</span>
                            </div>
                            <div class="h-2 rounded-full bg-gray-200 dark:bg-gray-700 overflow-hidden"><div class="h-full bg-green-500 progress-fill" style="width:${workoutProgress}%"></div></div>
                        </div>
                    </div>

                    <p class="mt-4 text-[11px] font-black text-themeDark dark:text-gray-300 uppercase tracking-wide">Rule: ${phase.rule}</p>
                </div>
            `;
        }).join('');
    },

    renderRoutine() {
        const routine = Storage.get('daily_routine', DEFAULT_ROUTINE);
        DOM.routineGrid.innerHTML = routine.map((item, idx) => `
            <div class="flex items-center space-x-6 p-5 rounded-3xl bg-themeLightest/20 dark:bg-gray-800/20 border border-themeLight/5 group transition-all hover:border-themePrimary/20">
                <span class="text-xs font-black text-themePrimary w-20">${item.t}</span>
                <input type="text" value="${item.task}" onchange="UI.saveRoutine(${idx}, this.value)"
                    class="routine-input bg-transparent border-b border-transparent focus:outline-none text-sm font-bold text-themeDark dark:text-white flex-1 transition-all">
            </div>
        `).join('');
    },

    saveRoutine(index, value) {
        const routine = Storage.get('daily_routine', DEFAULT_ROUTINE);
        routine[index].task = value;
        Storage.set('daily_routine', routine);
        UI.showSaveIndicator();
    },

    applyBadDayUI(isOn) {
        DOM.badDayKnob.style.transform = isOn ? 'translateX(20px)' : 'translateX(0px)';
        DOM.badDayMessage.classList.toggle('hidden', !isOn);
        DOM.dsaContainer.classList.toggle('bad-day-glow', isOn);
        DOM.aptitudeContainer.classList.toggle('bad-day-glow', isOn);
        DOM.englishLabel.classList.toggle('bad-day-glow', isOn);
    },

    renderAll() {
        const today = Storage.getTodayData() || { ...DEFAULT_TODAY };
        const targets = Storage.getTargets();
        UI.renderTargets(targets);
        UI.renderDailyTargetPanel(targets);
        UI.renderPrimaryStats(today, targets);
        const completion = UI.renderCompletion(today, targets);
        const streak = UI.renderStreak();
        UI.renderWeeklyChart();
        UI.renderPhaseProgress();
        UI.renderInsight(today, completion, streak.current);
        UI.renderTopStripContext(today, targets);
    }
};

// --- 6) INPUT / EVENTS ---
const Input = {
    readTodayFromUI() {
        return {
            dsa: Math.max(0, parseInt(DOM.inputDsa.value, 10) || 0),
            aptitude: Math.max(0, parseInt(DOM.inputAptitude.value, 10) || 0),
            workout: DOM.checkWorkout.checked,
            english: DOM.checkEnglish.checked,
            subjects: DOM.checkSubjects.checked,
            project: DOM.checkProject.checked
        };
    },

    hydrateToday(data) {
        DOM.inputDsa.value = data.dsa;
        DOM.inputAptitude.value = data.aptitude;
        DOM.checkWorkout.checked = data.workout;
        DOM.checkEnglish.checked = data.english;
        DOM.checkSubjects.checked = data.subjects;
        DOM.checkProject.checked = data.project;
    }
};

// --- 7) GLOBAL FUNCTIONS (required by existing inline handlers) ---
function switchTab(id) {
    DOM.tabs.forEach(tab => tab.classList.remove('active'));
    DOM.navItems.forEach(item => {
        item.classList.remove('bg-themePrimary', 'text-white', 'shadow-xl', 'shadow-themePrimary/20');
        item.classList.add('text-themeLight', 'dark:text-gray-400');
    });

    const tab = document.getElementById(`tab-${id}`);
    const nav = document.getElementById(`nav-${id}`);
    if (tab) tab.classList.add('active');
    if (nav) {
        nav.classList.remove('text-themeLight', 'dark:text-gray-400');
        nav.classList.add('bg-themePrimary', 'text-white', 'shadow-xl', 'shadow-themePrimary/20');
    }
    APP_STATE.activeTab = id;
    if (id === 'routine') UI.renderRoutine();
    UI.renderAll();
}

function saveData() {
    const data = Input.readTodayFromUI();
    data.targetsSnapshot = Storage.getTargets();
    Storage.saveTodayData(data);
    APP_STATE.adaptiveAction = Logic.evaluateAdaptiveTargets();
    UI.showSaveIndicator();
    UI.renderAll();
}

function loadData() {
    // Theme restore
    const shouldUseDark = localStorage.theme === 'dark' ||
        (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.classList.toggle('dark', shouldUseDark);

    // Today data restore
    const today = Storage.getTodayData();
    if (today) Input.hydrateToday(today);

    // CS checklist restore
    const savedChecks = Storage.get('cs_checklist', {});
    DOM.csChecks.forEach(check => {
        const key = check.getAttribute('data-key');
        check.checked = Boolean(savedChecks[key]);
        check.addEventListener('change', () => {
            const current = Storage.get('cs_checklist', {});
            current[key] = check.checked;
            Storage.set('cs_checklist', current);
            UI.animateCheckbox(check.closest('label'));
            UI.showSaveIndicator();
        });
    });

    // Daily task checkbox micro-interactions
    [DOM.checkWorkout, DOM.checkEnglish, DOM.checkSubjects, DOM.checkProject].forEach(check => {
        check.addEventListener('change', () => UI.animateCheckbox(check.closest('label')));
    });

    // Bad day mode restore
    const isBad = localStorage.getItem('bad_day_mode') === 'true';
    UI.applyBadDayUI(isBad);

    // Adaptive targets: evaluate once per day (smart coach behavior).
    APP_STATE.adaptiveAction = Logic.evaluateAdaptiveTargets();

    // One-time routine migration so updated timetable appears for existing users.
    const savedRoutineVersion = parseInt(localStorage.getItem('routine_version') || '0', 10);
    if (savedRoutineVersion < ROUTINE_VERSION) {
        Storage.set('daily_routine', DEFAULT_ROUTINE);
        localStorage.setItem('routine_version', String(ROUTINE_VERSION));
    }

    const activeTabElement = DOM.tabs.find(tab => tab.classList.contains('active'));
    APP_STATE.activeTab = activeTabElement ? activeTabElement.id.replace('tab-', '') : 'dashboard';

    UI.updateHeader();
    UI.renderAll();
}

function toggleBadDay() {
    const nextValue = !(localStorage.getItem('bad_day_mode') === 'true');
    localStorage.setItem('bad_day_mode', String(nextValue));
    UI.applyBadDayUI(nextValue);
    UI.renderAll();
    UI.showSaveIndicator();
}

function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function applyBadDayUI(isOn) {
    UI.applyBadDayUI(isOn);
    UI.renderAll();
}

function resetToday() {
    if (!confirm("Confirm: Reset all daily efforts?")) return;
    localStorage.removeItem(Storage.getTodayKey());
    Input.hydrateToday({ ...DEFAULT_TODAY });
    UI.renderAll();
    UI.showSaveIndicator();
}

// --- 8) BOOT ---
window.addEventListener('DOMContentLoaded', () => {
    loadData();
    setInterval(UI.updateHeader, 60000);
});
