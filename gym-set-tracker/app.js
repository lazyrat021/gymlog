(() => {
  'use strict';

  const APP_VERSION = 'v2.35';
  const STORAGE_KEY = 'ironlog_sets_v1';
  const SETTINGS_KEY = 'ironlog_settings_v1';
  const TEMPLATES_KEY = 'ironlog_templates_v1';
  const DAY_NAMES_KEY = 'ironlog_day_names_v1';
  const ACTIVE_PLAN_KEY = 'ironlog_active_plan_v1';
  const CHECKINS_KEY = 'ironlog_checkins_v1';
  const WEEKLY_CHECKINS_KEY = 'ironlog_weekly_checkins_v1';
  const CUSTOM_ALTS_KEY = 'ironlog_custom_alts_v1';
  const COACH_PLANS_KEY = 'ironlog_coach_plans_v1';
  const CLOUD_CONFIG_KEY = 'ironlog_cloud_v1';
  const CLOUD_BACKUP_FILE = 'ironlog-backup.json';
  const WEIGHIN_DISMISS_KEY = 'ironlog_weighin_dismiss_v1';

  const TEMPLATE_COLORS = [
    { id: 'amber',  label: 'Amber',  hex: '#f59e0b', bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.45)' },
    { id: 'blue',   label: 'Blue',   hex: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)', border: 'rgba(56, 189, 248, 0.45)' },
    { id: 'green',  label: 'Green',  hex: '#22c55e', bg: 'rgba(34, 197, 94, 0.15)',  border: 'rgba(34, 197, 94, 0.45)' },
    { id: 'rose',   label: 'Rose',   hex: '#fb7185', bg: 'rgba(251, 113, 133, 0.15)', border: 'rgba(251, 113, 133, 0.45)' },
    { id: 'purple', label: 'Purple', hex: '#a78bfa', bg: 'rgba(167, 139, 250, 0.15)', border: 'rgba(167, 139, 250, 0.45)' },
    { id: 'teal',   label: 'Teal',   hex: '#2dd4bf', bg: 'rgba(45, 212, 191, 0.15)', border: 'rgba(45, 212, 191, 0.45)' },
    { id: 'silver', label: 'Silver', hex: '#e4e4e7', bg: 'rgba(228, 228, 231, 0.14)', border: 'rgba(228, 228, 231, 0.4)' }
  ];

  const SET_TYPE_META = {
    top: { label: 'Top Set', short: 'Top', badgeClass: 'badge-top' },
    backoff: { label: 'Backoff', short: 'Backoff', badgeClass: 'badge-backoff' },
    normal: { label: 'Normal', short: 'Normal', badgeClass: 'badge-normal' }
  };

  const SET_TYPE_ORDER = ['normal', 'top', 'backoff'];

  const DEFAULT_REP_RANGES = {
    top: { repMin: 6, repMax: 8 },
    backoff: { repMin: 8, repMax: 12 },
    normal: { repMin: 8, repMax: 12 }
  };

  function getDefaultRepRange(type) {
    const d = DEFAULT_REP_RANGES[type] || DEFAULT_REP_RANGES.normal;
    return { repMin: d.repMin, repMax: d.repMax };
  }

  function isDefaultOrEmptyRepRange(block, type) {
    if (!block) return true;
    if (block.repMin === null && block.repMax === null) return true;
    const def = getDefaultRepRange(type);
    return block.repMin === def.repMin && block.repMax === def.repMax;
  }

  const SET_PLAN_PRESETS = [
    { id: '3n', label: '3N', title: '3 Normal sets', blocks: [{ type: 'normal', count: 3 }] },
    { id: '1t1b', label: '1T+1B', title: '1 Top + 1 Backoff', blocks: [{ type: 'top', count: 1 }, { type: 'backoff', count: 1 }] },
    { id: '2t1b', label: '2T+1B', title: '2 Top + 1 Backoff', blocks: [{ type: 'top', count: 2 }, { type: 'backoff', count: 1 }] },
    { id: '1t2b', label: '1T+2B', title: '1 Top + 2 Backoff', blocks: [{ type: 'top', count: 1 }, { type: 'backoff', count: 2 }] }
  ];

  // Built-in Movement & Target Muscle Alternatives Library
  const EXERCISE_ALTERNATIVE_GROUPS = [
    {
      id: 'upper_chest',
      label: 'Upper Chest',
      pattern: /incline.*(press|chest|bench|push|db|dumb|machine|smith)|upper\s*chest/i,
      moves: [
        'Incline Dumbbell Press',
        'Incline Machine Press',
        'Incline Chest Press',
        'Smith Incline Press',
        'Incline Barbell Press',
        'Low-to-High Cable Fly'
      ]
    },
    {
      id: 'mid_chest',
      label: 'Mid Chest',
      pattern: /^(?!.*incline)(?!.*fly)(?!.*pec).*(chest\s*press|bench\s*press|flat\s*press|dumbbell\s*(press|push)|machine\s*press|chest\s*dip|\bdips\b)/i,
      moves: [
        'Flat Dumbbell Press',
        'Chest Press',
        'Machine Chest Press',
        'Barbell Bench Press',
        'Smith Flat Press',
        'Chest Dips'
      ]
    },
    {
      id: 'chest_fly',
      label: 'Chest Fly',
      pattern: /pec\s*dec|pec\s*deck|chest\s*fly|cable\s*fly|db\s*fly|dumbbell\s*fly|crossover/i,
      moves: [
        'Cable Fly',
        'Pec Dec',
        'Seated Cable Fly',
        'Incline Dumbbell Fly',
        'Single-Arm Cable Fly'
      ]
    },
    {
      id: 'lats_vertical',
      label: 'Lats · Vertical Pull',
      pattern: /lat\s*pull|pulldown|pull[\s-]*up|chin[\s-]*up/i,
      moves: [
        'Lat Pulldown',
        'Neutral Grip Pulldown',
        'Wide Grip Pulldown',
        'Assisted Pull-Up',
        'Pull-Up',
        'Single-Arm Lat Pulldown'
      ]
    },
    {
      id: 'back_row',
      label: 'Back · Row',
      pattern: /\brow\b|rows\b|t[\s-]*bar/i,
      moves: [
        'Neutral Grip Row',
        'Chest-Supported Row',
        'Wide Grip Row',
        'Seated Cable Row',
        'T-Bar Row',
        'Single-Arm Dumbbell Row',
        'Machine Low Row'
      ]
    },
    {
      id: 'lats_pullover',
      label: 'Lats · Pullover',
      pattern: /pullover|straight[\s-]*arm/i,
      moves: [
        'Straight-Arm Pulldown',
        'Cable Pullover',
        'Machine Pullover',
        'Dumbbell Pullover'
      ]
    },
    {
      id: 'shoulder_press',
      label: 'Shoulders · Press',
      pattern: /shoulder\s*press|overhead\s*press|\bohp\b|arnold\s*press|military\s*press/i,
      moves: [
        'Seated Shoulder Press',
        'Machine Shoulder Press',
        'Dumbbell Shoulder Press',
        'Smith Overhead Press',
        'Arnold Press'
      ]
    },
    {
      id: 'side_delts',
      label: 'Side Delts',
      pattern: /lateral\s*raise|side\s*raise|shoulder\s*fly|side\s*delt|lat\s*raise/i,
      moves: [
        'Dumbbell Lateral Raise',
        'Cable Lateral Raise',
        'Machine Lateral Raise',
        'Shoulder Fly'
      ]
    },
    {
      id: 'rear_delts',
      label: 'Rear Delts',
      pattern: /face\s*pull|reverse.*(fly|pec)|rear\s*delt/i,
      moves: [
        'Face Pull',
        'Reverse Pec Dec',
        'Rear Delt Fly',
        'Cable Rear Delt Fly'
      ]
    },
    {
      id: 'biceps',
      label: 'Biceps',
      pattern: /curl|bicep/i,
      moves: [
        'Hammer Biceps Curl',
        'Dumbbell Biceps Curl',
        'Cable Biceps Curl',
        'Preacher Curl',
        'Incline Dumbbell Curl',
        'EZ-Bar Curl'
      ]
    },
    {
      id: 'triceps',
      label: 'Triceps',
      pattern: /tricep|pushdown|skull|overhead.*ext|dip\s*machine/i,
      moves: [
        'Triceps Pushdown',
        'Rope Triceps Pushdown',
        'Overhead Cable Extension',
        'Dumbbell Overhead Extension',
        'Skull Crusher',
        'Triceps Dip Machine'
      ]
    },
    {
      id: 'quads_compound',
      label: 'Quads · Press / Squat',
      pattern: /squat|leg\s*press|lunge|split\s*squat/i,
      moves: [
        'Leg Press',
        'Hack Squat',
        'Smith Squat',
        'Barbell Squat',
        'Bulgarian Split Squat',
        'Pendulum Squat'
      ]
    },
    {
      id: 'quads_iso',
      label: 'Quads',
      pattern: /leg\s*ext/i,
      moves: [
        'Leg Extension',
        'Single-Leg Extension',
        'Sissy Squat'
      ]
    },
    {
      id: 'hamstrings',
      label: 'Hamstrings',
      pattern: /leg\s*curl|hamstring|\brdl\b|romanian/i,
      moves: [
        'Lying Leg Curl',
        'Seated Leg Curl',
        'Romanian Deadlift (RDL)',
        'Dumbbell RDL',
        '45° Back Extension'
      ]
    },
    {
      id: 'adductor_glute',
      label: 'Adductors / Glutes',
      pattern: /adductor|abductor|hip\s*thrust|glute/i,
      moves: [
        'Adductor',
        'Hip Thrust',
        'Glute Kickback',
        'Abductor'
      ]
    },
    {
      id: 'calves',
      label: 'Calves',
      pattern: /calf|calves/i,
      moves: [
        'Standing Calf Raise',
        'Seated Calf Raise',
        'Leg Press Calf Raise'
      ]
    }
  ];

  // --- State ---
  let sets = loadSets();
  let settings = loadSettings();
  let templates = loadTemplates();
  let dayNames = loadDayNames();
  let checkins = loadCheckins();
  let weeklyCheckins = loadWeeklyCheckins();
  let customAlts = loadCustomAlts();
  let coachPlans = loadCoachPlans();
  let swapModalContext = null;
  let cloudConfig = loadCloudConfig();
  let cloudSyncTimer = null;
  let cloudRetryTimer = null;
  let cloudRetryAttempt = 0;
  let cloudSyncQueued = false;
  const CLOUD_RETRY_DELAYS = [5000, 15000, 30000, 60000];
  let isCloudSyncing = false;
  let lastCloudCheckAt = 0;
  let suppressAutoSync = false;
  let weighinPromptShownForDate = null;
  let activePlan = loadActivePlan();
  let pendingTemplateDateKey = null;
  let pendingTemplateExercises = [];
  let editingTemplateId = null;
  let selectedTemplateColor = 'amber';
  let activeTab = 'log';
  let reviewScope = 'day'; // 'day' | 'week'
  let reviewDateKey = getTodayKey();
  let reviewWeekStartKey = getMondayOfDateKey(getTodayKey());
  let progressMode = 'lifts'; // 'lifts' | 'bodyweight' | 'calendar'
  let bwChartRange = '30'; // '14' | '30' | 'all'
  let calendarYear = new Date().getFullYear();
  let calendarMonth = new Date().getMonth();
  let selectedCalendarDate = getTodayKey();
  let selectedSetType = 'normal';
  let selectedRestTime = '';
  let editSetType = 'normal';
  let editRestTime = '';
  let historyFilterType = 'all';
  let historySearchQuery = '';
  let historyExpandedDates = new Set();
  let historyCollapsedRecent = new Set();
  let isActivePlanCollapsed = false;
  let isLogExtrasExpanded = false;
  let userClearedWorkout = false;
  let isAutoSelectingPlan = false;
  let toastTimer = null;
  let toastActionHandler = null;
  let swRegistration = null;
  let isReloadingForUpdate = false;
  let lastUpdateCheckAt = 0;

  // --- DOM Elements ---
  const headerTitle = document.getElementById('header-title');
  const headerSubtitle = document.getElementById('header-subtitle');
  const appVersionBadge = document.getElementById('app-version-badge');
  const settingsVersionText = document.getElementById('settings-version-text');
  const settingsVersionInline = document.getElementById('settings-version-inline');
  const checkUpdateBtn = document.getElementById('check-update-btn');
  const cloudHeaderBtn = document.getElementById('cloud-header-btn');
  const cloudHeaderDot = document.getElementById('cloud-header-dot');
  const cloudHeaderText = document.getElementById('cloud-header-text');
  const settingsCloudStatus = document.getElementById('settings-cloud-status');
  const openCloudModalBtn = document.getElementById('open-cloud-modal-btn');
  const cloudModal = document.getElementById('cloud-modal');
  const cloudCloseBtn = document.getElementById('cloud-close-btn');
  const cloudForm = document.getElementById('cloud-form');
  const cloudRepoInput = document.getElementById('cloud-repo-input');
  const cloudTokenInput = document.getElementById('cloud-token-input');
  const cloudAutoCheckbox = document.getElementById('cloud-auto-checkbox');
  const cloudStatusNote = document.getElementById('cloud-status-note');
  const cloudSaveBackupBtn = document.getElementById('cloud-save-backup-btn');
  const cloudCopyLinkBtn = document.getElementById('cloud-copy-link-btn');
  const cloudRestoreBtn = document.getElementById('cloud-restore-btn');
  const cloudDisconnectBtn = document.getElementById('cloud-disconnect-btn');
  const unitToggleBtn = document.getElementById('unit-toggle-btn');
  const unitLabel = document.getElementById('unit-label');
  const modalUnitBtn = document.getElementById('modal-unit-btn');

  const setForm = document.getElementById('set-form');
  const quickWeighinCard = document.getElementById('quick-weighin-card');
  const quickBwRef = document.getElementById('quick-bw-ref');
  const quickBwInput = document.getElementById('quick-bw-input');
  const quickBwDismissBtn = document.getElementById('quick-bw-dismiss-btn');
  const workoutInput = document.getElementById('workout-input');
  const swapWorkoutBtn = document.getElementById('swap-workout-btn');
  const clearWorkoutBtn = document.getElementById('clear-workout-btn');
  const swapExerciseModal = document.getElementById('swap-exercise-modal');
  const swapCloseBtn = document.getElementById('swap-close-btn');
  const swapMuscleBadge = document.getElementById('swap-muscle-badge');
  const swapModalSubtitle = document.getElementById('swap-modal-subtitle');
  const swapRestoreBar = document.getElementById('swap-restore-bar');
  const swapAlternativesList = document.getElementById('swap-alternatives-list');
  const swapAddForm = document.getElementById('swap-add-form');
  const swapCustomInput = document.getElementById('swap-custom-input');
  const workoutSuggestions = document.getElementById('workout-suggestions');
  const lastSessionHint = document.getElementById('last-session-hint');
  const backoffCalcBox = document.getElementById('backoff-calc-box');
  const backoffRefLabel = document.getElementById('backoff-ref-label');
  const backoffCalcPills = document.getElementById('backoff-calc-pills');
  const weightInput = document.getElementById('weight-input');
  const weightSignBtn = document.getElementById('weight-sign-btn');
  const repsInput = document.getElementById('reps-input');
  const partialRepsBar = document.getElementById('partial-reps-bar');
  const partialRepsInput = document.getElementById('partial-reps-input');
  const restTimePills = document.getElementById('rest-time-pills');
  const remarkInput = document.getElementById('remark-input');
  const remarkQuickChips = document.getElementById('remark-quick-chips');
  const logExtrasToggle = document.getElementById('log-extras-toggle');
  const logExtrasSummary = document.getElementById('log-extras-summary');
  const logExtrasChevron = document.getElementById('log-extras-chevron');
  const logExtrasPanel = document.getElementById('log-extras-panel');
  const todaySummaryMeta = document.getElementById('today-summary-meta');
  const todayDayNamePill = document.getElementById('today-day-name-pill');
  const todayDayPicker = document.getElementById('today-day-picker');
  const todayDayClearBtn = document.getElementById('today-day-clear-btn');
  const todayDayCloseBtn = document.getElementById('today-day-close-btn');
  const todayDayTemplateChips = document.getElementById('today-day-template-chips');
  const todayDayFollowBtn = document.getElementById('today-day-follow-btn');
  const todayDayCustomForm = document.getElementById('today-day-custom-form');
  const todayDayCustomInput = document.getElementById('today-day-custom-input');
  const todayStatsStrip = document.getElementById('today-stats-strip');
  const todayList = document.getElementById('today-list');
  const finishWorkoutBar = document.getElementById('finish-workout-bar');
  const finishWorkoutBtn = document.getElementById('finish-workout-btn');
  const finishWorkoutMeta = document.getElementById('finish-workout-meta');
  const finishWorkoutModal = document.getElementById('finish-workout-modal');
  const finishCloseBtn = document.getElementById('finish-close-btn');
  const finishCancelBtn = document.getElementById('finish-cancel-btn');
  const finishModalSubtitle = document.getElementById('finish-modal-subtitle');
  const finishWorkoutForm = document.getElementById('finish-workout-form');
  const finishEndDateInput = document.getElementById('finish-end-date');
  const finishEndTimeInput = document.getElementById('finish-end-time');
  const finishDurationPreview = document.getElementById('finish-duration-preview');
  const saveTodayTemplateBtn = document.getElementById('save-today-template-btn');

  const activePlanCard = document.getElementById('active-plan-card');
  const activePlanName = document.getElementById('active-plan-name');
  const activePlanProgress = document.getElementById('active-plan-progress');
  const togglePlanCollapseBtn = document.getElementById('toggle-plan-collapse-btn');
  const activePlanCoachBanner = document.getElementById('active-plan-coach-banner');
  const activePlanCompact = document.getElementById('active-plan-compact');
  const activePlanList = document.getElementById('active-plan-list');
  const exitPlanBtn = document.getElementById('exit-plan-btn');
  const planNextBar = document.getElementById('plan-next-bar');
  const planNextBtn = document.getElementById('plan-next-btn');

  const templatesList = document.getElementById('templates-list');
  const templatesSummaryMeta = document.getElementById('templates-summary-meta');
  const importTemplateBtn = document.getElementById('import-template-btn');
  const newTemplateBtn = document.getElementById('new-template-btn');

  const reviewScopeControl = document.getElementById('review-scope-control');
  const reviewDateNav = document.getElementById('review-date-nav');
  const reviewPrevDayBtn = document.getElementById('review-prev-day-btn');
  const reviewNextDayBtn = document.getElementById('review-next-day-btn');
  const reviewDateLabel = document.getElementById('review-date-label');
  const reviewDateSub = document.getElementById('review-date-sub');
  const reviewWeekNav = document.getElementById('review-week-nav');
  const reviewPrevWeekBtn = document.getElementById('review-prev-week-btn');
  const reviewNextWeekBtn = document.getElementById('review-next-week-btn');
  const reviewWeekLabel = document.getElementById('review-week-label');
  const reviewWeekSub = document.getElementById('review-week-sub');
  const reviewGoalPills = document.getElementById('review-goal-pills');
  const reviewCheckinCard = document.getElementById('review-checkin-card');
  const checkinDayTypeControl = document.getElementById('checkin-day-type-control');
  const checkinTrainingFields = document.getElementById('checkin-training-fields');
  const reviewBwDisplay = document.getElementById('review-bw-display');
  const reviewBwEditBtn = document.getElementById('review-bw-edit-btn');
  const reviewWeeklyCard = document.getElementById('review-weekly-card');
  const weeklyMfpCsvInput = document.getElementById('weekly-mfp-csv-input');
  const weeklyStatsGrid = document.getElementById('weekly-stats-grid');
  const weeklyDaysList = document.getElementById('weekly-days-list');
  const weeklySundayNoteInput = document.getElementById('weekly-sunday-note');
  const settingsMfpCsvInput = document.getElementById('settings-mfp-csv-input');
  const checkinJointsPills = document.getElementById('checkin-joints-pills');
  const checkinNoteInput = document.getElementById('checkin-note');
  const promptLangBtn = document.getElementById('prompt-lang-btn');
  const geminiSummaryMeta = document.getElementById('gemini-summary-meta');
  const geminiPromptPreview = document.getElementById('gemini-prompt-preview');
  const copyGeminiBtn = document.getElementById('copy-gemini-btn');
  const copyOpenGeminiBtn = document.getElementById('copy-open-gemini-btn');
  const openCoachImportBtn = document.getElementById('open-coach-import-btn');
  const coachAdviceModal = document.getElementById('coach-advice-modal');
  const coachCloseBtn = document.getElementById('coach-close-btn');
  const coachAdviceForm = document.getElementById('coach-advice-form');
  const copyCoachFormatPromptBtn = document.getElementById('copy-coach-format-prompt-btn');
  const coachClearAllBtn = document.getElementById('coach-clear-all-btn');
  const coachAdviceTextarea = document.getElementById('coach-advice-textarea');
  const coachAdvicePreview = document.getElementById('coach-advice-preview');
  const coachAdviceError = document.getElementById('coach-advice-error');

  const saveTemplateModal = document.getElementById('save-template-modal');
  const saveTemplateTitle = document.getElementById('save-template-title');
  const saveTemplateForm = document.getElementById('save-template-form');
  const saveTemplateCloseBtn = document.getElementById('save-template-close-btn');
  const templateNameInput = document.getElementById('template-name-input');
  const templateColorPicker = document.getElementById('template-color-picker');
  const templateExCountLabel = document.getElementById('template-ex-count-label');
  const templateAddExerciseInput = document.getElementById('template-add-exercise-input');
  const templateAddExerciseBtn = document.getElementById('template-add-exercise-btn');
  const templateExSuggestions = document.getElementById('template-ex-suggestions');
  const templateEditorList = document.getElementById('template-editor-list');
  const saveToTemplatesRow = document.getElementById('save-to-templates-row');
  const saveToTemplatesCheckbox = document.getElementById('save-to-templates-checkbox');
  const saveTemplateSubmitBtn = document.getElementById('save-template-submit-btn');

  const importTemplateModal = document.getElementById('import-template-modal');
  const importTemplateCloseBtn = document.getElementById('import-template-close-btn');
  const importTemplateForm = document.getElementById('import-template-form');
  const copyTplGeminiPromptBtn = document.getElementById('copy-tpl-gemini-prompt-btn');
  const importTemplateFileInput = document.getElementById('import-template-file-input');
  const importTemplateTextarea = document.getElementById('import-template-textarea');
  const importTemplatePreview = document.getElementById('import-template-preview');
  const importTemplateError = document.getElementById('import-template-error');
  const importTemplateOverwriteCheckbox = document.getElementById('import-template-overwrite-checkbox');
  const importTemplateSubmitBtn = document.getElementById('import-template-submit-btn');

  const historySearch = document.getElementById('history-search');
  const historyTypeFilters = document.getElementById('history-type-filters');
  const historyList = document.getElementById('history-list');

  const progressModeControl = document.getElementById('progress-mode-control');
  const progressLiftsPanel = document.getElementById('progress-lifts-panel');
  const progressBwPanel = document.getElementById('progress-bw-panel');
  const progressCalendarPanel = document.getElementById('progress-calendar-panel');
  const progressWorkoutSelect = document.getElementById('progress-workout-select');
  const progressMergeBtn = document.getElementById('progress-merge-btn');
  const progressContent = document.getElementById('progress-content');
  const progressStats = document.getElementById('progress-stats');
  const progressChart = document.getElementById('progress-chart');
  const progressEntries = document.getElementById('progress-entries');
  const progressCountMeta = document.getElementById('progress-count-meta');
  const calPrevMonthBtn = document.getElementById('cal-prev-month-btn');
  const calNextMonthBtn = document.getElementById('cal-next-month-btn');
  const calMonthTitle = document.getElementById('cal-month-title');
  const calMonthMeta = document.getElementById('cal-month-meta');
  const calGrid = document.getElementById('cal-grid');
  const calLegend = document.getElementById('cal-legend');
  const calDayDetail = document.getElementById('cal-day-detail');
  const bwLogForm = document.getElementById('bw-log-form');
  const bwLogDate = document.getElementById('bw-log-date');
  const bwLogInput = document.getElementById('bw-log-input');
  const bwTargetBtn = document.getElementById('bw-target-btn');
  const bwReminderStatus = document.getElementById('bw-reminder-status');
  const reminderWeekdayTime = document.getElementById('reminder-weekday-time');
  const reminderWeekendTime = document.getElementById('reminder-weekend-time');
  const exportReminderIcsBtn = document.getElementById('export-reminder-ics-btn');
  const bwRangePills = document.getElementById('bw-range-pills');
  const bwTargetLegend = document.getElementById('bw-target-legend');
  const bwTrendMeta = document.getElementById('bw-trend-meta');
  const bwStatsGrid = document.getElementById('bw-stats-grid');
  const bwTrendChart = document.getElementById('bw-trend-chart');
  const bwHistoryMeta = document.getElementById('bw-history-meta');
  const bwHistoryList = document.getElementById('bw-history-list');

  const editModal = document.getElementById('edit-modal');
  const editForm = document.getElementById('edit-form');
  const editIdInput = document.getElementById('edit-id');
  const editWorkoutInput = document.getElementById('edit-workout');
  const editWeightInput = document.getElementById('edit-weight');
  const editWeightSignBtn = document.getElementById('edit-weight-sign-btn');
  const editRepsInput = document.getElementById('edit-reps');
  const editPartialRepsInput = document.getElementById('edit-partial-reps');
  const editRemarkInput = document.getElementById('edit-remark');
  const editUnitLabel = document.getElementById('edit-unit-label');
  const editCloseBtn = document.getElementById('edit-close-btn');
  const editDeleteBtn = document.getElementById('edit-delete-btn');
  const editTypeControl = document.getElementById('edit-type-control');
  const editRestTimePills = document.getElementById('edit-rest-time-pills');
  const editRemarkQuickChips = document.getElementById('edit-remark-quick-chips');

  const mergeExerciseModal = document.getElementById('merge-exercise-modal');
  const mergeCloseBtn = document.getElementById('merge-close-btn');
  const mergeExerciseForm = document.getElementById('merge-exercise-form');
  const mergeFromSelect = document.getElementById('merge-from-select');
  const mergeToInput = document.getElementById('merge-to-input');
  const mergeTargetChips = document.getElementById('merge-target-chips');
  const mergePreviewNote = document.getElementById('merge-preview-note');
  const openMergeExerciseBtn = document.getElementById('open-merge-exercise-btn');

  const backupModal = document.getElementById('backup-modal');
  const backupOpenBtn = document.getElementById('backup-open-btn');
  const backupCloseBtn = document.getElementById('backup-close-btn');
  const exportBtn = document.getElementById('export-btn');
  const importInput = document.getElementById('import-input');
  const clearAllBtn = document.getElementById('clear-all-btn');

  const toastEl = document.getElementById('toast');
  const weighinPromptModal = document.getElementById('weighin-prompt-modal');
  const weighinPromptCloseBtn = document.getElementById('weighin-prompt-close-btn');
  const weighinPromptForm = document.getElementById('weighin-prompt-form');
  const weighinPromptInput = document.getElementById('weighin-prompt-input');
  const weighinPromptRef = document.getElementById('weighin-prompt-ref');
  const weighinPromptLaterBtn = document.getElementById('weighin-prompt-later-btn');
  const weighinPromptSkipBtn = document.getElementById('weighin-prompt-skip-btn');
  const updateOverlay = document.getElementById('update-overlay');
  const updateOverlayTitle = document.getElementById('update-overlay-title');
  const updateOverlayStatus = document.getElementById('update-overlay-status');

  // --- Storage ---
  function loadSets() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveSets() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sets));
    scheduleCloudSync();
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const tw = parsed.targetWeight;
      const validTime = (t, fallback) =>
        typeof t === 'string' && /^\d{2}:\d{2}$/.test(t) ? t : fallback;
      return {
        unit: parsed.unit === 'lb' ? 'lb' : 'kg',
        goal: typeof parsed.goal === 'string' && parsed.goal ? parsed.goal : 'Hypertrophy',
        promptLang: parsed.promptLang === 'en' ? 'en' : 'zh',
        singleDayNutrition: ['screenshot', 'manual', 'none'].includes(parsed.singleDayNutrition)
          ? parsed.singleDayNutrition
          : 'screenshot',
        targetWeight: tw !== null && tw !== undefined && tw !== '' && Number.isFinite(Number(tw)) && Number(tw) > 0
          ? Number(tw)
          : null,
        reminderWeekday: validTime(parsed.reminderWeekday, '08:05'),
        reminderWeekend: validTime(parsed.reminderWeekend, '11:00')
      };
    } catch {
      return {
        unit: 'kg',
        goal: 'Hypertrophy',
        promptLang: 'zh',
        singleDayNutrition: 'screenshot',
        targetWeight: null,
        reminderWeekday: '08:05',
        reminderWeekend: '11:00'
      };
    }
  }

  function saveSettings() {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    scheduleCloudSync();
  }

  function parseOptionalRepVal(val) {
    if (val === null || val === undefined || val === '') return null;
    const n = parseInt(val, 10);
    return Number.isFinite(n) && n >= 1 && n <= 999 ? n : null;
  }

  function normalizeSetBlock(raw, fallbackRepMin = null, fallbackRepMax = null) {
    if (!raw || typeof raw !== 'object') return null;
    const rawType =
      typeof raw.type === 'string'
        ? raw.type
        : typeof raw.setType === 'string'
          ? raw.setType
          : 'normal';
    const typeLower = rawType.trim().toLowerCase();
    const type = ['top', 'backoff', 'normal'].includes(typeLower) ? typeLower : 'normal';
    const parsedCount = parseInt(raw.count, 10);
    const count = Number.isFinite(parsedCount) ? Math.min(20, Math.max(1, parsedCount)) : 1;

    let repMin = raw.repMin !== undefined ? parseOptionalRepVal(raw.repMin) : fallbackRepMin;
    let repMax = raw.repMax !== undefined ? parseOptionalRepVal(raw.repMax) : fallbackRepMax;
    if (repMin !== null && repMax !== null && repMin > repMax) {
      const tmp = repMin;
      repMin = repMax;
      repMax = tmp;
    }
    return { type, count, repMin, repMax };
  }

  function normalizeAltsArray(arr, excludeName = '') {
    if (!Array.isArray(arr)) return [];
    const out = [];
    const seen = new Set();
    if (excludeName) seen.add(excludeName.toLowerCase());
    for (const item of arr) {
      if (typeof item !== 'string') continue;
      const clean = normalizeWorkoutName(item);
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push(clean);
      }
    }
    return out;
  }

  function cloneExerciseEntry(ex) {
    const cloned = {
      name: ex.name,
      setType: ex.setType || 'normal',
      repMin: ex.repMin !== undefined ? ex.repMin : null,
      repMax: ex.repMax !== undefined ? ex.repMax : null,
      sets: Array.isArray(ex.sets) ? ex.sets.map((b) => ({ ...b })) : [],
      alternatives: normalizeAltsArray(ex.alternatives, ex.name)
    };
    if (typeof ex.swappedFrom === 'string' && ex.swappedFrom.trim()) {
      cloned.swappedFrom = ex.swappedFrom;
    }
    return cloned;
  }

  function syncExercisePrimaryFields(ex) {
    if (!ex || typeof ex !== 'object') return;
    if (Array.isArray(ex.sets) && ex.sets.length > 0) {
      ex.setType = ex.sets[0].type || 'normal';
      ex.repMin = ex.sets[0].repMin !== undefined ? ex.sets[0].repMin : null;
      ex.repMax = ex.sets[0].repMax !== undefined ? ex.sets[0].repMax : null;
    }
  }

  function getEditorBlocksForExercise(ex) {
    if (ex && Array.isArray(ex.sets) && ex.sets.length > 0) {
      return ex.sets.map((b) => ({ ...b }));
    }
    const type = ex && ['top', 'backoff', 'normal'].includes(ex.setType) ? ex.setType : 'normal';
    const hasCustom =
      ex &&
      ((ex.repMin !== undefined && ex.repMin !== null) ||
        (ex.repMax !== undefined && ex.repMax !== null));
    const def = getDefaultRepRange(type);
    return [
      {
        type,
        count: 1,
        repMin: hasCustom ? (ex.repMin !== undefined ? ex.repMin : null) : def.repMin,
        repMax: hasCustom ? (ex.repMax !== undefined ? ex.repMax : null) : def.repMax
      }
    ];
  }

  function getExercisePlannedTotalSets(entry) {
    if (!entry || !Array.isArray(entry.sets) || entry.sets.length === 0) return 0;
    return entry.sets.reduce((sum, b) => sum + (b.count || 0), 0);
  }

  function getTemplateTotalPlannedSets(tpl) {
    if (!tpl || !Array.isArray(tpl.exercises)) return 0;
    return tpl.exercises.reduce((sum, ex) => sum + getExercisePlannedTotalSets(ex), 0);
  }

  function getMatchingPresetId(blocks) {
    if (!Array.isArray(blocks) || blocks.length === 0) return '';
    for (const preset of SET_PLAN_PRESETS) {
      if (preset.blocks.length !== blocks.length) continue;
      const allMatch = preset.blocks.every(
        (pb, i) => blocks[i].type === pb.type && blocks[i].count === pb.count
      );
      if (allMatch) return preset.id;
    }
    return '';
  }

  function getExercisePlanProgress(entry, dateKey = getTodayKey()) {
    if (!entry || !entry.name) return null;
    const key = entry.name.toLowerCase();
    const dayExSets = sets
      .filter((s) => s.date === dateKey && s.workout.toLowerCase() === key)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    const blocks = Array.isArray(entry.sets) ? entry.sets : [];
    const totalPlanned = getExercisePlannedTotalSets(entry);
    const loggedCount = dayExSets.length;

    if (blocks.length === 0 || totalPlanned === 0) {
      return {
        hasExplicitPlan: false,
        totalPlanned: 0,
        loggedCount,
        isComplete: loggedCount > 0,
        nextSlot: null,
        blockStatuses: []
      };
    }

    const avail = { normal: 0, top: 0, backoff: 0 };
    for (const s of dayExSets) {
      const t = ['top', 'backoff', 'normal'].includes(s.setType) ? s.setType : 'normal';
      avail[t]++;
    }

    let nextSlot = null;
    const blockStatuses = [];

    for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
      const b = blocks[bIdx];
      const matched = Math.min(b.count, avail[b.type] || 0);
      avail[b.type] = Math.max(0, (avail[b.type] || 0) - matched);
      blockStatuses.push({ block: b, done: matched, total: b.count });

      if (!nextSlot && matched < b.count) {
        nextSlot = {
          blockIndex: bIdx,
          block: b,
          setType: b.type,
          inBlockNum: matched + 1,
          inBlockTotal: b.count,
          overallNum: Math.min(totalPlanned, loggedCount + 1),
          overallTotal: totalPlanned
        };
      }
    }

    const isComplete = loggedCount >= totalPlanned;
    if (isComplete) {
      nextSlot = null;
    }

    return {
      hasExplicitPlan: true,
      totalPlanned,
      loggedCount,
      isComplete,
      nextSlot,
      blockStatuses
    };
  }

  function normalizeExerciseEntry(item) {
    if (typeof item === 'string') {
      const clean = normalizeWorkoutName(item);
      if (!clean) return null;
      return { name: clean, setType: 'normal', repMin: null, repMax: null, sets: [] };
    }
    if (!item || typeof item !== 'object') return null;
    const rawName =
      typeof item.name === 'string'
        ? item.name
        : typeof item.workout === 'string'
          ? item.workout
          : '';
    const clean = normalizeWorkoutName(rawName);
    if (!clean) return null;
    const setType = ['top', 'backoff', 'normal'].includes(item.setType) ? item.setType : 'normal';

    let repMin = parseOptionalRepVal(item.repMin);
    let repMax = parseOptionalRepVal(item.repMax);
    if (repMin !== null && repMax !== null && repMin > repMax) {
      const tmp = repMin;
      repMin = repMax;
      repMax = tmp;
    }

    let normalizedSets = [];
    if (Array.isArray(item.sets) && item.sets.length > 0) {
      normalizedSets = item.sets
        .slice(0, 10)
        .map((b) => normalizeSetBlock(b, repMin, repMax))
        .filter(Boolean);
    }

    const entry = {
      name: clean,
      setType,
      repMin,
      repMax,
      sets: normalizedSets,
      alternatives: normalizeAltsArray(item.alternatives, clean)
    };
    if (typeof item.swappedFrom === 'string' && item.swappedFrom.trim()) {
      entry.swappedFrom = normalizeWorkoutName(item.swappedFrom);
    }
    syncExercisePrimaryFields(entry);
    return entry;
  }

  function normalizeExerciseList(list) {
    if (!Array.isArray(list)) return [];
    const out = [];
    const byKey = new Map();
    for (const item of list) {
      const isLoggedSet = Boolean(
        item &&
          typeof item === 'object' &&
          typeof item.workout === 'string' &&
          item.name === undefined &&
          !Array.isArray(item.sets) &&
          (item.weight !== undefined || item.reps !== undefined || item.createdAt !== undefined)
      );
      const entry = normalizeExerciseEntry(item);
      if (!entry) continue;
      if (isLoggedSet) {
        const def = getDefaultRepRange(entry.setType);
        entry.sets = [{ type: entry.setType, count: 1, repMin: def.repMin, repMax: def.repMax }];
        syncExercisePrimaryFields(entry);
      }
      const key = entry.name.toLowerCase();
      if (!byKey.has(key)) {
        byKey.set(key, entry);
        out.push(entry);
      } else {
        const existing = byKey.get(key);
        if (isLoggedSet) {
          if (!Array.isArray(existing.sets)) existing.sets = [];
          const lastBlock = existing.sets[existing.sets.length - 1];
          if (lastBlock && lastBlock.type === entry.setType && lastBlock.count < 20) {
            lastBlock.count++;
          } else if (existing.sets.length < 10) {
            const def = getDefaultRepRange(entry.setType);
            existing.sets.push({ type: entry.setType, count: 1, repMin: def.repMin, repMax: def.repMax });
          }
          syncExercisePrimaryFields(existing);
        } else {
          if (
            (!Array.isArray(existing.sets) || existing.sets.length === 0) &&
            Array.isArray(entry.sets) &&
            entry.sets.length > 0
          ) {
            existing.sets = entry.sets.map((b) => ({ ...b }));
            syncExercisePrimaryFields(existing);
          } else {
            if (entry.setType === 'top' && existing.setType !== 'top') {
              existing.setType = 'top';
            }
            if (existing.repMin === null && entry.repMin !== null) existing.repMin = entry.repMin;
            if (existing.repMax === null && entry.repMax !== null) existing.repMax = entry.repMax;
          }
        }
      }
    }
    return out;
  }

  function extractOrderedExercises(list) {
    return normalizeExerciseList(list).map((e) => e.name);
  }

  function formatRepRange(entry, withUnit = true) {
    if (!entry) return '';
    const min = entry.repMin;
    const max = entry.repMax;
    if (min === null && max === null) return '';
    const suffix = withUnit ? ' reps' : '';
    if (min !== null && max !== null) {
      return min === max ? `${min}${suffix}` : `${min}–${max}${suffix}`;
    }
    if (min !== null) return `${min}+${suffix}`;
    return `≤${max}${suffix}`;
  }

  function formatBlockBadgeText(block) {
    const meta = SET_TYPE_META[block.type] || SET_TYPE_META.normal;
    const repText = formatRepRange(block, false);
    const countPrefix = `${block.count} ${meta.short}`;
    return repText ? `${countPrefix} · ${repText}` : countPrefix;
  }

  function renderExerciseTargetMetaHtml(entry) {
    if (!entry || typeof entry !== 'object') return '';
    if (Array.isArray(entry.sets) && entry.sets.length > 0) {
      const badges = entry.sets.map((b) => {
        const meta = SET_TYPE_META[b.type] || SET_TYPE_META.normal;
        return `<span class="mini-badge ${meta.badgeClass}">${escapeHtml(formatBlockBadgeText(b))}</span>`;
      });
      return `<span class="tpl-ex-target-meta">${badges.join('<span class="tpl-block-plus">+</span>')}</span>`;
    }
    const parts = [];
    if (entry.setType && entry.setType !== 'normal') {
      const meta = SET_TYPE_META[entry.setType] || SET_TYPE_META.normal;
      parts.push(`<span class="mini-badge ${meta.badgeClass}">${meta.short}</span>`);
    }
    const repText = formatRepRange(entry, true);
    if (repText) {
      parts.push(`<span class="tpl-rep-pill">${escapeHtml(repText)}</span>`);
    }
    if (parts.length === 0) return '';
    return `<span class="tpl-ex-target-meta">${parts.join('')}</span>`;
  }

  function findTemplateExerciseConfig(workoutKey) {
    if (!workoutKey) return null;
    if (activePlan && Array.isArray(activePlan.exercises)) {
      const activeMatch = activePlan.exercises.find(
        (ex) => ex && ex.name && ex.name.toLowerCase() === workoutKey
      );
      if (activeMatch) return activeMatch;
    }
    let fallback = null;
    for (const tpl of templates) {
      if (!tpl || !Array.isArray(tpl.exercises)) continue;
      const match = tpl.exercises.find(
        (ex) => ex && ex.name && ex.name.toLowerCase() === workoutKey
      );
      if (match) {
        if (
          (Array.isArray(match.sets) && match.sets.length > 0) ||
          match.repMin !== null ||
          match.repMax !== null ||
          match.setType !== 'normal'
        ) {
          return match;
        }
        if (!fallback) fallback = match;
      }
    }
    return fallback;
  }

  function findTemplateExerciseConfigForRoutine(workoutKey, routineName) {
    if (routineName) {
      const matchedTpl = templates.find(
        (t) => t && t.name && t.name.toLowerCase() === routineName.toLowerCase()
      );
      if (matchedTpl && Array.isArray(matchedTpl.exercises)) {
        const match = matchedTpl.exercises.find(
          (ex) => ex && ex.name && ex.name.toLowerCase() === workoutKey
        );
        if (match) return match;
      }
    }
    return findTemplateExerciseConfig(workoutKey);
  }

  function formatExerciseTargetPlainText(entry) {
    if (!entry || typeof entry !== 'object') return '';
    if (Array.isArray(entry.sets) && entry.sets.length > 0) {
      return entry.sets
        .map((b) => {
          const meta = SET_TYPE_META[b.type] || SET_TYPE_META.normal;
          const repText = formatRepRange(b, false);
          return `${b.count}×${meta.short}${repText ? ` ${repText}` : ''}`;
        })
        .join(' + ');
    }
    const parts = [];
    if (entry.setType && entry.setType !== 'normal') {
      parts.push((SET_TYPE_META[entry.setType] || SET_TYPE_META.normal).short);
    }
    const repText = formatRepRange(entry, parts.length === 0);
    if (repText) parts.push(repText);
    return parts.join(' ');
  }

  function calcE1rm(weight, reps) {
    const w = Number(weight);
    const r = Number(reps);
    if (!Number.isFinite(w) || w <= 0 || !Number.isFinite(r) || r < 1) return 0;
    return r === 1 ? w : w * (1 + r / 30);
  }

  function computePRSetIds() {
    const prIds = new Set();
    const byKey = new Map();

    for (const s of sets) {
      if (!s || !s.id || !s.workout || !Number.isFinite(Number(s.weight))) {
        continue;
      }
      const key = `${s.workout.toLowerCase()}__${s.unit || 'kg'}`;
      if (!byKey.has(key)) byKey.set(key, new Map());
      const dateMap = byKey.get(key);
      if (!dateMap.has(s.date)) dateMap.set(s.date, []);
      dateMap.get(s.date).push(s);
    }

    for (const dateMap of byKey.values()) {
      const dates = Array.from(dateMap.keys()).sort((a, b) => a.localeCompare(b));
      if (dates.length < 2) continue; // First session is baseline, not a PR

      let bestWeight = -Infinity;
      let bestE1rm = 0;

      for (let dIdx = 0; dIdx < dates.length; dIdx++) {
        const daySets = dateMap.get(dates[dIdx]);
        let dayTopWeightSet = null;
        let dayTopE1rmSet = null;
        let dayMaxW = -Infinity;
        let dayMaxE1rm = 0;

        for (const s of daySets) {
          const w = Number(s.weight);
          const r = Number(s.reps) || 1;
          const e1 = calcE1rm(w, r);
          if (
            w > dayMaxW ||
            (w === dayMaxW && dayTopWeightSet && r > dayTopWeightSet.reps)
          ) {
            dayMaxW = w;
            dayTopWeightSet = s;
          }
          if (e1 > dayMaxE1rm) {
            dayMaxE1rm = e1;
            dayTopE1rmSet = s;
          }
        }

        if (dIdx > 0) {
          if (dayTopWeightSet && dayMaxW > bestWeight + 0.001) {
            prIds.add(dayTopWeightSet.id);
          }
          if (dayTopE1rmSet && dayMaxE1rm > 0 && dayMaxE1rm > bestE1rm + 0.05) {
            prIds.add(dayTopE1rmSet.id);
          }
        }

        if (dayMaxW > bestWeight) bestWeight = dayMaxW;
        if (dayMaxE1rm > bestE1rm) bestE1rm = dayMaxE1rm;
      }
    }

    return prIds;
  }

  function formatLocalTimeHHMM(date = new Date()) {
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  function combineDateAndTimeIso(dateKey, timeHHMM) {
    if (!dateKey || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return new Date().toISOString();
    const [y, m, d] = dateKey.split('-').map(Number);
    const parts = /^\d{2}:\d{2}$/.test(String(timeHHMM || ''))
      ? timeHHMM.split(':').map(Number)
      : [new Date().getHours(), new Date().getMinutes()];
    return new Date(y, m - 1, d, parts[0], parts[1], 0).toISOString();
  }

  function shiftIsoToDateKey(isoString, targetDateKey) {
    const dt = new Date(isoString);
    if (!Number.isFinite(dt.getTime()) || !/^\d{4}-\d{2}-\d{2}$/.test(targetDateKey)) {
      return isoString;
    }
    const [y, m, d] = targetDateKey.split('-').map(Number);
    return new Date(y, m - 1, d, dt.getHours(), dt.getMinutes(), dt.getSeconds()).toISOString();
  }

  function getWorkoutDurationMinutes(daySets, dateKey = null) {
    if (!Array.isArray(daySets) || daySets.length === 0) return null;
    const times = daySets
      .map((s) => new Date(s.createdAt).getTime())
      .filter((t) => Number.isFinite(t));
    if (times.length === 0) return null;
    const minTs = Math.min(...times);

    const ci = dateKey && checkins[dateKey] ? checkins[dateKey] : null;
    if (ci && ci.workoutEndedAt) {
      const endTs = new Date(ci.workoutEndedAt).getTime();
      if (Number.isFinite(endTs) && endTs >= minTs) {
        return Math.max(0, Math.round((endTs - minTs) / 60000));
      }
    }

    if (times.length < 2) return null;
    const maxTs = Math.max(...times);
    return Math.max(0, Math.round((maxTs - minTs) / 60000));
  }

  function formatDurationLabel(mins) {
    if (mins === null || mins === undefined) return '—';
    if (mins < 1) return '< 1 min';
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `${h}h` : `${h}h ${m}m`;
  }

  function calcDayVolume(daySets) {
    if (!Array.isArray(daySets) || daySets.length === 0) {
      return { volume: 0, unit: settings.unit };
    }
    const primaryUnit = daySets[daySets.length - 1].unit || settings.unit;
    let total = 0;
    for (const s of daySets) {
      if ((s.unit || 'kg') !== primaryUnit) continue;
      const w = Number(s.weight);
      const r = Number(s.reps);
      if (Number.isFinite(w) && Number.isFinite(r) && w > 0 && r > 0) {
        total += w * r;
      }
    }
    return { volume: Math.round(total), unit: primaryUnit };
  }

  function getSevenDayAvgBodyweight(endDateKey, preferredUnit = null) {
    const startKey = shiftDateKey(endDateKey, -6);
    const entries = Object.keys(checkins)
      .filter((dk) => dk >= startKey && dk <= endDateKey)
      .map((dk) => {
        const c = checkins[dk];
        if (!c || c.bodyweight === null || c.bodyweight === '' || !Number.isFinite(Number(c.bodyweight)) || Number(c.bodyweight) <= 0) {
          return null;
        }
        return { date: dk, weight: Number(c.bodyweight), unit: c.bodyweightUnit || settings.unit };
      })
      .filter(Boolean);
    if (entries.length < 2) return null;
    const unit = preferredUnit || entries[entries.length - 1].unit;
    const sameUnit = entries.filter((e) => e.unit === unit);
    if (sameUnit.length < 2) return null;
    const avg = Math.round((sameUnit.reduce((sum, e) => sum + e.weight, 0) / sameUnit.length) * 10) / 10;
    return { avg, count: sameUnit.length, unit };
  }

  function findMatchingRepTargetForType(tplCfg, setType, todaySameTypeCount = 0) {
    if (!tplCfg) return null;
    if (Array.isArray(tplCfg.sets) && tplCfg.sets.length > 0) {
      const matchingBlocks = tplCfg.sets.filter((b) => b.type === setType);
      if (matchingBlocks.length > 0) {
        let acc = 0;
        let chosen = matchingBlocks[matchingBlocks.length - 1];
        for (const b of matchingBlocks) {
          acc += b.count;
          if (todaySameTypeCount < acc) {
            chosen = b;
            break;
          }
        }
        if (chosen.repMin !== null || chosen.repMax !== null) {
          return { repMin: chosen.repMin, repMax: chosen.repMax };
        }
        const withRange = matchingBlocks.find((b) => b.repMin !== null || b.repMax !== null);
        if (withRange) return { repMin: withRange.repMin, repMax: withRange.repMax };
      }
      return null;
    }
    if (
      (tplCfg.repMin !== null || tplCfg.repMax !== null) &&
      (tplCfg.setType === setType || tplCfg.setType === 'normal')
    ) {
      return { repMin: tplCfg.repMin, repMax: tplCfg.repMax };
    }
    return null;
  }

  function getColorMeta(colorId) {
    return TEMPLATE_COLORS.find((c) => c.id === colorId) || TEMPLATE_COLORS[0];
  }

  function getNextAutoColorId() {
    const used = new Set(templates.map((t) => t.color));
    const unused = TEMPLATE_COLORS.find((c) => !used.has(c.id));
    return unused ? unused.id : TEMPLATE_COLORS[templates.length % TEMPLATE_COLORS.length].id;
  }

  function getColorStyleVars(colorId) {
    const c = getColorMeta(colorId);
    return `--tpl-color:${c.hex};--tpl-bg:${c.bg};--tpl-border:${c.border};`;
  }

  const DEFAULT_ROUTINE_COLOR_MAP = {
    push1: 'amber',
    pusha: 'amber',
    push: 'amber',
    pull1: 'blue',
    pulla: 'blue',
    pull: 'blue',
    leg: 'green',
    leg1: 'green',
    lega: 'green',
    lower: 'green',
    lowera: 'green',
    push2: 'rose',
    pushb: 'rose',
    pull2: 'purple',
    pullb: 'purple',
    leg2: 'teal',
    legb: 'teal',
    lowerb: 'teal',
    upper: 'amber',
    uppera: 'amber',
    upperb: 'purple',
    arms: 'teal',
    arm: 'teal'
  };

  function normalizeRoutineKey(dayName) {
    const clean = String(dayName || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (!clean) return '';
    if (clean === 'legs') return 'leg';
    return clean;
  }

  function getCanonicalRoutineDisplayName(dayName) {
    const clean = normalizeWorkoutName(String(dayName || ''));
    if (!clean) return '';
    const key = normalizeRoutineKey(clean);
    const matchedTpl = templates.find((t) => normalizeRoutineKey(t.name) === key);
    return matchedTpl ? matchedTpl.name : clean;
  }

  function buildDistinctRoutineColorMap() {
    // Collect all canonical routine keys in stable order (templates first, then logged dayNames)
    const orderedKeys = [];
    const seen = new Set();
    const preferredColorByKey = new Map();

    for (const tpl of templates) {
      const key = normalizeRoutineKey(tpl.name);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      orderedKeys.push(key);
      if (TEMPLATE_COLORS.some((c) => c.id === tpl.color)) {
        preferredColorByKey.set(key, tpl.color);
      }
    }

    const sortedDayKeys = Object.keys(dayNames).sort();
    for (const dk of sortedDayKeys) {
      const key = normalizeRoutineKey(dayNames[dk]);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      orderedKeys.push(key);
    }

    // Sort keys so Push1/Pull1/Leg/Push2/Pull2 always resolve predictably
    orderedKeys.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    const usedColors = new Set();
    const result = new Map(); // canonicalKey -> colorMeta

    for (const key of orderedKeys) {
      const tplPref = preferredColorByKey.get(key);
      const defPref = DEFAULT_ROUTINE_COLOR_MAP[key];
      let chosenId = null;

      if (tplPref && !usedColors.has(tplPref)) {
        chosenId = tplPref;
      } else if (defPref && !usedColors.has(defPref)) {
        chosenId = defPref;
      } else {
        const unused = TEMPLATE_COLORS.find((c) => !usedColors.has(c.id));
        chosenId = unused ? unused.id : tplPref || defPref || TEMPLATE_COLORS[result.size % TEMPLATE_COLORS.length].id;
      }

      usedColors.add(chosenId);
      result.set(key, getColorMeta(chosenId));
    }

    return result;
  }

  function getColorForWorkoutDayName(dayName) {
    const key = normalizeRoutineKey(dayName);
    if (!key) return TEMPLATE_COLORS[0];
    const colorMap = buildDistinctRoutineColorMap();
    if (colorMap.has(key)) return colorMap.get(key);
    const defId = DEFAULT_ROUTINE_COLOR_MAP[key];
    return getColorMeta(defId || 'amber');
  }

  function loadTemplates() {
    try {
      const raw = localStorage.getItem(TEMPLATES_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map((t, idx) => {
          if (!t || typeof t.name !== 'string') return null;
          const exercises = Array.isArray(t.exercises)
            ? normalizeExerciseList(t.exercises)
            : Array.isArray(t.items)
              ? normalizeExerciseList(t.items)
              : [];
          if (exercises.length === 0) return null;
          const fallbackColor = TEMPLATE_COLORS[idx % TEMPLATE_COLORS.length].id;
          return {
            id: t.id || generateId(),
            name: normalizeWorkoutName(t.name),
            color: TEMPLATE_COLORS.some((c) => c.id === t.color) ? t.color : fallbackColor,
            createdAt: t.createdAt || new Date().toISOString(),
            updatedAt: t.updatedAt || t.createdAt || new Date().toISOString(),
            exercises
          };
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  }

  function saveTemplates() {
    localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
    scheduleCloudSync();
  }

  function loadDayNames() {
    try {
      const raw = localStorage.getItem(DAY_NAMES_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveDayNames() {
    localStorage.setItem(DAY_NAMES_KEY, JSON.stringify(dayNames));
    scheduleCloudSync();
  }

  function loadCheckins() {
    try {
      const raw = localStorage.getItem(CHECKINS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveCheckins() {
    localStorage.setItem(CHECKINS_KEY, JSON.stringify(checkins));
    scheduleCloudSync();
  }

  function loadWeeklyCheckins() {
    try {
      const raw = localStorage.getItem(WEEKLY_CHECKINS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function saveWeeklyCheckins() {
    localStorage.setItem(WEEKLY_CHECKINS_KEY, JSON.stringify(weeklyCheckins));
    scheduleCloudSync();
  }

  function loadCustomAlts() {
    try {
      const raw = localStorage.getItem(CUSTOM_ALTS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const out = {};
      for (const [k, v] of Object.entries(parsed)) {
        const cleanKey = normalizeWorkoutName(k).toLowerCase();
        const list = normalizeAltsArray(v, cleanKey);
        if (cleanKey && list.length > 0) out[cleanKey] = list;
      }
      return out;
    } catch {
      return {};
    }
  }

  function saveCustomAlts() {
    localStorage.setItem(CUSTOM_ALTS_KEY, JSON.stringify(customAlts));
    scheduleCloudSync();
  }

  // --- Gemini Coach Next-Session Weight Tuning ---
  function normalizeCoachPlansObj(raw) {
    const out = { routines: {}, exercises: {} };
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
    if (raw.routines && typeof raw.routines === 'object' && !Array.isArray(raw.routines)) {
      for (const [k, v] of Object.entries(raw.routines)) {
        const cleanKey = normalizeWorkoutName(k).toLowerCase();
        if (cleanKey && v && typeof v === 'object' && typeof v.summary === 'string' && v.summary.trim()) {
          out.routines[cleanKey] = {
            routine: normalizeWorkoutName(v.routine || k),
            summary: v.summary.trim(),
            updatedAt: v.updatedAt || new Date().toISOString()
          };
        }
      }
    }
    if (raw.exercises && typeof raw.exercises === 'object' && !Array.isArray(raw.exercises)) {
      for (const [k, v] of Object.entries(raw.exercises)) {
        const cleanKey = normalizeWorkoutName(k).toLowerCase();
        if (!cleanKey || !v || typeof v !== 'object') continue;
        const cleanName = normalizeWorkoutName(v.name || k);
        const setsArr = Array.isArray(v.sets)
          ? v.sets
              .filter((b) => b && typeof b === 'object')
              .map((b) => ({
                type: ['top', 'backoff', 'normal'].includes(b.type) ? b.type : 'normal',
                count: Number.isInteger(b.count) && b.count >= 1 && b.count <= 20 ? b.count : 1,
                weight: Number.isFinite(Number(b.weight)) && Number(b.weight) >= 0 ? Number(b.weight) : null,
                weightText: typeof b.weightText === 'string' ? b.weightText.trim() : '',
                repMin: parseOptionalRepVal(b.repMin),
                repMax: parseOptionalRepVal(b.repMax)
              }))
              .filter((b) => b.weight !== null || b.repMin !== null || b.repMax !== null)
          : [];
        const note = typeof v.note === 'string' ? v.note.trim() : '';
        if (cleanName && (setsArr.length > 0 || note)) {
          out.exercises[cleanKey] = {
            name: cleanName,
            routine: typeof v.routine === 'string' ? normalizeWorkoutName(v.routine) : '',
            unit: v.unit === 'lb' ? 'lb' : 'kg',
            sets: setsArr,
            note,
            updatedAt: v.updatedAt || new Date().toISOString()
          };
        }
      }
    }
    return out;
  }

  function loadCoachPlans() {
    try {
      const raw = localStorage.getItem(COACH_PLANS_KEY);
      if (!raw) return { routines: {}, exercises: {} };
      return normalizeCoachPlansObj(JSON.parse(raw));
    } catch {
      return { routines: {}, exercises: {} };
    }
  }

  function saveCoachPlans() {
    localStorage.setItem(COACH_PLANS_KEY, JSON.stringify(coachPlans));
    scheduleCloudSync();
  }

  function simplifyAlphaKey(str) {
    return String(str || '').toLowerCase().replace(/[^a-z0-9\u4e00-\u9fff]+/g, '');
  }

  function findCoachAdviceForExercise(workoutName) {
    const clean = normalizeWorkoutName(String(workoutName || ''));
    if (!clean) return null;
    const key = clean.toLowerCase();
    if (coachPlans.exercises[key]) {
      return { key, ...coachPlans.exercises[key] };
    }
    // Fuzzy fallback (e.g. "Lat Pulldown" vs "Lat Pull Down")
    const simple = simplifyAlphaKey(clean);
    if (!simple) return null;
    for (const [k, val] of Object.entries(coachPlans.exercises)) {
      const kSimple = simplifyAlphaKey(val.name || k);
      if (kSimple === simple || (simple.length >= 6 && (kSimple.includes(simple) || simple.includes(kSimple)))) {
        return { key: k, ...val };
      }
    }
    return null;
  }

  function findCoachRoutineSummary(routineName) {
    const clean = normalizeWorkoutName(String(routineName || ''));
    if (!clean) return null;
    const key = clean.toLowerCase();
    if (coachPlans.routines[key]) {
      return { key, ...coachPlans.routines[key] };
    }
    const simple = simplifyAlphaKey(clean);
    for (const [k, val] of Object.entries(coachPlans.routines)) {
      if (simplifyAlphaKey(val.routine || k) === simple) {
        return { key: k, ...val };
      }
    }
    return null;
  }

  function templateHasCoachAdvice(tpl) {
    if (!tpl) return false;
    if (findCoachRoutineSummary(tpl.name)) return true;
    return Array.isArray(tpl.exercises) && tpl.exercises.some((ex) => Boolean(findCoachAdviceForExercise(ex.name)));
  }

  function formatCoachBlockMetric(blk, unit) {
    const wStr = blk.weightText
      ? `${blk.weightText} ${unit}`
      : blk.weight !== null
        ? `${formatWeight(blk.weight)} ${unit}`
        : '';
    const rStr = formatRepRange(blk, false);
    if (wStr && rStr) return `${wStr} × ${rStr}`;
    if (wStr) return wStr;
    if (rStr) return `${rStr} reps`;
    return '';
  }

  function formatCoachExerciseShortSummary(coachEx) {
    if (!coachEx) return '';
    const u = coachEx.unit || settings.unit;
    if (Array.isArray(coachEx.sets) && coachEx.sets.length > 0) {
      return coachEx.sets
        .slice(0, 3)
        .map((b) => {
          const tag = b.type === 'top' ? 'Top ' : b.type === 'backoff' ? 'BO ' : '';
          const m = formatCoachBlockMetric(b, u);
          return `${tag}${m}`.trim();
        })
        .filter(Boolean)
        .join(' · ');
    }
    return coachEx.note || '';
  }

  function buildCoachFormatPrompt() {
    return [
      '請把我剛才那份「下一次訓練重量與次數建議」轉換成 IronLog App 專用的純 JSON 程式碼區塊（動作名稱請與我的紀錄一致，不要加註解或尾隨逗號）：',
      '',
      '```json',
      '{',
      '  "routine": "Pull 1",',
      '  "summary": "帶齊 Versa Gripps，總組數補回 14–15 組",',
      '  "exercises": [',
      '    {',
      '      "name": "New tech combo Neutral Grip Row",',
      '      "sets": [',
      '        { "type": "top", "count": 2, "weight": 27.5, "repMin": 8, "repMax": 8 },',
      '        { "type": "backoff", "count": 1, "weight": 22.5, "repMin": 10, "repMax": 12 }',
      '      ],',
      '      "note": "帶 Versa Gripps"',
      '    }',
      '  ]',
      '}',
      '```'
    ].join('\n');
  }

  function parseFlexibleWeight(rawW) {
    if (rawW === undefined || rawW === null || rawW === '') {
      return { weight: null, weightText: '' };
    }
    if (typeof rawW === 'number' && Number.isFinite(rawW)) {
      return { weight: Math.round(rawW * 100) / 100, weightText: '' };
    }
    if (typeof rawW === 'string') {
      const cleaned = rawW.replace(/kg|lb|lbs|約/gi, '').trim();
      const rangeMatch =
        cleaned.match(/^(-?\d+(?:\.\d+)?)\s*(?:–|~|to|至)\s*(-?\d+(?:\.\d+)?)$/i) ||
        cleaned.match(/^(\d+(?:\.\d+)?)\s*-\s*(\d+(?:\.\d+)?)$/);
      if (rangeMatch) {
        const low = parseFloat(rangeMatch[1]);
        const high = parseFloat(rangeMatch[2]);
        if (Number.isFinite(low) && Number.isFinite(high)) {
          return { weight: low, weightText: `${formatWeight(low)}–${formatWeight(high)}` };
        }
      }
      const numMatch = cleaned.match(/(-?\d+(?:\.\d+)?)/);
      if (numMatch) {
        const n = parseFloat(numMatch[1]);
        if (Number.isFinite(n)) return { weight: Math.round(n * 100) / 100, weightText: '' };
      }
    }
    return { weight: null, weightText: '' };
  }

  function parseFlexibleReps(repMinRaw, repMaxRaw, repsRaw) {
    let repMin = parseOptionalRepVal(repMinRaw);
    let repMax = parseOptionalRepVal(repMaxRaw);
    if (repMin === null && repMax === null && repsRaw !== undefined && repsRaw !== null) {
      if (typeof repsRaw === 'number' && Number.isInteger(repsRaw) && repsRaw >= 1 && repsRaw <= 999) {
        repMin = repsRaw;
        repMax = repsRaw;
      } else if (typeof repsRaw === 'string') {
        const cleaned = repsRaw.replace(/reps?|下/gi, '').trim();
        const rm = cleaned.match(/^(\d+)\s*[-–~]\s*(\d+)$/);
        if (rm) {
          repMin = parseOptionalRepVal(rm[1]);
          repMax = parseOptionalRepVal(rm[2]);
        } else {
          const single = cleaned.match(/(\d+)/);
          if (single) {
            const v = parseOptionalRepVal(single[1]);
            repMin = v;
            repMax = v;
          }
        }
      }
    }
    if (repMin !== null && repMax !== null && repMin > repMax) {
      const tmp = repMin;
      repMin = repMax;
      repMax = tmp;
    }
    return { repMin, repMax };
  }

  function extractJsonCandidateFromText(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) return null;

    // 1. Scan all ```json ... ``` or ``` ... ``` code blocks (prefer last one containing "exercises")
    const fenceRegex = /```(?:json)?\s*([\s\S]*?)```/gi;
    const fencedBlocks = [];
    let m;
    while ((m = fenceRegex.exec(trimmed)) !== null) {
      if (m[1] && m[1].trim()) fencedBlocks.push(m[1].trim());
    }
    for (let i = fencedBlocks.length - 1; i >= 0; i--) {
      try {
        const obj = JSON.parse(fencedBlocks[i]);
        if (obj && typeof obj === 'object') return { ok: true, data: obj };
      } catch {
        // Keep checking other blocks
      }
    }
    if (fencedBlocks.length > 0) {
      try {
        return { ok: true, data: JSON.parse(fencedBlocks[fencedBlocks.length - 1]) };
      } catch (err) {
        return { ok: false, error: `Invalid JSON inside code block: ${err.message}` };
      }
    }

    // 2. Try direct JSON parse
    try {
      return { ok: true, data: JSON.parse(trimmed) };
    } catch (directErr) {
      // 3. Fallback: find outermost { ... } block inside pasted Gemini prose
      const firstBrace = trimmed.indexOf('{');
      const lastBrace = trimmed.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace > firstBrace) {
        try {
          return { ok: true, data: JSON.parse(trimmed.slice(firstBrace, lastBrace + 1)) };
        } catch (innerErr) {
          return { ok: false, error: `Invalid JSON syntax: ${innerErr.message}` };
        }
      }
      return { ok: false, error: `No valid JSON block found (${directErr.message}). Tap "Copy Format Prompt" and ask Gemini to output JSON.` };
    }
  }

  function validateAndParseCoachJson(rawText) {
    const extracted = extractJsonCandidateFromText(rawText);
    if (!extracted) return { ok: false, error: 'Please paste Gemini reply or JSON first.' };
    if (!extracted.ok) return extracted;

    const parsed = extracted.data;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'JSON must be an object with an "exercises" array.' };
    }

    const routine = typeof parsed.routine === 'string'
      ? normalizeWorkoutName(parsed.routine)
      : typeof parsed.name === 'string'
        ? normalizeWorkoutName(parsed.name)
        : '';
    const summary = typeof parsed.summary === 'string' ? parsed.summary.trim() : '';
    const unit = parsed.unit === 'lb' ? 'lb' : settings.unit;

    if (!Array.isArray(parsed.exercises) || parsed.exercises.length === 0) {
      return { ok: false, error: '"exercises" must be a non-empty array of exercise recommendations.' };
    }

    const parsedExercises = [];
    for (let i = 0; i < parsed.exercises.length; i++) {
      const ex = parsed.exercises[i];
      if (!ex || typeof ex !== 'object' || Array.isArray(ex)) {
        return { ok: false, error: `Exercise #${i + 1}: must be an object with "name" and weight/rep advice.` };
      }
      const exName = normalizeWorkoutName(String(ex.name || ''));
      if (!exName) {
        return { ok: false, error: `Exercise #${i + 1}: missing "name".` };
      }
      const note = typeof ex.note === 'string' ? ex.note.trim() : '';
      const exUnit = ex.unit === 'lb' ? 'lb' : ex.unit === 'kg' ? 'kg' : unit;

      const blocks = [];
      if (Array.isArray(ex.sets) && ex.sets.length > 0) {
        for (const b of ex.sets) {
          if (!b || typeof b !== 'object') continue;
          const bTypeRaw = String(b.type || b.setType || 'normal').trim().toLowerCase();
          const type = ['top', 'backoff', 'normal'].includes(bTypeRaw) ? bTypeRaw : 'normal';
          const count = Number.isInteger(b.count) && b.count >= 1 && b.count <= 20 ? b.count : 1;
          const wInfo = parseFlexibleWeight(b.weight);
          const rInfo = parseFlexibleReps(b.repMin, b.repMax, b.reps);
          if (wInfo.weight !== null || rInfo.repMin !== null || rInfo.repMax !== null) {
            blocks.push({
              type,
              count,
              weight: wInfo.weight,
              weightText: wInfo.weightText,
              repMin: rInfo.repMin,
              repMax: rInfo.repMax
            });
          }
        }
      } else {
        const sTypeRaw = String(ex.setType || ex.type || 'normal').trim().toLowerCase();
        const type = ['top', 'backoff', 'normal'].includes(sTypeRaw) ? sTypeRaw : 'normal';
        const wInfo = parseFlexibleWeight(ex.weight);
        const rInfo = parseFlexibleReps(ex.repMin, ex.repMax, ex.reps);
        if (wInfo.weight !== null || rInfo.repMin !== null || rInfo.repMax !== null) {
          blocks.push({
            type,
            count: Number.isInteger(ex.count) && ex.count >= 1 ? ex.count : 1,
            weight: wInfo.weight,
            weightText: wInfo.weightText,
            repMin: rInfo.repMin,
            repMax: rInfo.repMax
          });
        }
      }

      if (blocks.length === 0 && !note) {
        return { ok: false, error: `Exercise "${exName}": include at least one set target (weight/reps) or note.` };
      }

      parsedExercises.push({
        name: exName,
        routine,
        unit: exUnit,
        sets: blocks,
        note
      });
    }

    return {
      ok: true,
      plan: { routine, summary, unit, exercises: parsedExercises }
    };
  }

  function updateCoachAdviceLivePreview() {
    if (!coachAdviceTextarea || !coachAdvicePreview || !coachAdviceError) return;
    const raw = coachAdviceTextarea.value.trim();
    if (!raw) {
      coachAdvicePreview.classList.add('hidden');
      coachAdvicePreview.innerHTML = '';
      coachAdviceError.classList.add('hidden');
      coachAdviceError.textContent = '';
      return;
    }

    const res = validateAndParseCoachJson(raw);
    if (res.ok) {
      coachAdviceError.classList.add('hidden');
      coachAdviceError.textContent = '';
      const p = res.plan;
      const title = p.routine
        ? `✓ Ready · ${p.routine} (${p.exercises.length} ${p.exercises.length === 1 ? 'exercise' : 'exercises'})`
        : `✓ Ready · ${p.exercises.length} ${p.exercises.length === 1 ? 'exercise' : 'exercises'}`;
      const rowsHtml = p.exercises
        .map((ex) => {
          const line = formatCoachExerciseShortSummary(ex);
          return `<div>• <strong>${escapeHtml(ex.name)}</strong>${line ? `: ${escapeHtml(line)}` : ''}${ex.note ? ` (${escapeHtml(ex.note)})` : ''}</div>`;
        })
        .join('');
      coachAdvicePreview.innerHTML = `
        <div class="coach-preview-title">${escapeHtml(title)}</div>
        ${p.summary ? `<div>Note: ${escapeHtml(p.summary)}</div>` : ''}
        <div class="coach-preview-list">${rowsHtml}</div>
      `;
      coachAdvicePreview.classList.remove('hidden');
    } else {
      coachAdvicePreview.classList.add('hidden');
      coachAdvicePreview.innerHTML = '';
      coachAdviceError.textContent = res.error;
      coachAdviceError.classList.remove('hidden');
    }
  }

  function openCoachAdviceModal() {
    if (!coachAdviceModal) return;
    if (coachAdviceTextarea) coachAdviceTextarea.value = '';
    if (coachAdvicePreview) {
      coachAdvicePreview.classList.add('hidden');
      coachAdvicePreview.innerHTML = '';
    }
    if (coachAdviceError) {
      coachAdviceError.classList.add('hidden');
      coachAdviceError.textContent = '';
    }
    if (coachClearAllBtn) {
      const hasAny =
        Object.keys(coachPlans.exercises).length > 0 || Object.keys(coachPlans.routines).length > 0;
      coachClearAllBtn.classList.toggle('hidden', !hasAny);
    }
    coachAdviceModal.classList.remove('hidden');
    setTimeout(() => coachAdviceTextarea && coachAdviceTextarea.focus(), 30);
  }

  function closeCoachAdviceModal() {
    if (coachAdviceModal) coachAdviceModal.classList.add('hidden');
  }

  function handleCoachAdviceSubmit(e) {
    e.preventDefault();
    const res = validateAndParseCoachJson(coachAdviceTextarea ? coachAdviceTextarea.value : '');
    if (!res.ok) {
      if (coachAdvicePreview) coachAdvicePreview.classList.add('hidden');
      if (coachAdviceError) {
        coachAdviceError.textContent = res.error;
        coachAdviceError.classList.remove('hidden');
      }
      showToast('Invalid coach advice format');
      return;
    }

    const now = new Date().toISOString();
    const { routine, summary, exercises: incomingExs } = res.plan;
    if (routine && summary) {
      coachPlans.routines[routine.toLowerCase()] = {
        routine,
        summary,
        updatedAt: now
      };
    }

    for (const ex of incomingExs) {
      coachPlans.exercises[ex.name.toLowerCase()] = {
        ...ex,
        updatedAt: now
      };
    }

    saveCoachPlans();
    closeCoachAdviceModal();
    refreshActiveView();
    showToast(
      routine
        ? `Saved Gemini Coach plan for "${routine}" (${incomingExs.length} moves)`
        : `Saved Gemini Coach targets (${incomingExs.length} moves)`
    );
  }

  function handleCoachClearAll() {
    if (!window.confirm('Clear all saved Gemini Coach weight targets?')) return;
    coachPlans = { routines: {}, exercises: {} };
    saveCoachPlans();
    closeCoachAdviceModal();
    refreshActiveView();
    showToast('Cleared Gemini Coach targets');
  }

  function renderCoachAdviceBoxHtml(rawName) {
    const coachEx = findCoachAdviceForExercise(rawName);
    if (!coachEx) return '';

    const u = coachEx.unit || settings.unit;
    const blocks = Array.isArray(coachEx.sets) ? coachEx.sets : [];
    const matchedBlk =
      blocks.find((b) => b.type === selectedSetType) || blocks[0] || null;

    let mainMetric = '';
    let applyBtnHtml = '';
    let labelSuffix = '';

    if (matchedBlk) {
      const mMeta = SET_TYPE_META[matchedBlk.type] || SET_TYPE_META.normal;
      labelSuffix = matchedBlk.count > 1 ? ` · ${matchedBlk.count}× ${mMeta.short}` : ` · ${mMeta.short}`;
      mainMetric = formatCoachBlockMetric(matchedBlk, u);
      const applyW = matchedBlk.weight !== null ? formatWeight(matchedBlk.weight) : '';
      const applyR = matchedBlk.repMin !== null ? String(matchedBlk.repMin) : matchedBlk.repMax !== null ? String(matchedBlk.repMax) : '';
      if (applyW || applyR) {
        applyBtnHtml = `<button type="button" class="coach-apply-btn" data-coach-apply-weight="${escapeHtml(applyW)}" data-coach-apply-reps="${escapeHtml(applyR)}" data-coach-apply-type="${escapeHtml(matchedBlk.type)}">Apply</button>`;
      }
    }

    const blocksChipsHtml =
      blocks.length > 1
        ? `<div class="coach-box-blocks">${blocks
            .map((b) => {
              const bm = SET_TYPE_META[b.type] || SET_TYPE_META.normal;
              return `<span class="coach-block-chip">${b.count}×${bm.short} ${escapeHtml(formatCoachBlockMetric(b, u))}</span>`;
            })
            .join('')}</div>`
        : '';

    const noteHtml = coachEx.note
      ? `<div class="coach-box-note">Note: ${escapeHtml(coachEx.note)}</div>`
      : '';

    return `
      <div class="coach-box">
        <div class="coach-box-top">
          <div class="coach-box-info">
            <span class="coach-box-label">✨ Gemini Coach${escapeHtml(labelSuffix)}</span>
            ${mainMetric ? `<span class="coach-box-metric">${escapeHtml(mainMetric)}</span>` : ''}
          </div>
          <div class="coach-box-actions">
            ${applyBtnHtml}
            <button type="button" class="coach-dismiss-btn" data-coach-clear-ex="${escapeHtml(coachEx.key)}" title="Dismiss coach target" aria-label="Dismiss coach target">✕</button>
          </div>
        </div>
        ${blocksChipsHtml}
        ${noteHtml}
      </div>
    `;
  }

  function findAlternativeGroup(workoutName) {
    const clean = normalizeWorkoutName(String(workoutName || ''));
    if (!clean) return null;
    for (const grp of EXERCISE_ALTERNATIVE_GROUPS) {
      if (grp.pattern.test(clean)) return grp;
    }
    return null;
  }

  function addCustomAlternativeForExercise(baseName, altName) {
    const cleanBase = normalizeWorkoutName(String(baseName || ''));
    const cleanAlt = normalizeWorkoutName(String(altName || ''));
    if (!cleanBase || !cleanAlt || cleanBase.toLowerCase() === cleanAlt.toLowerCase()) return false;

    const baseKey = cleanBase.toLowerCase();
    const current = Array.isArray(customAlts[baseKey]) ? customAlts[baseKey] : [];
    if (!current.some((x) => x.toLowerCase() === cleanAlt.toLowerCase())) {
      customAlts[baseKey] = [cleanAlt, ...current];
      saveCustomAlts();
    }
    return true;
  }

  function removeCustomAlternativeForExercise(baseName, altName) {
    const baseKey = normalizeWorkoutName(String(baseName || '')).toLowerCase();
    const altKey = normalizeWorkoutName(String(altName || '')).toLowerCase();
    if (!baseKey || !altKey) return;

    if (Array.isArray(customAlts[baseKey])) {
      customAlts[baseKey] = customAlts[baseKey].filter((x) => x.toLowerCase() !== altKey);
      if (customAlts[baseKey].length === 0) delete customAlts[baseKey];
      saveCustomAlts();
    }

    // Also remove from matching template exercise if stored there
    let tplChanged = false;
    for (const tpl of templates) {
      if (!tpl || !Array.isArray(tpl.exercises)) continue;
      for (const ex of tpl.exercises) {
        if (ex && ex.name.toLowerCase() === baseKey && Array.isArray(ex.alternatives)) {
          const before = ex.alternatives.length;
          ex.alternatives = ex.alternatives.filter((x) => x.toLowerCase() !== altKey);
          if (ex.alternatives.length !== before) {
            tpl.updatedAt = new Date().toISOString();
            tplChanged = true;
          }
        }
      }
    }
    if (tplChanged) saveTemplates();
  }

  function getAlternativesForExercise(currentName, baseName = null, planIndex = null) {
    const cleanCur = normalizeWorkoutName(String(currentName || ''));
    const cleanBase = normalizeWorkoutName(String(baseName || cleanCur));
    const curKey = cleanCur.toLowerCase();
    const baseKey = cleanBase.toLowerCase();

    const group = findAlternativeGroup(cleanBase) || findAlternativeGroup(cleanCur);
    const seen = new Set([curKey]);
    if (baseKey) seen.add(baseKey);

    const savedAndRecent = [];
    const pushSavedOrRecent = (name, source, removable = false) => {
      const clean = normalizeWorkoutName(name);
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      savedAndRecent.push({ name: clean, source, removable });
    };

    // 1. Template-defined custom alternatives (activePlan slot or saved template)
    if (planIndex !== null && activePlan && activePlan.exercises[planIndex]) {
      const slotAlts = activePlan.exercises[planIndex].alternatives || [];
      slotAlts.forEach((a) => pushSavedOrRecent(a, 'saved', true));
    }
    const tplCfg = findTemplateExerciseConfig(baseKey) || findTemplateExerciseConfig(curKey);
    if (tplCfg && Array.isArray(tplCfg.alternatives)) {
      tplCfg.alternatives.forEach((a) => pushSavedOrRecent(a, 'saved', true));
    }

    // 2. Global user custom alternatives for base or current exercise
    if (Array.isArray(customAlts[baseKey])) {
      customAlts[baseKey].forEach((a) => pushSavedOrRecent(a, 'saved', true));
    }
    if (curKey !== baseKey && Array.isArray(customAlts[curKey])) {
      customAlts[curKey].forEach((a) => pushSavedOrRecent(a, 'saved', true));
    }

    // 3. User's own logged history exercises that belong to the same target muscle group
    if (group) {
      const loggedWorkouts = getUniqueWorkouts();
      for (const w of loggedWorkouts) {
        if (group.pattern.test(w)) {
          pushSavedOrRecent(w, 'recent', false);
        }
      }
    }

    // 4. Built-in same-muscle alternatives
    const builtIn = [];
    if (group) {
      for (const m of group.moves) {
        const clean = normalizeWorkoutName(m);
        const key = clean.toLowerCase();
        if (seen.has(key)) continue;
        seen.add(key);
        builtIn.push({ name: clean, source: 'builtin', removable: false });
      }
    }

    return {
      groupLabel: group ? group.label : '',
      savedAndRecent,
      builtIn
    };
  }

  function renderSwapModalContent() {
    if (!swapModalContext || !swapAlternativesList) return;
    const { currentName, baseName, planIndex } = swapModalContext;
    const data = getAlternativesForExercise(currentName, baseName, planIndex);

    if (swapMuscleBadge) {
      if (data.groupLabel) {
        swapMuscleBadge.textContent = data.groupLabel;
        swapMuscleBadge.classList.remove('hidden');
      } else {
        swapMuscleBadge.classList.add('hidden');
      }
    }
    if (swapModalSubtitle) {
      swapModalSubtitle.textContent = `Current: ${currentName}`;
    }

    // Restore original button if currently swapped from a template move
    if (swapRestoreBar) {
      if (baseName && baseName.toLowerCase() !== currentName.toLowerCase()) {
        swapRestoreBar.innerHTML = `
          <button type="button" class="secondary-btn small full-width" data-swap-pick="${escapeHtml(baseName)}">
            ↩ Back to original: ${escapeHtml(baseName)}
          </button>
        `;
        swapRestoreBar.classList.remove('hidden');
      } else {
        swapRestoreBar.classList.add('hidden');
        swapRestoreBar.innerHTML = '';
      }
    }

    const renderOptionCard = (opt) => {
      const ref = getLastSessionReference(opt.name);
      const lastText = ref
        ? `Last: ${formatWeight(ref.set.weight)}${escapeHtml(ref.set.unit || 'kg')} × ${formatRepsCompact(ref.set.reps, getSetPartialReps(ref.set))}`
        : 'New';
      const badgeHtml =
        opt.source === 'saved'
          ? '<span class="swap-source-tag saved">Saved</span>'
          : opt.source === 'recent'
            ? '<span class="swap-source-tag recent">Logged Before</span>'
            : '';
      const delBtnHtml = opt.removable
        ? `<button type="button" class="tpl-ctrl-btn danger" data-swap-del="${escapeHtml(opt.name)}" aria-label="Remove saved alternative">✕</button>`
        : '';

      return `
        <div class="swap-option-card" data-swap-pick="${escapeHtml(opt.name)}" role="button" tabindex="0">
          <div class="swap-option-left">
            <span class="swap-option-name">${escapeHtml(opt.name)}</span>
            ${badgeHtml ? `<div class="swap-option-tags">${badgeHtml}</div>` : ''}
          </div>
          <div class="swap-option-right">
            <span class="swap-option-last">${lastText}</span>
            ${delBtnHtml}
          </div>
        </div>
      `;
    };

    const sections = [];
    if (data.savedAndRecent.length > 0) {
      sections.push(`
        <div class="swap-section-group">
          <div class="swap-section-label">Your Saved &amp; Logged Alternatives</div>
          ${data.savedAndRecent.map(renderOptionCard).join('')}
        </div>
      `);
    }
    if (data.builtIn.length > 0) {
      const lbl = data.groupLabel ? `${data.groupLabel} Moves` : 'Suggested Alternatives';
      sections.push(`
        <div class="swap-section-group">
          <div class="swap-section-label">${escapeHtml(lbl)}</div>
          ${data.builtIn.map(renderOptionCard).join('')}
        </div>
      `);
    }

    if (sections.length === 0) {
      swapAlternativesList.innerHTML = `
        <div class="empty-state" style="padding:20px 14px">
          <div class="empty-title">No presets for "${escapeHtml(currentName)}" yet</div>
          <div class="empty-desc">Add your gym's alternative machine or exercise below — it will be saved for 1-tap swapping next time.</div>
        </div>
      `;
    } else {
      swapAlternativesList.innerHTML = sections.join('');
    }
  }

  function openSwapModal(workoutName, planIndex = null) {
    if (!swapExerciseModal) return;
    const cleanName = normalizeWorkoutName(String(workoutName || workoutInput.value || ''));
    if (!cleanName) {
      showToast('Enter or select a workout first');
      return;
    }

    let resolvedPlanIdx = planIndex;
    let baseName = cleanName;
    if (activePlan && Array.isArray(activePlan.exercises)) {
      if (resolvedPlanIdx === null) {
        const matchedIdx = activePlan.exercises.findIndex(
          (ex) => ex.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (matchedIdx !== -1) resolvedPlanIdx = matchedIdx;
      }
      if (resolvedPlanIdx !== null && activePlan.exercises[resolvedPlanIdx]) {
        const slot = activePlan.exercises[resolvedPlanIdx];
        baseName = slot.swappedFrom || slot.name;
      }
    }

    swapModalContext = {
      currentName: cleanName,
      baseName,
      planIndex: resolvedPlanIdx
    };
    if (swapCustomInput) swapCustomInput.value = '';
    renderSwapModalContent();
    swapExerciseModal.classList.remove('hidden');
  }

  function closeSwapModal() {
    if (swapExerciseModal) swapExerciseModal.classList.add('hidden');
    swapModalContext = null;
  }

  function applyExerciseSwap(targetName) {
    const cleanTarget = normalizeWorkoutName(String(targetName || ''));
    if (!cleanTarget) return;

    const ctx = swapModalContext;
    closeSwapModal();

    if (ctx && ctx.planIndex !== null && activePlan && activePlan.exercises[ctx.planIndex]) {
      const slot = activePlan.exercises[ctx.planIndex];
      const originalName = slot.swappedFrom || slot.name;
      slot.name = cleanTarget;
      if (cleanTarget.toLowerCase() === originalName.toLowerCase()) {
        delete slot.swappedFrom;
      } else {
        slot.swappedFrom = originalName;
      }
      saveActivePlan();
      selectPlanExercise(ctx.planIndex, false);
      showToast(`Swapped → ${cleanTarget}`);
      return;
    }

    userClearedWorkout = false;
    prefillFromWorkout(cleanTarget);
    showToast(`Swapped → ${cleanTarget}`);
  }

  function loadCloudConfig() {
    try {
      const raw = localStorage.getItem(CLOUD_CONFIG_KEY);
      if (!raw) {
        return { repo: '', token: '', autoSync: true, lastSyncedAt: null, lastSyncedSha: null, pending: false, lastError: '' };
      }
      const p = JSON.parse(raw);
      return {
        repo: typeof p.repo === 'string' ? p.repo : '',
        token: typeof p.token === 'string' ? p.token : '',
        autoSync: p.autoSync !== false,
        lastSyncedAt: typeof p.lastSyncedAt === 'string' ? p.lastSyncedAt : null,
        lastSyncedSha: typeof p.lastSyncedSha === 'string' ? p.lastSyncedSha : null,
        pending: Boolean(p.pending),
        lastError: typeof p.lastError === 'string' ? p.lastError : ''
      };
    } catch {
      return { repo: '', token: '', autoSync: true, lastSyncedAt: null, lastSyncedSha: null, pending: false, lastError: '' };
    }
  }

  function saveCloudConfig() {
    localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(cloudConfig));
    updateCloudStatusUI();
  }

  function getOrCreateWeeklyCheckin(weekStartKey) {
    if (!weeklyCheckins[weekStartKey]) {
      weeklyCheckins[weekStartKey] = {
        recovery: '',
        adherence: '',
        note: ''
      };
    }
    return weeklyCheckins[weekStartKey];
  }

  function loadActivePlan() {
    try {
      const raw = localStorage.getItem(ACTIVE_PLAN_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.name !== 'string') return null;
      const exercises = Array.isArray(parsed.exercises)
        ? normalizeExerciseList(parsed.exercises)
        : Array.isArray(parsed.items)
          ? normalizeExerciseList(parsed.items)
          : [];
      if (exercises.length === 0) return null;
      const todayKey = getTodayKey();
      const sameDay = parsed.startedDate === todayKey;
      const safeIndex =
        sameDay &&
        Number.isInteger(parsed.activeIndex) &&
        parsed.activeIndex >= 0 &&
        parsed.activeIndex < exercises.length
          ? parsed.activeIndex
          : 0;
      return {
        name: parsed.name,
        color: TEMPLATE_COLORS.some((c) => c.id === parsed.color) ? parsed.color : 'amber',
        exercises,
        startedDate: todayKey,
        activeIndex: safeIndex,
        manualDone: sameDay && Array.isArray(parsed.manualDone) ? parsed.manualDone : []
      };
    } catch {
      return null;
    }
  }

  function saveActivePlan() {
    if (!activePlan) {
      localStorage.removeItem(ACTIVE_PLAN_KEY);
    } else {
      localStorage.setItem(ACTIVE_PLAN_KEY, JSON.stringify(activePlan));
    }
  }

  // --- Helpers ---
  function getTodayKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDisplayDate(dateKey) {
    const todayKey = getTodayKey();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayKey = getTodayKey(yesterday);

    if (dateKey === todayKey) return 'Today';
    if (dateKey === yesterdayKey) return 'Yesterday';

    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: dt.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
    });
  }

  function formatShortDate(dateKey) {
    const [, m, d] = dateKey.split('-').map(Number);
    return `${m}/${d}`;
  }

  function formatTime(isoString) {
    try {
      return new Date(isoString).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  }

  function formatWeight(num) {
    const n = Number(num);
    if (!Number.isFinite(n) || n === 0) return '0';
    return Number.isInteger(n) ? String(n) : String(parseFloat(n.toFixed(2)));
  }

  function sanitizeWeightInputString(raw) {
    let s = String(raw || '').replace(/,/g, '.').replace(/[^\d.-]/g, '');
    const isNeg = s.startsWith('-');
    s = s.replace(/-/g, '');
    const dotIdx = s.indexOf('.');
    if (dotIdx !== -1) {
      s = s.slice(0, dotIdx + 1) + s.slice(dotIdx + 1).replace(/\./g, '');
    }
    return isNeg ? `-${s}` : s;
  }

  function parseWeightValue(raw) {
    const s = String(raw === undefined || raw === null ? '' : raw).trim().replace(/,/g, '.');
    if (!s || s === '-' || s === '.' || s === '-.') return NaN;
    if (!/^-?(?:\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    const n = parseFloat(s);
    if (!Number.isFinite(n)) return NaN;
    return n === 0 ? 0 : Math.round(n * 100) / 100;
  }

  function parsePartialRepsValue(raw) {
    if (raw === undefined || raw === null || raw === '') return 0;
    const n = parseInt(raw, 10);
    if (!Number.isFinite(n) || n <= 0) return 0;
    return Math.min(999, n);
  }

  function getSetPartialReps(set) {
    return set ? parsePartialRepsValue(set.partialReps) : 0;
  }

  function formatRepsCompact(reps, partialReps = 0) {
    const p = parsePartialRepsValue(partialReps);
    return p > 0 ? `${reps}+${p}p` : String(reps);
  }

  function formatRepsForPrompt(reps, partialReps = 0) {
    const p = parsePartialRepsValue(partialReps);
    return p > 0 ? `${reps} reps (+${p} partial)` : `${reps} reps`;
  }

  function syncWeightSignUI(inputEl, btnEl) {
    if (!inputEl || !btnEl) return;
    const val = String(inputEl.value || '').trim();
    const isNeg = val.startsWith('-') && val !== '-0';
    btnEl.classList.toggle('is-negative', isNeg);
    btnEl.textContent = isNeg ? '−' : '±';
  }

  function toggleWeightSign(inputEl, btnEl) {
    if (!inputEl) return;
    const cur = String(inputEl.value || '').trim();
    if (!cur || cur === '0') {
      inputEl.value = '-';
    } else if (cur === '-') {
      inputEl.value = '';
    } else if (cur.startsWith('-')) {
      inputEl.value = cur.slice(1);
    } else {
      inputEl.value = `-${cur}`;
    }
    syncWeightSignUI(inputEl, btnEl);
    if (inputEl === weightInput && selectedSetType === 'backoff') {
      renderBackoffCalculator();
    }
    inputEl.focus();
  }

  function syncPartialRepsBarUI() {
    if (!partialRepsBar || !partialRepsInput) return;
    const p = parsePartialRepsValue(partialRepsInput.value);
    partialRepsBar.classList.toggle('has-partial', p > 0);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return `set_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  function normalizeWorkoutName(name) {
    return name.trim().replace(/\s+/g, ' ');
  }

  function showToast(message, options = {}) {
    const actionLabel = options && typeof options.actionLabel === 'string' ? options.actionLabel : '';
    const onAction = options && typeof options.onAction === 'function' ? options.onAction : null;
    const duration =
      options && Number.isFinite(options.duration)
        ? options.duration
        : actionLabel && onAction
          ? 3600
          : 1800;

    toastActionHandler = actionLabel && onAction ? onAction : null;

    if (actionLabel && onAction) {
      toastEl.innerHTML = `<span class="toast-msg">${escapeHtml(message)}</span><button type="button" class="toast-action-btn" data-toast-action="1">${escapeHtml(actionLabel)}</button>`;
      toastEl.classList.add('has-action');
    } else {
      toastEl.textContent = message;
      toastEl.classList.remove('has-action');
    }

    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show', 'has-action');
      toastActionHandler = null;
    }, duration);
  }

  function getUniqueWorkouts() {
    // Ordered by most recently logged
    const seen = new Map();
    const sorted = [...sets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    for (const s of sorted) {
      const key = s.workout.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, s.workout);
      }
    }
    return Array.from(seen.values());
  }

  // --- Unit Management ---
  function applyUnitUI() {
    const u = settings.unit;
    unitLabel.textContent = u;
    modalUnitBtn.textContent = u;
    document.querySelectorAll('.dynamic-unit').forEach((el) => {
      el.textContent = u;
    });

    const stepVal = u === 'lb' ? 5 : 2.5;
    document.querySelectorAll('.step-btn[data-step="weight"]').forEach((btn) => {
      const sign = Number(btn.dataset.delta) < 0 ? -1 : 1;
      btn.dataset.delta = String(sign * stepVal);
    });
  }

  function toggleUnit() {
    settings.unit = settings.unit === 'kg' ? 'lb' : 'kg';
    saveSettings();
    applyUnitUI();
    renderBackoffCalculator();
    if (activeTab === 'review') renderReviewView();
    if (activeTab === 'progress') renderProgressView();
    showToast(`Unit switched to ${settings.unit.toUpperCase()}`);
  }

  // --- Header & Tabs ---
  function updateHeader() {
    if (activeTab === 'log') {
      headerTitle.textContent = 'Today';
      headerSubtitle.textContent = new Date().toLocaleDateString(undefined, {
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      });
    } else if (activeTab === 'templates') {
      headerTitle.textContent = 'Templates';
      headerSubtitle.textContent = `${templates.length} saved ${templates.length === 1 ? 'template' : 'templates'}`;
    } else if (activeTab === 'review') {
      headerTitle.textContent = 'Review';
      headerSubtitle.textContent =
        reviewScope === 'week' ? 'Sunday weekly review · Gemini' : 'Daily check-in · Gemini coach';
    } else if (activeTab === 'history') {
      headerTitle.textContent = 'History';
      headerSubtitle.textContent = `${sets.length} total ${sets.length === 1 ? 'set' : 'sets'} logged`;
    } else {
      headerTitle.textContent = 'Progress';
      const count = getUniqueWorkouts().length;
      headerSubtitle.textContent = `${count} tracked ${count === 1 ? 'workout' : 'workouts'}`;
    }
  }

  function switchTab(tab) {
    activeTab = tab;
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      const isActive = btn.dataset.tab === tab;
      btn.classList.toggle('active', isActive);
      if (isActive) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    document.querySelectorAll('.view').forEach((v) => {
      v.classList.toggle('active', v.id === `view-${tab}`);
    });

    updateHeader();
    if (tab === 'log') renderLogView();
    if (tab === 'templates') renderTemplatesView();
    if (tab === 'review') renderReviewView();
    if (tab === 'history') renderHistoryView();
    if (tab === 'progress') renderProgressView();
  }

  // --- Form Controls ---
  function setFormType(type) {
    selectedSetType = type;
    document.querySelectorAll('#set-form .seg-btn').forEach((btn) => {
      const active = btn.dataset.type === type;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-checked', String(active));
    });
    renderLastSessionHint();
    renderBackoffCalculator();
  }

  function computeOverloadRecommendation(workoutKey, prevSessionSets) {
    if (!prevSessionSets || prevSessionSets.length === 0) return null;

    const todayKey = getTodayKey();
    const todayExerciseSets = sets
      .filter((s) => s.date === todayKey && s.workout.toLowerCase() === workoutKey)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    // Match sets of the currently selected set type (Top / Backoff / Normal)
    const prevSameType = prevSessionSets.filter((s) => (s.setType || 'normal') === selectedSetType);
    const todaySameType = todayExerciseSets.filter((s) => (s.setType || 'normal') === selectedSetType);

    const sourcePool = prevSameType.length > 0 ? prevSameType : prevSessionSets;
    const setIdx = Math.min(todaySameType.length, sourcePool.length - 1);
    const refSet = sourcePool[setIdx];
    if (!refSet) return null;

    const unit = refSet.unit || settings.unit;
    const step = unit === 'lb' ? 5 : 2.5;
    const defRange = getDefaultRepRange(selectedSetType);
    const defaultFloor = defRange.repMin;
    const defaultCap = defRange.repMax;

    const tplCfg = findTemplateExerciseConfig(workoutKey);
    const repTarget = findMatchingRepTargetForType(tplCfg, selectedSetType, todaySameType.length);
    const useTplRange = Boolean(repTarget);

    const repCap = useTplRange
      ? repTarget.repMax !== null
        ? repTarget.repMax
        : Math.max(defaultCap, repTarget.repMin + 2)
      : defaultCap;
    const repFloor = useTplRange
      ? repTarget.repMin !== null
        ? repTarget.repMin
        : Math.max(defaultFloor, repCap - 2)
      : defaultFloor;

    let targetWeight = refSet.weight;
    let targetReps = refSet.reps + 1;
    let deltaLabel = '+1 rep';

    if (refSet.reps >= repCap) {
      targetWeight = Math.round((refSet.weight + step) * 100) / 100;
      targetReps = useTplRange
        ? repFloor
        : Math.max(defaultFloor, refSet.reps - 2);
      deltaLabel = `+${formatWeight(step)} ${unit}`;
    }

    // Check if today's logged sets already achieved progressive overload over previous session's best
    const bestOf = (arr) =>
      arr.reduce(
        (b, cur) =>
          cur.weight > b.weight || (cur.weight === b.weight && cur.reps > b.reps) ? cur : b,
        arr[0]
      );

    let hitOverloadToday = false;
    if (todayExerciseSets.length > 0) {
      const todayBest = bestOf(todayExerciseSets);
      const prevBest = bestOf(prevSessionSets);
      if (
        (todayBest.unit || 'kg') === (prevBest.unit || 'kg') &&
        (todayBest.weight > prevBest.weight ||
          (todayBest.weight === prevBest.weight && todayBest.reps > prevBest.reps))
      ) {
        hitOverloadToday = true;
      }
    }

    const typeShort = (SET_TYPE_META[selectedSetType] || SET_TYPE_META.normal).short;
    const setNum = todaySameType.length + 1;
    const baseLabel = prevSameType.length > 0 ? `${typeShort} #${setNum}` : `Set #${todayExerciseSets.length + 1}`;
    const rangeTag = useTplRange ? ` · ${formatRepRange(repTarget, false)}` : '';

    return {
      weight: targetWeight,
      reps: targetReps,
      unit,
      deltaLabel,
      label: `${baseLabel}${rangeTag}`,
      hitOverloadToday
    };
  }

  function renderLastSessionHint() {
    if (!lastSessionHint) return;
    const rawName = workoutInput.value.trim();
    if (!rawName) {
      lastSessionHint.classList.add('hidden');
      lastSessionHint.innerHTML = '';
      return;
    }

    const key = rawName.toLowerCase();
    const matching = sets.filter((s) => s.workout.toLowerCase() === key);
    const tplCfg = findTemplateExerciseConfig(key);
    const tplTargetMeta = tplCfg ? renderExerciseTargetMetaHtml(tplCfg) : '';
    const coachBoxHtml = renderCoachAdviceBoxHtml(rawName);

    let planProgressHtml = '';
    if (tplCfg) {
      const prog = getExercisePlanProgress(tplCfg);
      if (prog && prog.hasExplicitPlan) {
        if (prog.nextSlot) {
          const ns = prog.nextSlot;
          const nsMeta = SET_TYPE_META[ns.setType] || SET_TYPE_META.normal;
          const nsRepText = formatRepRange(ns.block, true);
          const blockPos = ns.inBlockTotal > 1 ? ` #${ns.inBlockNum}/${ns.inBlockTotal}` : '';
          planProgressHtml = `
            <div class="plan-step-line">
              <span class="last-session-label">Plan (${prog.loggedCount}/${prog.totalPlanned}):</span>
              <span>Next</span>
              <span class="mini-badge ${nsMeta.badgeClass}">${nsMeta.short}${blockPos}</span>
              ${nsRepText ? `<span class="tpl-rep-pill">${escapeHtml(nsRepText)}</span>` : ''}
            </div>
          `;
        } else {
          planProgressHtml = `
            <div class="plan-step-line plan-step-done">
              ✓ Planned sets complete (${prog.loggedCount}/${prog.totalPlanned})
            </div>
          `;
        }
      }
    }

    if (matching.length === 0) {
      if (coachBoxHtml || planProgressHtml || tplTargetMeta) {
        lastSessionHint.innerHTML = `
          ${coachBoxHtml}
          ${planProgressHtml}
          ${tplTargetMeta ? `<div class="last-session-line"><span class="last-session-label">Template:</span>${tplTargetMeta}</div>` : ''}
        `;
        lastSessionHint.classList.remove('hidden');
        return;
      }
      lastSessionHint.classList.add('hidden');
      lastSessionHint.innerHTML = '';
      return;
    }

    const todayKey = getTodayKey();
    const prevDays = matching.filter((s) => s.date < todayKey);
    const isPrevDay = prevDays.length > 0;
    const pool = isPrevDay ? prevDays : matching;
    const targetDate = pool.reduce((max, s) => (s.date > max ? s.date : max), pool[0].date);
    const sessionSets = pool
      .filter((s) => s.date === targetDate)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

    const chipsHtml = sessionSets
      .slice(0, 6)
      .map((s) => {
        const st = s.setType === 'top' || s.setType === 'backoff' ? s.setType : 'normal';
        const tagHtml =
          st === 'top'
            ? '<span class="last-set-chip-tag">Top</span>'
            : st === 'backoff'
              ? '<span class="last-set-chip-tag">BO</span>'
              : '';
        return `<span class="last-set-chip chip-${st}">${tagHtml}<span>${formatWeight(s.weight)}${escapeHtml(s.unit || 'kg')} × ${formatRepsCompact(s.reps, getSetPartialReps(s))}</span></span>`;
      })
      .join('');
    const moreHtml =
      sessionSets.length > 6
        ? `<span class="last-set-more">+${sessionSets.length - 6} more</span>`
        : '';

    const remarks = sessionSets.map((s) => (s.remark || '').trim()).filter(Boolean);
    const latestRemark = remarks.length > 0 ? remarks[remarks.length - 1] : '';

    let overloadHtml = '';
    if (isPrevDay) {
      const rec = computeOverloadRecommendation(key, sessionSets);
      if (rec) {
        const hitHtml = rec.hitOverloadToday
          ? '<div class="overload-hit-badge">✓ Progressive Overload hit today!</div>'
          : '';
        overloadHtml = `
          ${hitHtml}
          <div class="overload-box">
            <div class="overload-info">
              <span class="overload-label">Target · ${escapeHtml(rec.label)}</span>
              <div class="overload-metric-row">
                <span class="overload-metric">${formatWeight(rec.weight)} ${escapeHtml(rec.unit)} × ${rec.reps}</span>
                <span class="overload-delta-pill">${escapeHtml(rec.deltaLabel)}</span>
              </div>
            </div>
            <button type="button" class="overload-apply-btn" data-apply-weight="${formatWeight(rec.weight)}" data-apply-reps="${rec.reps}">Apply</button>
          </div>
        `;
      }
    }

    const labelText = isPrevDay ? `Last (${formatShortDate(targetDate)})` : 'Earlier today';
    lastSessionHint.innerHTML = `
      ${coachBoxHtml}
      ${planProgressHtml}
      <div class="last-session-head"><span class="last-session-label">${labelText}</span></div>
      <div class="last-session-chips">${chipsHtml}${moreHtml}</div>
      ${latestRemark ? `<div class="last-session-note">Note: ${escapeHtml(latestRemark)}</div>` : ''}
      ${overloadHtml}
    `;
    lastSessionHint.classList.remove('hidden');
  }

  function renderBackoffCalculator() {
    if (!backoffCalcBox) return;
    if (selectedSetType !== 'backoff') {
      backoffCalcBox.classList.add('hidden');
      return;
    }

    const workoutKey = workoutInput.value.trim().toLowerCase();
    const todayKey = getTodayKey();
    let baseWeight = 0;
    let refSource = '';

    if (workoutKey) {
      const todayMatching = sets.filter(
        (s) => s.date === todayKey && s.workout.toLowerCase() === workoutKey
      );
      const todayTop = todayMatching.filter((s) => s.setType === 'top');
      if (todayTop.length > 0) {
        baseWeight = Math.max(...todayTop.map((s) => s.weight));
        refSource = `From today's Top Set (${formatWeight(baseWeight)} ${settings.unit})`;
      } else if (todayMatching.length > 0) {
        baseWeight = Math.max(...todayMatching.map((s) => s.weight));
        refSource = `From today's best (${formatWeight(baseWeight)} ${settings.unit})`;
      } else {
        const allTop = sets
          .filter((s) => s.workout.toLowerCase() === workoutKey && s.setType === 'top')
          .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        if (allTop.length > 0) {
          baseWeight = allTop[0].weight;
          refSource = `From last Top Set (${formatWeight(baseWeight)} ${settings.unit})`;
        }
      }
    }

    if (!baseWeight || baseWeight <= 0) {
      const typed = parseFloat(weightInput.value);
      if (Number.isFinite(typed) && typed > 0) {
        baseWeight = typed;
        refSource = `From ${formatWeight(baseWeight)} ${settings.unit}`;
      }
    }

    if (!baseWeight || baseWeight <= 0) {
      backoffCalcBox.classList.add('hidden');
      return;
    }

    // Use fine rounding (0.5, or 0.1 below 10) so lighter weights never collide or round up inaccurately
    const roundStep = baseWeight < 10 ? 0.1 : 0.5;
    const drops = [10, 15, 20];

    backoffRefLabel.textContent = refSource;
    backoffCalcPills.innerHTML = drops
      .map((pct) => {
        const raw = baseWeight * (1 - pct / 100);
        const rounded = Math.max(
          roundStep,
          Math.round(Math.round(raw / roundStep) * roundStep * 100) / 100
        );
        const valText = formatWeight(rounded);
        return `
          <button type="button" class="backoff-pill" data-backoff-weight="${valText}">
            <span class="backoff-pill-pct">-${pct}%</span>
            <span class="backoff-pill-val">${valText} ${escapeHtml(settings.unit)}</span>
          </button>
        `;
      })
      .join('');
    backoffCalcBox.classList.remove('hidden');
  }

  function setEditFormType(type) {
    editSetType = type;
    editTypeControl.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.type === type);
    });
  }

  function updateLogExtrasSummary() {
    if (!logExtrasToggle || !logExtrasSummary) return;
    const parts = [];
    if (selectedRestTime) parts.push(`Rest ${selectedRestTime}`);
    const remarkVal = remarkInput ? remarkInput.value.trim() : '';
    if (remarkVal) parts.push(remarkVal);

    if (parts.length > 0) {
      logExtrasSummary.textContent = parts.join(' · ');
      logExtrasToggle.classList.add('has-values');
    } else {
      logExtrasSummary.textContent = 'Optional';
      logExtrasToggle.classList.remove('has-values');
    }
  }

  function setLogExtrasExpanded(expanded) {
    isLogExtrasExpanded = Boolean(expanded);
    if (logExtrasPanel) {
      logExtrasPanel.classList.toggle('hidden', !isLogExtrasExpanded);
    }
    if (logExtrasToggle) {
      logExtrasToggle.setAttribute('aria-expanded', String(isLogExtrasExpanded));
    }
  }

  function setFormRestTime(val) {
    selectedRestTime = val || '';
    if (restTimePills) {
      restTimePills.querySelectorAll('.opt-pill').forEach((btn) => {
        btn.classList.toggle('selected', btn.dataset.rest === selectedRestTime);
      });
    }
    updateLogExtrasSummary();
  }

  function setEditRestTime(val) {
    editRestTime = val || '';
    if (!editRestTimePills) return;
    editRestTimePills.querySelectorAll('.opt-pill').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.rest === editRestTime);
    });
  }

  function syncRemarkChipHighlights(inputEl, chipsContainer) {
    if (!inputEl || !chipsContainer) return;
    const tokens = inputEl.value
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    chipsContainer.querySelectorAll('[data-remark-tag]').forEach((btn) => {
      const tag = btn.dataset.remarkTag.toLowerCase();
      btn.classList.toggle('selected', tokens.includes(tag));
    });
  }

  function toggleRemarkTag(inputEl, chipsContainer, tag) {
    if (!inputEl || !tag) return;
    let tokens = inputEl.value
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const lowerTag = tag.toLowerCase();
    const existsIdx = tokens.findIndex((t) => t.toLowerCase() === lowerTag);

    if (existsIdx !== -1) {
      tokens.splice(existsIdx, 1);
    } else {
      // If picking an RPE tag, replace any existing RPE tag cleanly
      if (/^rpe\s+\d/i.test(tag)) {
        tokens = tokens.filter((t) => !/^rpe\s+\d/i.test(t));
      }
      tokens.push(tag);
    }

    inputEl.value = tokens.join(', ');
    syncRemarkChipHighlights(inputEl, chipsContainer);
    if (inputEl === remarkInput) updateLogExtrasSummary();
  }

  // --- Rename / Merge Exercise Tool ---
  function getAllKnownExercisesWithCounts() {
    const map = new Map(); // lower -> { name, setCount, tplCount }
    for (const s of sets) {
      const clean = normalizeWorkoutName(s.workout);
      const key = clean.toLowerCase();
      if (!map.has(key)) map.set(key, { name: clean, setCount: 0, tplCount: 0 });
      map.get(key).setCount++;
    }
    for (const tpl of templates) {
      for (const ex of tpl.exercises) {
        const clean = normalizeWorkoutName(typeof ex === 'string' ? ex : ex.name);
        const key = clean.toLowerCase();
        if (!map.has(key)) map.set(key, { name: clean, setCount: 0, tplCount: 0 });
        map.get(key).tplCount++;
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { sensitivity: 'base' })
    );
  }

  function renderMergeTargetSuggestions() {
    const all = getAllKnownExercisesWithCounts();
    const fromKey = (mergeFromSelect.value || '').toLowerCase();
    const query = mergeToInput.value.trim().toLowerCase();

    const targets = all
      .filter((e) => e.name.toLowerCase() !== fromKey)
      .filter((e) => !query || e.name.toLowerCase().includes(query))
      .slice(0, 8);

    mergeTargetChips.innerHTML = targets
      .map(
        (e) =>
          `<button type="button" class="chip ${e.name.toLowerCase() === query ? 'selected' : ''}" data-merge-target="${escapeHtml(e.name)}">${escapeHtml(e.name)}</button>`
      )
      .join('');

    const targetClean = normalizeWorkoutName(mergeToInput.value);
    const fromEntry = all.find((e) => e.name.toLowerCase() === fromKey);
    if (!fromEntry) return;

    if (!targetClean || targetClean.toLowerCase() === fromKey) {
      mergePreviewNote.textContent = `Selected "${fromEntry.name}" (${fromEntry.setCount} sets, ${fromEntry.tplCount} templates). Enter a new name or tap an existing exercise to merge into.`;
      return;
    }

    const existingTarget = all.find((e) => e.name.toLowerCase() === targetClean.toLowerCase());
    if (existingTarget) {
      mergePreviewNote.textContent = `Will MERGE "${fromEntry.name}" (${fromEntry.setCount} sets) into existing "${existingTarget.name}" (${existingTarget.setCount} sets) across history & templates.`;
    } else {
      mergePreviewNote.textContent = `Will RENAME "${fromEntry.name}" → "${targetClean}" across ${fromEntry.setCount} sets & ${fromEntry.tplCount} templates.`;
    }
  }

  function openMergeExerciseModal(preselectName = '') {
    const all = getAllKnownExercisesWithCounts();
    if (all.length === 0) {
      showToast('No exercises to rename yet');
      return;
    }

    backupModal.classList.add('hidden');
    mergeFromSelect.innerHTML = all
      .map(
        (e) =>
          `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)} (${e.setCount} ${e.setCount === 1 ? 'set' : 'sets'})</option>`
      )
      .join('');

    if (preselectName) {
      const matched = all.find((e) => e.name.toLowerCase() === preselectName.toLowerCase());
      if (matched) mergeFromSelect.value = matched.name;
    }

    mergeToInput.value = '';
    renderMergeTargetSuggestions();
    mergeExerciseModal.classList.remove('hidden');
    setTimeout(() => mergeToInput.focus(), 30);
  }

  function closeMergeExerciseModal() {
    mergeExerciseModal.classList.add('hidden');
  }

  function handleMergeExerciseSubmit(e) {
    e.preventDefault();
    const fromName = normalizeWorkoutName(mergeFromSelect.value);
    const toName = normalizeWorkoutName(mergeToInput.value);
    if (!fromName || !toName) {
      showToast('Enter a target exercise name');
      return;
    }
    if (fromName === toName) {
      showToast('Name is unchanged');
      return;
    }

    const fromKey = fromName.toLowerCase();
    let updatedSets = 0;
    for (const s of sets) {
      if (s.workout.toLowerCase() === fromKey) {
        s.workout = toName;
        updatedSets++;
      }
    }
    if (updatedSets > 0) saveSets();

    let updatedTemplates = 0;
    for (const tpl of templates) {
      const hadMatch = tpl.exercises.some((ex) => ex.name.toLowerCase() === fromKey);
      if (hadMatch) {
        tpl.exercises = normalizeExerciseList(
          tpl.exercises.map((ex) =>
            ex.name.toLowerCase() === fromKey ? { ...ex, name: toName } : ex
          )
        );
        updatedTemplates++;
      }
    }
    if (updatedTemplates > 0) saveTemplates();

    if (activePlan && Array.isArray(activePlan.exercises)) {
      const hadActive = activePlan.exercises.some((ex) => ex.name.toLowerCase() === fromKey);
      if (hadActive) {
        activePlan.exercises = normalizeExerciseList(
          activePlan.exercises.map((ex) =>
            ex.name.toLowerCase() === fromKey ? { ...ex, name: toName } : ex
          )
        );
        activePlan.manualDone = activePlan.manualDone.map((k) =>
          k === fromKey ? toName.toLowerCase() : k
        );
        if (activePlan.activeIndex >= activePlan.exercises.length) {
          activePlan.activeIndex = 0;
        }
        saveActivePlan();
      }
    }

    if (workoutInput.value.trim().toLowerCase() === fromKey) {
      workoutInput.value = toName;
    }

    closeMergeExerciseModal();
    if (activeTab === 'progress') {
      progressWorkoutSelect.value = toName;
    }
    refreshActiveView();
    showToast(`Merged ${updatedSets} sets → ${toName}`);
  }

  function updateClearWorkoutBtn() {
    const val = workoutInput.value.trim();
    const isEmpty = val.length === 0;
    clearWorkoutBtn.classList.toggle('hidden', isEmpty);
    if (swapWorkoutBtn) {
      swapWorkoutBtn.classList.toggle('hidden', isEmpty);
      if (!isEmpty) {
        const grp = findAlternativeGroup(val);
        swapWorkoutBtn.textContent = grp ? `⇄ Swap · ${grp.label}` : '⇄ Swap';
      }
    }
  }

  function prefillFromWorkout(workoutName) {
    userClearedWorkout = false;
    workoutInput.value = workoutName;
    updateClearWorkoutBtn();

    // Find most recent set of this workout to prefill weight & reps conveniently
    const recent = [...sets]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .find((s) => s.workout.toLowerCase() === workoutName.toLowerCase());

    if (recent) {
      weightInput.value = formatWeight(recent.weight);
      repsInput.value = String(recent.reps);
    }
    if (partialRepsInput) partialRepsInput.value = '';
    syncWeightSignUI(weightInput, weightSignBtn);
    syncPartialRepsBarUI();

    renderWorkoutSuggestions();
    renderLastSessionHint();
    renderBackoffCalculator();
    weightInput.focus();
  }

  function renderWorkoutSuggestions() {
    const query = workoutInput.value.trim().toLowerCase();
    const recentWorkouts = getUniqueWorkouts();
    const filtered = query
      ? recentWorkouts.filter((w) => w.toLowerCase().includes(query)).slice(0, 8)
      : recentWorkouts.slice(0, 8);

    if (filtered.length === 0) {
      workoutSuggestions.innerHTML = '';
      return;
    }

    workoutSuggestions.innerHTML = filtered
      .map((name) => {
        const isSelected = name.toLowerCase() === query;
        return `<button type="button" class="chip ${isSelected ? 'selected' : ''}" data-workout="${escapeHtml(name)}">${escapeHtml(name)}</button>`;
      })
      .join('');
  }

  // --- Rendering Shared Set Rows ---
  function renderSetRowHtml(set, indexNumber, prIds = null) {
    const meta = SET_TYPE_META[set.setType] || SET_TYPE_META.normal;
    const unit = set.unit || 'kg';
    const isPR = Boolean(prIds && prIds.has(set.id));
    const prHtml = isPR ? '<span class="badge badge-pr">🏆 PR</span>' : '';
    const partialCount = getSetPartialReps(set);
    const partialHtml =
      partialCount > 0
        ? `<span class="set-partial-tag">+${partialCount} partial</span>`
        : '';
    const restHtml = set.restTime
      ? `<span class="set-rest-tag">Rest ${escapeHtml(set.restTime)}</span>`
      : '';
    const remarkHtml = set.remark
      ? `<div class="set-remark">${escapeHtml(set.remark)}</div>`
      : '';

    return `
      <div class="set-row" data-set-id="${escapeHtml(set.id)}">
        <div class="set-left">
          <span class="set-index">${indexNumber}</span>
          <div class="set-main">
            <div class="set-metrics">
              <span class="set-weight">${formatWeight(set.weight)} ${escapeHtml(unit)}</span>
              <span class="set-x">×</span>
              <span class="set-reps">${set.reps} ${set.reps === 1 ? 'rep' : 'reps'}</span>
              ${partialHtml}
              ${restHtml}
            </div>
            ${remarkHtml}
          </div>
        </div>
        <div class="set-right">
          <div class="set-right-badges">
            ${prHtml}
            <span class="badge ${meta.badgeClass}">${meta.short}</span>
          </div>
          <span class="set-time">${formatTime(set.createdAt)}</span>
        </div>
      </div>
    `;
  }

  function groupSetsByWorkout(setList) {
    const groups = [];
    const map = new Map();

    // Sort chronologically ascending within a day so Set 1, Set 2, Set 3 read naturally
    const chronological = [...setList].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );

    for (const s of chronological) {
      const key = s.workout.toLowerCase();
      if (!map.has(key)) {
        const group = { name: s.workout, sets: [] };
        map.set(key, group);
        groups.push(group);
      }
      map.get(key).sets.push(s);
    }

    // Show the most recently worked exercise at the top for quick viewing
    groups.reverse();
    return groups;
  }

  // --- Active Plan / Exercise-Level Follow Logic ---
  function getLatestSetForWorkout(workoutName, preferredType = null) {
    const key = workoutName.toLowerCase();
    const sorted = [...sets]
      .filter((s) => s.workout.toLowerCase() === key)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (preferredType) {
      const typed = sorted.find((s) => (s.setType || 'normal') === preferredType);
      if (typed) return typed;
    }
    return sorted[0];
  }

  function getLastSessionReference(workoutName) {
    const key = workoutName.toLowerCase();
    const todayKey = getTodayKey();
    const matching = sets.filter((s) => s.workout.toLowerCase() === key);
    if (matching.length === 0) return null;

    // Prefer most recent previous day; fall back to today if only logged today
    const prevDays = matching.filter((s) => s.date !== todayKey);
    const pool = prevDays.length > 0 ? prevDays : matching;
    const latestDate = pool.reduce((max, s) => (s.date > max ? s.date : max), pool[0].date);
    const daySets = pool.filter((s) => s.date === latestDate);

    // Highlight best top set, or heaviest set from that session
    const topSets = daySets.filter((s) => s.setType === 'top');
    const highlight = (topSets.length > 0 ? topSets : daySets).reduce((best, cur) =>
      cur.weight > best.weight ? cur : best
    );
    return {
      set: highlight,
      totalSets: daySets.length
    };
  }

  function getTodaySetCountForWorkout(workoutName) {
    const todayKey = getTodayKey();
    const key = workoutName.toLowerCase();
    return sets.filter((s) => s.date === todayKey && s.workout.toLowerCase() === key).length;
  }

  function selectPlanExercise(index, shouldFocus = false) {
    if (!activePlan || !activePlan.exercises[index]) return;
    userClearedWorkout = false;
    activePlan.activeIndex = index;
    saveActivePlan();

    const entry = activePlan.exercises[index];
    const workoutName = entry.name;
    workoutInput.value = workoutName;
    workoutInput.classList.remove('input-prefilled-flash');
    void workoutInput.offsetWidth;
    workoutInput.classList.add('input-prefilled-flash');
    remarkInput.value = '';
    syncRemarkChipHighlights(remarkInput, remarkQuickChips);
    updateLogExtrasSummary();

    const planProg = getExercisePlanProgress(entry);
    const plannedNextType =
      planProg && planProg.nextSlot ? planProg.nextSlot.setType : entry.setType || null;

    const recent =
      (plannedNextType && getLatestSetForWorkout(workoutName, plannedNextType)) ||
      getLatestSetForWorkout(workoutName);
    if (recent) {
      weightInput.value = formatWeight(recent.weight);
      repsInput.value = String(recent.reps);
      if (recent.unit && recent.unit !== settings.unit) {
        settings.unit = recent.unit === 'lb' ? 'lb' : 'kg';
        saveSettings();
        applyUnitUI();
      }
    } else {
      weightInput.value = '';
      const targetBlock = planProg && planProg.nextSlot ? planProg.nextSlot.block : entry;
      repsInput.value = targetBlock && targetBlock.repMin !== null ? String(targetBlock.repMin) : '';
    }
    if (partialRepsInput) partialRepsInput.value = '';
    syncWeightSignUI(weightInput, weightSignBtn);
    syncPartialRepsBarUI();

    // Apply the next planned set type (or template default / recent type)
    setFormType(plannedNextType || (recent && recent.setType) || 'normal');

    updateClearWorkoutBtn();
    renderWorkoutSuggestions();
    renderActivePlan();
    renderLastSessionHint();
    renderBackoffCalculator();

    if (shouldFocus) {
      weightInput.focus();
    }
  }

  function startFollowingWorkout(name, exercisesList, colorId) {
    const exercises = normalizeExerciseList(exercisesList);
    if (exercises.length === 0) {
      showToast('No exercises to follow');
      return;
    }

    const resolvedColor = colorId
      ? getColorMeta(colorId).id
      : getColorForWorkoutDayName(name).id;

    activePlan = {
      name,
      color: resolvedColor,
      exercises,
      startedDate: getTodayKey(),
      activeIndex: 0,
      manualDone: []
    };
    isActivePlanCollapsed = false;
    userClearedWorkout = false;
    saveActivePlan();

    // Protect today's workout label if sets were already logged/finished under another routine
    // (e.g. finished Pull 1 today and queueing Push 1 for tomorrow)
    const todayKey = getTodayKey();
    const hasTodaySets = sets.some((s) => s.date === todayKey);
    const existingTodayLabel = (dayNames[todayKey] || '').trim();
    const todayAlreadyFinished = Boolean(checkins[todayKey] && checkins[todayKey].workoutEndedAt);
    const keepExistingTodayLabel = Boolean(
      (hasTodaySets &&
        existingTodayLabel &&
        normalizeRoutineKey(existingTodayLabel) !== normalizeRoutineKey(name)) ||
        (todayAlreadyFinished && existingTodayLabel)
    );

    if (!keepExistingTodayLabel && dayNames[todayKey] !== name) {
      dayNames[todayKey] = name;
      saveDayNames();
    }
    if (todayDayPicker) {
      todayDayPicker.classList.add('hidden');
      if (todayDayNamePill) todayDayNamePill.setAttribute('aria-expanded', 'false');
    }

    // Pre-populate the first exercise immediately before switching to Log tab
    workoutInput.value = exercises[0].name;
    switchTab('log');
    // Always start with the FIRST exercise in the workout routine (weight, reps, set type & target)
    selectPlanExercise(0, false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(
      keepExistingTodayLabel
        ? `Queued "${name}" · Kept today as "${existingTodayLabel}"`
        : `Following "${name}" · Start: ${exercises[0].name}`
    );
  }

  function startFollowingDate(dateKey) {
    const daySets = sets
      .filter((s) => s.date === dateKey)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    if (daySets.length === 0) return;
    const planName = dayNames[dateKey] || formatDisplayDate(dateKey);
    const matchedColor = getColorForWorkoutDayName(dayNames[dateKey]).id;
    startFollowingWorkout(planName, daySets, matchedColor);
  }

  function exitActivePlan() {
    const exitedName = activePlan ? activePlan.name : '';
    activePlan = null;
    isActivePlanCollapsed = false;
    saveActivePlan();

    // If no sets were logged today and today's label came from this exited routine, clear it cleanly
    const todayKey = getTodayKey();
    const hasTodaySets = sets.some((s) => s.date === todayKey);
    if (
      !hasTodaySets &&
      exitedName &&
      dayNames[todayKey] &&
      dayNames[todayKey].toLowerCase() === exitedName.toLowerCase()
    ) {
      delete dayNames[todayKey];
      saveDayNames();
    }

    renderLogView();
    showToast('Exited routine');
  }

  function updateFinishDurationPreview() {
    if (!finishDurationPreview || !finishEndDateInput || !finishEndTimeInput) return;
    const todayKey = getTodayKey();
    const todaySets = sets.filter((s) => s.date === todayKey);
    const endDate = finishEndDateInput.value || todayKey;
    const endTime = finishEndTimeInput.value || formatLocalTimeHHMM();

    const times = todaySets
      .map((s) => new Date(s.createdAt).getTime())
      .filter((t) => Number.isFinite(t));

    const parts = [];
    if (times.length > 0) {
      const firstDate = new Date(Math.min(...times));
      const startTimeStr = formatLocalTimeHHMM(firstDate);
      const effectiveStartTs =
        endDate < todayKey
          ? new Date(shiftIsoToDateKey(firstDate.toISOString(), endDate)).getTime()
          : firstDate.getTime();
      const endTs = new Date(combineDateAndTimeIso(endDate, endTime)).getTime();

      if (Number.isFinite(endTs) && endTs >= effectiveStartTs) {
        const mins = Math.max(0, Math.round((endTs - effectiveStartTs) / 60000));
        parts.push(`Duration: ${formatDurationLabel(mins)} (${startTimeStr} → ${endTime})`);
      } else {
        parts.push(`End: ${endDate} ${endTime}`);
      }
    } else {
      parts.push(`End: ${endDate} ${endTime}`);
    }

    if (endDate < todayKey) {
      parts.push(`Today's ${todaySets.length} ${todaySets.length === 1 ? 'set' : 'sets'} will be saved under ${endDate}.`);
    } else if (endDate > todayKey) {
      parts.push(`Saved as ended on ${endDate} at ${endTime}.`);
    }

    finishDurationPreview.textContent = parts.join(' · ');
  }

  function openFinishWorkoutModal() {
    if (!finishWorkoutModal) {
      finishTodayWorkout();
      return;
    }
    const todayKey = getTodayKey();
    const todaySets = sets.filter((s) => s.date === todayKey);
    const todayName = dayNames[todayKey] || (activePlan ? activePlan.name : '');
    const ci = checkins[todayKey];

    const times = todaySets
      .map((s) => new Date(s.createdAt).getTime())
      .filter((t) => Number.isFinite(t));
    const startLabel =
      times.length > 0 ? ` · Started ${formatLocalTimeHHMM(new Date(Math.min(...times)))}` : '';

    if (finishModalSubtitle) {
      const titlePrefix = todayName ? `${todayName} · ` : '';
      finishModalSubtitle.textContent = `${titlePrefix}${todaySets.length} ${todaySets.length === 1 ? 'set' : 'sets'}${startLabel}`;
    }

    if (finishEndDateInput) {
      finishEndDateInput.value = (ci && ci.workoutEndDate) || todayKey;
    }
    if (finishEndTimeInput) {
      finishEndTimeInput.value = formatLocalTimeHHMM(new Date());
    }
    updateFinishDurationPreview();
    finishWorkoutModal.classList.remove('hidden');
  }

  function closeFinishWorkoutModal() {
    if (finishWorkoutModal) finishWorkoutModal.classList.add('hidden');
  }

  function finishTodayWorkout(endDate = getTodayKey(), endTime = formatLocalTimeHHMM()) {
    const todayKey = getTodayKey();
    const cleanEndDate = /^\d{4}-\d{2}-\d{2}$/.test(String(endDate || '')) ? endDate : todayKey;
    const cleanEndTime = /^\d{2}:\d{2}$/.test(String(endTime || '')) ? endTime : formatLocalTimeHHMM();

    let targetDateKey = todayKey;

    // If user backdated the End Date, move today's logged sets & routine label to that date
    if (cleanEndDate < todayKey) {
      let moved = 0;
      for (const s of sets) {
        if (s.date === todayKey) {
          s.date = cleanEndDate;
          s.createdAt = shiftIsoToDateKey(s.createdAt, cleanEndDate);
          moved++;
        }
      }
      if (moved > 0) saveSets();

      if (dayNames[todayKey]) {
        if (!dayNames[cleanEndDate]) dayNames[cleanEndDate] = dayNames[todayKey];
        delete dayNames[todayKey];
        saveDayNames();
      }
      targetDateKey = cleanEndDate;
    }

    const ci = getOrCreateCheckin(targetDateKey);
    ci.workoutEndDate = cleanEndDate;
    ci.workoutEndTime = cleanEndTime;
    ci.workoutEndedAt = combineDateAndTimeIso(cleanEndDate, cleanEndTime);
    saveCheckins();

    if (activePlan) {
      activePlan = null;
      isActivePlanCollapsed = false;
      saveActivePlan();
    }

    userClearedWorkout = false;
    workoutInput.value = '';
    weightInput.value = '';
    repsInput.value = '';
    if (partialRepsInput) partialRepsInput.value = '';
    remarkInput.value = '';
    setFormRestTime('');
    syncWeightSignUI(weightInput, weightSignBtn);
    syncPartialRepsBarUI();
    syncRemarkChipHighlights(remarkInput, remarkQuickChips);
    updateLogExtrasSummary();
    closeFinishWorkoutModal();

    reviewScope = 'day';
    reviewDateKey = targetDateKey;
    switchTab('review');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Workout finished (${cleanEndDate} ${cleanEndTime})!`);
  }

  function toggleManualExerciseDone(workoutName) {
    if (!activePlan) return;
    const key = workoutName.toLowerCase();
    const exists = activePlan.manualDone.includes(key);
    if (exists) {
      activePlan.manualDone = activePlan.manualDone.filter((k) => k !== key);
    } else {
      activePlan.manualDone.push(key);
    }
    saveActivePlan();
    renderActivePlan();
  }

  function getNextUnfinishedExerciseIndex() {
    if (!activePlan) return -1;
    const isDone = (ex) => {
      const prog = getExercisePlanProgress(ex);
      const completedBySets = prog ? prog.isComplete : getTodaySetCountForWorkout(ex.name) > 0;
      return completedBySets || activePlan.manualDone.includes(ex.name.toLowerCase());
    };

    for (let i = activePlan.activeIndex + 1; i < activePlan.exercises.length; i++) {
      if (!isDone(activePlan.exercises[i])) return i;
    }
    for (let i = 0; i < activePlan.exercises.length; i++) {
      if (i !== activePlan.activeIndex && !isDone(activePlan.exercises[i])) return i;
    }
    return -1;
  }

  function renderActivePlan() {
    if (!activePlan || !Array.isArray(activePlan.exercises) || activePlan.exercises.length === 0) {
      activePlanCard.classList.add('hidden');
      return;
    }

    activePlanCard.classList.remove('hidden');
    const planColor = getColorMeta(activePlan.color);
    activePlanCard.style.setProperty('--tpl-color', planColor.hex);
    activePlanCard.style.setProperty('--tpl-bg', planColor.bg);
    activePlanCard.style.setProperty('--tpl-border', planColor.border);
    activePlanName.textContent = activePlan.name;

    if (activePlanCoachBanner) {
      const routineCoach = findCoachRoutineSummary(activePlan.name);
      if (routineCoach && routineCoach.summary) {
        activePlanCoachBanner.innerHTML = `
          <span>✨ <strong>Gemini Coach:</strong> ${escapeHtml(routineCoach.summary)}</span>
          <button type="button" class="coach-dismiss-btn" data-dismiss-coach-routine="${escapeHtml(routineCoach.key)}" aria-label="Dismiss coach note">✕</button>
        `;
        activePlanCoachBanner.classList.remove('hidden');
      } else {
        activePlanCoachBanner.classList.add('hidden');
        activePlanCoachBanner.innerHTML = '';
      }
    }

    const currentTyped = workoutInput.value.trim().toLowerCase();
    let doneCount = 0;

    activePlanList.innerHTML = activePlan.exercises
      .map((ex, idx) => {
        const exName = ex.name;
        const prog = getExercisePlanProgress(ex);
        const todayCount = prog ? prog.loggedCount : getTodaySetCountForWorkout(exName);
        const manual = activePlan.manualDone.includes(exName.toLowerCase());
        const isDone = (prog ? prog.isComplete : todayCount > 0) || manual;
        if (isDone) doneCount++;

        const isCurrent =
          currentTyped === exName.toLowerCase() ||
          (!currentTyped && idx === activePlan.activeIndex);

        const ref = getLastSessionReference(exName);
        let refText = 'No previous record';
        if (ref) {
          const typeTag = ref.set.setType === 'top' ? ' Top' : '';
          refText = `Last: ${formatWeight(ref.set.weight)} ${escapeHtml(ref.set.unit || 'kg')} × ${formatRepsCompact(ref.set.reps, getSetPartialReps(ref.set))}${typeTag} (${ref.totalSets} ${ref.totalSets === 1 ? 'set' : 'sets'})`;
        }

        let countLabel;
        let countClass = '';
        if (prog && prog.hasExplicitPlan) {
          countLabel = `${todayCount} / ${prog.totalPlanned}`;
          if (todayCount >= prog.totalPlanned) countClass = 'has-sets';
          else if (todayCount > 0) countClass = 'in-progress';
        } else {
          countLabel =
            todayCount > 0 ? `${todayCount} ${todayCount === 1 ? 'set' : 'sets'}` : '0 sets';
          if (todayCount > 0) countClass = 'has-sets';
        }
        const targetMetaHtml = renderExerciseTargetMetaHtml(ex);

        const swappedHtml = ex.swappedFrom
          ? `<div class="plan-swapped-tag">⇄ Swapped from ${escapeHtml(ex.swappedFrom)}</div>`
          : '';
        const rowCoach = findCoachAdviceForExercise(exName);
        const rowCoachShort = rowCoach ? formatCoachExerciseShortSummary(rowCoach) : '';
        const rowCoachHtml = rowCoachShort
          ? `<div class="plan-coach-hint">✨ Coach: ${escapeHtml(rowCoachShort)}</div>`
          : '';

        return `
          <div class="plan-row ${isDone ? 'done' : ''} ${isCurrent ? 'current' : ''}" data-plan-index="${idx}">
            <div class="plan-row-left">
              <button type="button" class="plan-check-btn" data-plan-check="${escapeHtml(exName)}" aria-label="Toggle exercise done">${isDone ? '✓' : idx + 1}</button>
              <div class="plan-row-info">
                <div class="plan-row-workout">${escapeHtml(exName)}</div>
                ${swappedHtml}
                ${rowCoachHtml}
                ${targetMetaHtml ? `<div class="plan-row-targets">${targetMetaHtml}</div>` : ''}
                <div class="plan-row-meta">${refText}</div>
              </div>
            </div>
            <div class="plan-row-right">
              <button type="button" class="plan-swap-btn" data-plan-swap="${idx}" title="Alternative moves" aria-label="Swap ${escapeHtml(exName)}">⇄</button>
              <span class="plan-sets-count ${countClass}">${countLabel}</span>
            </div>
          </div>
        `;
      })
      .join('');

    activePlanProgress.textContent = `${doneCount} / ${activePlan.exercises.length}`;

    activePlanCard.classList.toggle('collapsed', isActivePlanCollapsed);
    if (togglePlanCollapseBtn) {
      togglePlanCollapseBtn.textContent = isActivePlanCollapsed ? 'List ▾' : 'Hide ▴';
      togglePlanCollapseBtn.setAttribute('aria-expanded', String(!isActivePlanCollapsed));
    }
    if (activePlanCompact) {
      if (isActivePlanCollapsed) {
        const curEx =
          activePlan.exercises.find((e) => e.name.toLowerCase() === currentTyped) ||
          activePlan.exercises[activePlan.activeIndex] ||
          activePlan.exercises[0];
        const curProg = curEx ? getExercisePlanProgress(curEx) : null;
        const curCountText = curProg && curProg.hasExplicitPlan
          ? `${curProg.loggedCount}/${curProg.totalPlanned} sets`
          : curEx
            ? `${getTodaySetCountForWorkout(curEx.name)} sets`
            : '';
        const pct = Math.round((doneCount / activePlan.exercises.length) * 100);
        activePlanCompact.innerHTML = `
          <div class="plan-compact-top">
            <span class="plan-compact-now"><span class="plan-compact-now-label">Now</span>${escapeHtml(curEx ? curEx.name : activePlan.name)}</span>
            <span class="plan-compact-count">${escapeHtml(curCountText)}</span>
          </div>
          <div class="plan-compact-track"><div class="plan-compact-fill" style="width:${pct}%"></div></div>
        `;
        activePlanCompact.classList.remove('hidden');
      } else {
        activePlanCompact.classList.add('hidden');
      }
    }

    const nextIdx = getNextUnfinishedExerciseIndex();
    if (nextIdx !== -1 && activePlan.exercises[nextIdx]) {
      planNextBar.classList.remove('hidden');
      planNextBtn.textContent = `Next → ${activePlan.exercises[nextIdx].name}`;
      planNextBtn.dataset.planAction = 'next';
      planNextBtn.dataset.nextIndex = String(nextIdx);
      planNextBtn.classList.remove('plan-finish-btn');
    } else if (doneCount === activePlan.exercises.length && activePlan.exercises.length > 0) {
      planNextBar.classList.remove('hidden');
      planNextBtn.textContent = '✓ Finish & Review for Gemini →';
      planNextBtn.dataset.planAction = 'finish-review';
      delete planNextBtn.dataset.nextIndex;
      planNextBtn.classList.add('plan-finish-btn');
    } else {
      planNextBar.classList.add('hidden');
      planNextBtn.classList.remove('plan-finish-btn');
    }
  }

  // --- Name Day & Create / Edit Template Modal ---
  function renderTemplateColorPicker() {
    templateColorPicker.innerHTML = TEMPLATE_COLORS.map((c) => {
      const isSelected = c.id === selectedTemplateColor;
      return `<button type="button" class="color-swatch ${isSelected ? 'selected' : ''}" data-color-id="${c.id}" style="--swatch-color:${c.hex}" aria-label="${c.label}" aria-checked="${isSelected}" role="radio" title="${c.label}"></button>`;
    }).join('');
  }

  function renderTemplateExSuggestions() {
    const addedSet = new Set(pendingTemplateExercises.map((e) => e.name.toLowerCase()));
    const query = templateAddExerciseInput.value.trim().toLowerCase();
    const candidates = getUniqueWorkouts()
      .filter((w) => !addedSet.has(w.toLowerCase()))
      .filter((w) => !query || w.toLowerCase().includes(query))
      .slice(0, 8);

    templateExSuggestions.innerHTML = candidates
      .map(
        (name) =>
          `<button type="button" class="chip" data-tpl-suggest="${escapeHtml(name)}">+ ${escapeHtml(name)}</button>`
      )
      .join('');
  }

  function renderTemplateEditorExercises() {
    const count = pendingTemplateExercises.length;
    const totalSets = pendingTemplateExercises.reduce(
      (sum, ex) => sum + getExercisePlannedTotalSets(ex),
      0
    );
    templateExCountLabel.textContent =
      totalSets > 0
        ? `${count} ${count === 1 ? 'ex' : 'exs'} · ${totalSets} ${totalSets === 1 ? 'set' : 'sets'}`
        : `${count} ${count === 1 ? 'exercise' : 'exercises'}`;

    renderTemplateExSuggestions();

    if (count === 0) {
      templateEditorList.innerHTML =
        '<div class="tpl-editor-empty">Add at least 1 exercise above (in the order you train them).</div>';
      return;
    }

    templateEditorList.innerHTML = pendingTemplateExercises
      .map((ex, idx) => {
        if (!Array.isArray(ex.sets) || ex.sets.length === 0) {
          ex.sets = getEditorBlocksForExercise(ex);
          syncExercisePrimaryFields(ex);
        }
        const blocks = ex.sets;
        const activePresetId = getMatchingPresetId(blocks);

        const blocksHtml = blocks
          .map((b, bIdx) => {
            const meta = SET_TYPE_META[b.type] || SET_TYPE_META.normal;
            const defRep = getDefaultRepRange(b.type);
            return `
              <div class="tpl-block-row">
                <button type="button" class="tpl-block-type-btn type-${b.type}" data-tpl-cycle-type="${idx}:${bIdx}" title="Tap to switch Normal / Top / Backoff">${meta.short} ▾</button>
                <div class="tpl-block-stepper">
                  <button type="button" class="tpl-block-step-btn" data-tpl-count-delta="${idx}:${bIdx}:-1" ${b.count <= 1 ? 'disabled' : ''} aria-label="Decrease sets">−</button>
                  <span class="tpl-block-count">${b.count}</span>
                  <button type="button" class="tpl-block-step-btn" data-tpl-count-delta="${idx}:${bIdx}:1" ${b.count >= 20 ? 'disabled' : ''} aria-label="Increase sets">+</button>
                </div>
                <div class="tpl-rep-range">
                  <input type="number" class="tpl-rep-input" data-tpl-rep-min="${idx}:${bIdx}" inputmode="numeric" min="1" max="999" placeholder="${defRep.repMin}" value="${b.repMin !== null ? b.repMin : ''}" aria-label="Min target reps" />
                  <span>–</span>
                  <input type="number" class="tpl-rep-input" data-tpl-rep-max="${idx}:${bIdx}" inputmode="numeric" min="1" max="999" placeholder="${defRep.repMax}" value="${b.repMax !== null ? b.repMax : ''}" aria-label="Max target reps" />
                </div>
                ${
                  blocks.length > 1
                    ? `<button type="button" class="tpl-block-del-btn" data-tpl-remove-block="${idx}:${bIdx}" aria-label="Remove set block">✕</button>`
                    : ''
                }
              </div>
            `;
          })
          .join('');

        const presetsHtml = SET_PLAN_PRESETS.map(
          (p) =>
            `<button type="button" class="tpl-preset-pill ${activePresetId === p.id ? 'active' : ''}" data-tpl-preset="${idx}:${p.id}" title="${escapeHtml(p.title)}">${p.label}</button>`
        ).join('');

        const altList = Array.isArray(ex.alternatives) ? ex.alternatives : [];
        const altChipsHtml = altList
          .map(
            (altName, aIdx) =>
              `<span class="tpl-alt-chip">${escapeHtml(altName)}<button type="button" class="tpl-alt-chip-del" data-tpl-del-alt="${idx}:${aIdx}" aria-label="Remove alternative">✕</button></span>`
          )
          .join('');

        return `
          <div class="tpl-editor-item">
            <div class="tpl-editor-top">
              <div class="tpl-editor-left">
                <span class="tpl-editor-num">${idx + 1}</span>
                <input
                  type="text"
                  class="tpl-editor-name-input"
                  data-tpl-ex-name="${idx}"
                  value="${escapeHtml(ex.name)}"
                  maxlength="80"
                  enterkeyhint="done"
                  aria-label="Exercise ${idx + 1} name"
                  placeholder="Exercise name"
                />
              </div>
              <div class="tpl-editor-controls">
                <button type="button" class="tpl-ctrl-btn" data-tpl-move-up="${idx}" ${idx === 0 ? 'disabled' : ''} aria-label="Move up">↑</button>
                <button type="button" class="tpl-ctrl-btn" data-tpl-move-down="${idx}" ${idx === count - 1 ? 'disabled' : ''} aria-label="Move down">↓</button>
                <button type="button" class="tpl-ctrl-btn danger" data-tpl-remove="${idx}" aria-label="Remove">✕</button>
              </div>
            </div>
            <div class="tpl-blocks-list">${blocksHtml}</div>
            <div class="tpl-editor-footer">
              <button type="button" class="tpl-add-block-btn" data-tpl-add-block="${idx}" ${blocks.length >= 10 ? 'disabled' : ''}>+ Block</button>
              <div class="tpl-preset-group" role="group" aria-label="Quick set presets">${presetsHtml}</div>
            </div>
            <div class="tpl-alts-row">
              ${altList.length > 0 ? '<span class="tpl-alts-label">Alt:</span>' : ''}
              ${altChipsHtml}
              <button type="button" class="tpl-alt-add-btn" data-tpl-add-alt="${idx}">+ Alt move</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  function addExerciseToPendingTemplate(rawName) {
    const clean = normalizeWorkoutName(rawName);
    if (!clean) return false;
    if (pendingTemplateExercises.some((e) => e.name.toLowerCase() === clean.toLowerCase())) {
      showToast('Already in template');
      return false;
    }
    const defNormal = getDefaultRepRange('normal');
    pendingTemplateExercises.push({
      name: clean,
      setType: 'normal',
      repMin: defNormal.repMin,
      repMax: defNormal.repMax,
      sets: [{ type: 'normal', count: 3, repMin: defNormal.repMin, repMax: defNormal.repMax }]
    });
    templateAddExerciseInput.value = '';
    renderTemplateEditorExercises();
    return true;
  }

  function openCreateTemplateModal() {
    editingTemplateId = null;
    pendingTemplateDateKey = null;
    pendingTemplateExercises = [];
    selectedTemplateColor = getNextAutoColorId();

    saveTemplateTitle.textContent = 'New Template';
    saveTemplateSubmitBtn.textContent = 'Create Template';
    saveToTemplatesRow.classList.add('hidden');
    templateNameInput.value = '';
    templateAddExerciseInput.value = '';

    renderTemplateColorPicker();
    renderTemplateEditorExercises();

    saveTemplateModal.classList.remove('hidden');
    setTimeout(() => {
      templateNameInput.focus();
    }, 30);
  }

  function openSaveTemplateModal(dateKey, sourceSets) {
    const sorted = [...sourceSets].sort(
      (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
    );
    const exercises = normalizeExerciseList(sorted);
    if (exercises.length === 0) {
      showToast('No exercises to save');
      return;
    }

    editingTemplateId = null;
    pendingTemplateDateKey = dateKey;
    pendingTemplateExercises = exercises;

    const existingDayName = dayNames[dateKey] || '';
    const existingTpl = existingDayName
      ? templates.find((t) => t.name.toLowerCase() === existingDayName.toLowerCase())
      : null;

    selectedTemplateColor = existingTpl ? existingTpl.color : getNextAutoColorId();
    templateAddExerciseInput.value = '';
    renderTemplateColorPicker();
    renderTemplateEditorExercises();

    saveTemplateTitle.textContent = 'Name Workout & Save';
    saveTemplateSubmitBtn.textContent = 'Save';
    saveToTemplatesRow.classList.remove('hidden');
    templateNameInput.value = existingDayName;
    saveToTemplatesCheckbox.checked = true;

    saveTemplateModal.classList.remove('hidden');
    setTimeout(() => {
      templateNameInput.focus();
      templateNameInput.select();
    }, 30);
  }

  function openEditTemplateModal(templateId) {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return;

    editingTemplateId = tpl.id;
    pendingTemplateDateKey = null;
    pendingTemplateExercises = tpl.exercises.map((ex) => {
      const cloned = cloneExerciseEntry(ex);
      cloned.sets = getEditorBlocksForExercise(ex);
      syncExercisePrimaryFields(cloned);
      return cloned;
    });
    selectedTemplateColor = getColorMeta(tpl.color).id;
    templateAddExerciseInput.value = '';

    renderTemplateColorPicker();
    renderTemplateEditorExercises();

    saveTemplateTitle.textContent = 'Edit Template';
    saveTemplateSubmitBtn.textContent = 'Save Changes';
    saveToTemplatesRow.classList.add('hidden');
    templateNameInput.value = tpl.name;

    saveTemplateModal.classList.remove('hidden');
    setTimeout(() => {
      templateNameInput.focus();
      templateNameInput.select();
    }, 30);
  }

  function closeSaveTemplateModal() {
    saveTemplateModal.classList.add('hidden');
    editingTemplateId = null;
    pendingTemplateDateKey = null;
    pendingTemplateExercises = [];
    templateAddExerciseInput.value = '';
  }

  function handleSaveTemplateSubmit(e) {
    e.preventDefault();
    const name = normalizeWorkoutName(templateNameInput.value);
    if (!name) {
      templateNameInput.focus();
      showToast('Enter a template name');
      return;
    }

    // Auto-include any text typed in the "Add exercise" box that user didn't tap Add on yet
    if (templateAddExerciseInput.value.trim()) {
      addExerciseToPendingTemplate(templateAddExerciseInput.value);
    }

    const creatingDirectTemplate = !editingTemplateId && !pendingTemplateDateKey;
    const needsExercises = editingTemplateId || creatingDirectTemplate || saveToTemplatesCheckbox.checked;

    if (needsExercises && pendingTemplateExercises.length === 0) {
      templateAddExerciseInput.focus();
      showToast('Add at least 1 exercise');
      return;
    }

    // Validate inline-edited exercise names (no blanks or duplicates)
    if (needsExercises) {
      const seenKeys = new Set();
      for (let i = 0; i < pendingTemplateExercises.length; i++) {
        const cleanEx = normalizeWorkoutName(pendingTemplateExercises[i].name || '');
        if (!cleanEx) {
          const emptyInput = templateEditorList.querySelector(`[data-tpl-ex-name="${i}"]`);
          if (emptyInput) emptyInput.focus();
          showToast(`Exercise #${i + 1} cannot be empty`);
          return;
        }
        const exKey = cleanEx.toLowerCase();
        if (seenKeys.has(exKey)) {
          const dupInput = templateEditorList.querySelector(`[data-tpl-ex-name="${i}"]`);
          if (dupInput) dupInput.focus();
          showToast(`Duplicate exercise: "${cleanEx}"`);
          return;
        }
        seenKeys.add(exKey);
        pendingTemplateExercises[i].name = cleanEx;
      }
    }

    const cleanedExercises = normalizeExerciseList(pendingTemplateExercises);

    // Mode 1: Editing an existing saved template (name, color, and exercises)
    if (editingTemplateId) {
      const tpl = templates.find((t) => t.id === editingTemplateId);
      if (tpl) {
        const oldName = tpl.name;
        tpl.name = name;
        tpl.color = selectedTemplateColor;
        tpl.exercises = cleanedExercises.map(cloneExerciseEntry);
        tpl.updatedAt = new Date().toISOString();
        saveTemplates();

        if (activePlan && activePlan.name.toLowerCase() === oldName.toLowerCase()) {
          activePlan.name = name;
          activePlan.color = selectedTemplateColor;
          activePlan.exercises = cleanedExercises.map(cloneExerciseEntry);
          if (activePlan.activeIndex >= activePlan.exercises.length) {
            activePlan.activeIndex = 0;
          }
          saveActivePlan();
        }
        const todayKey = getTodayKey();
        if (dayNames[todayKey] && dayNames[todayKey].toLowerCase() === oldName.toLowerCase()) {
          dayNames[todayKey] = name;
          saveDayNames();
        }
      }
      closeSaveTemplateModal();
      refreshActiveView();
      showToast(`Updated "${name}"`);
      return;
    }

    // Mode 2: Creating a brand-new template directly from Templates tab
    if (creatingDirectTemplate) {
      const existing = templates.find((t) => t.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        existing.name = name;
        existing.color = selectedTemplateColor;
        existing.exercises = cleanedExercises.map(cloneExerciseEntry);
        existing.createdAt = new Date().toISOString();
      } else {
        templates.unshift({
          id: generateId(),
          name,
          color: selectedTemplateColor,
          createdAt: new Date().toISOString(),
          exercises: cleanedExercises.map(cloneExerciseEntry)
        });
      }
      saveTemplates();
      closeSaveTemplateModal();
      refreshActiveView();
      showToast(`Created template "${name}"`);
      return;
    }

    // Mode 3: Naming a day & optionally saving to Templates
    if (pendingTemplateDateKey) {
      dayNames[pendingTemplateDateKey] = name;
      saveDayNames();
    }

    if (saveToTemplatesCheckbox.checked) {
      const existing = templates.find((t) => t.name.toLowerCase() === name.toLowerCase());
      if (existing) {
        existing.name = name;
        existing.color = selectedTemplateColor;
        existing.exercises = cleanedExercises.map(cloneExerciseEntry);
        existing.createdAt = new Date().toISOString();
      } else {
        templates.unshift({
          id: generateId(),
          name,
          color: selectedTemplateColor,
          createdAt: new Date().toISOString(),
          exercises: cleanedExercises.map(cloneExerciseEntry)
        });
      }
      saveTemplates();
    }

    if (activePlan && pendingTemplateDateKey === getTodayKey()) {
      activePlan.name = name;
      activePlan.color = selectedTemplateColor;
      saveActivePlan();
    }

    closeSaveTemplateModal();
    refreshActiveView();
    showToast(
      saveToTemplatesCheckbox.checked
        ? `Saved "${name}" to Templates`
        : `Named workout "${name}"`
    );
  }

  // --- Import Template (JSON) & Gemini Format Prompt ---
  const ALLOWED_TEMPLATE_COLORS = TEMPLATE_COLORS.map((c) => c.id);

  function buildTemplateGeminiPrompt() {
    return [
      '請把以下訓練課表（或幫我加入／修改動作後的完整課表）輸出成 IronLog App 專用的純 JSON 格式。',
      '請只輸出 JSON 程式碼區塊，不要加任何註解（//）或尾隨逗號（trailing comma）。',
      '',
      '格式規則：',
      '- 單一課表用 `{ ... }`，若一次輸出多個課表請用陣列 `[ { ... }, { ... } ]`',
      '- `name`：課表名稱（必填字串，例如 "Push 1"）',
      '- `color`：選填，僅限 "amber", "blue", "green", "rose", "purple", "teal", "silver"',
      '- `exercises`：動作陣列（必填，同一課表內動作名稱不可重複），每項必須是物件：',
      '  - `name`：動作名稱（必填字串）',
      '  - `sets`：組數規劃陣列（支援混合組別，例如 2 Top + 1 Backoff、1 Top + 1 Backoff、3 Normal），每個區塊包含：',
      '    - `type`：僅限 "top"、"backoff" 或 "normal"',
      '    - `count`：組數（1–20 的正整數）',
      '    - `repMin`：目標最低次數（正整數；預設 top=6、backoff=8、normal=8）',
      '    - `repMax`：目標最高次數（正整數且 >= repMin；預設 top=8、backoff=12、normal=12）',
      '',
      '輸出範例：',
      '```json',
      '{',
      '  "name": "Push 1",',
      '  "color": "amber",',
      '  "exercises": [',
      '    {',
      '      "name": "Chest Press",',
      '      "sets": [',
      '        { "type": "top", "count": 2, "repMin": 6, "repMax": 8 },',
      '        { "type": "backoff", "count": 1, "repMin": 8, "repMax": 12 }',
      '      ]',
      '    },',
      '    {',
      '      "name": "Incline Chest Press",',
      '      "sets": [',
      '        { "type": "top", "count": 1, "repMin": 6, "repMax": 8 },',
      '        { "type": "backoff", "count": 1, "repMin": 8, "repMax": 12 }',
      '      ]',
      '    },',
      '    {',
      '      "name": "Cable Fly",',
      '      "sets": [',
      '        { "type": "normal", "count": 3, "repMin": 8, "repMax": 12 }',
      '      ]',
      '    }',
      '  ]',
      '}',
      '```'
    ].join('\n');
  }

  function validateAndParseTemplateJson(rawText) {
    const trimmed = String(rawText || '').trim();
    if (!trimmed) {
      return { ok: false, error: 'Please paste template JSON first.' };
    }

    // Allow JSON wrapped in ```json ... ``` code fences copied straight from Gemini
    let jsonText = trimmed;
    const fenceMatch = jsonText.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
    if (fenceMatch) {
      jsonText = fenceMatch[1].trim();
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch (err) {
      return {
        ok: false,
        error: `Invalid JSON syntax: ${err && err.message ? err.message : 'Unable to parse JSON'}`
      };
    }

    if (!parsed || typeof parsed !== 'object') {
      return {
        ok: false,
        error: 'Invalid format: JSON must be a template object with "name" and "exercises", or an array of templates.'
      };
    }

    let rawList;
    if (Array.isArray(parsed)) {
      if (parsed.length === 0) {
        return { ok: false, error: 'Invalid format: template array cannot be empty.' };
      }
      rawList = parsed;
    } else if (Object.prototype.hasOwnProperty.call(parsed, 'templates')) {
      if (!Array.isArray(parsed.templates) || parsed.templates.length === 0) {
        return { ok: false, error: 'Invalid format: "templates" must be a non-empty array.' };
      }
      rawList = parsed.templates;
    } else {
      rawList = [parsed];
    }

    const validated = [];
    for (let i = 0; i < rawList.length; i++) {
      const t = rawList[i];
      const tPrefix = rawList.length > 1 ? `Template #${i + 1}` : 'Template';

      if (!t || typeof t !== 'object' || Array.isArray(t)) {
        return { ok: false, error: `${tPrefix}: must be a JSON object with "name" and "exercises".` };
      }

      if (typeof t.name !== 'string' || !normalizeWorkoutName(t.name)) {
        return { ok: false, error: `${tPrefix}: missing valid "name" string.` };
      }
      const cleanName = normalizeWorkoutName(t.name);

      let resolvedColor = null;
      if (t.color !== undefined && t.color !== null && t.color !== '') {
        if (typeof t.color !== 'string') {
          return {
            ok: false,
            error: `Template "${cleanName}": "color" must be a string (${ALLOWED_TEMPLATE_COLORS.join(', ')}).`
          };
        }
        const cLower = t.color.trim().toLowerCase();
        if (!ALLOWED_TEMPLATE_COLORS.includes(cLower)) {
          return {
            ok: false,
            error: `Template "${cleanName}": invalid "color" "${t.color}". Allowed: ${ALLOWED_TEMPLATE_COLORS.join(', ')}.`
          };
        }
        resolvedColor = cLower;
      }

      if (!Array.isArray(t.exercises) || t.exercises.length === 0) {
        return {
          ok: false,
          error: `Template "${cleanName}": "exercises" must be a non-empty array.`
        };
      }

      const validatedExercises = [];
      const seenExKeys = new Set();

      for (let j = 0; j < t.exercises.length; j++) {
        const ex = t.exercises[j];
        const exPrefix = `Template "${cleanName}", Exercise #${j + 1}`;

        if (!ex || typeof ex !== 'object' || Array.isArray(ex)) {
          return {
            ok: false,
            error: `${exPrefix}: must be an object like { "name": "Chest Press", "setType": "top", "repMin": 6, "repMax": 10 }.`
          };
        }

        if (typeof ex.name !== 'string' || !normalizeWorkoutName(ex.name)) {
          return { ok: false, error: `${exPrefix}: missing valid "name" string.` };
        }
        const exName = normalizeWorkoutName(ex.name);
        const exKey = exName.toLowerCase();
        if (seenExKeys.has(exKey)) {
          return {
            ok: false,
            error: `Template "${cleanName}": duplicate exercise "${exName}". Each exercise name should appear once per template.`
          };
        }
        seenExKeys.add(exKey);

        const parseStrictRep = (fieldName, val, scopeLabel) => {
          if (val === undefined || val === null) return { ok: true, value: null };
          if (typeof val !== 'number' || !Number.isInteger(val) || val < 1 || val > 999) {
            return {
              ok: false,
              error: `${scopeLabel}: "${fieldName}" must be an integer between 1 and 999 (or null).`
            };
          }
          return { ok: true, value: val };
        };

        const exScope = `${exPrefix} ("${exName}")`;
        const minRes = parseStrictRep('repMin', ex.repMin, exScope);
        if (!minRes.ok) return minRes;
        const maxRes = parseStrictRep('repMax', ex.repMax, exScope);
        if (!maxRes.ok) return maxRes;

        if (minRes.value !== null && maxRes.value !== null && minRes.value > maxRes.value) {
          return {
            ok: false,
            error: `${exScope}: "repMin" (${minRes.value}) cannot be greater than "repMax" (${maxRes.value}).`
          };
        }

        let setType = 'normal';
        if (ex.setType !== undefined && ex.setType !== null && ex.setType !== '') {
          if (typeof ex.setType !== 'string') {
            return {
              ok: false,
              error: `${exScope}: "setType" must be "normal", "top", or "backoff".`
            };
          }
          const stLower = ex.setType.trim().toLowerCase();
          if (!['normal', 'top', 'backoff'].includes(stLower)) {
            return {
              ok: false,
              error: `${exScope}: invalid "setType" "${ex.setType}". Must be "normal", "top", or "backoff".`
            };
          }
          setType = stLower;
        }

        let validatedSets = [];
        if (ex.sets !== undefined && ex.sets !== null) {
          if (!Array.isArray(ex.sets) || ex.sets.length === 0) {
            return {
              ok: false,
              error: `${exScope}: "sets" must be a non-empty array of set blocks (e.g. [{ "type": "top", "count": 2, "repMin": 6, "repMax": 8 }]).`
            };
          }
          if (ex.sets.length > 10) {
            return {
              ok: false,
              error: `${exScope}: "sets" can have at most 10 blocks.`
            };
          }
          for (let bIdx = 0; bIdx < ex.sets.length; bIdx++) {
            const blk = ex.sets[bIdx];
            const blkScope = `${exScope}, Set Block #${bIdx + 1}`;
            if (!blk || typeof blk !== 'object' || Array.isArray(blk)) {
              return {
                ok: false,
                error: `${blkScope}: must be an object like { "type": "top", "count": 2, "repMin": 6, "repMax": 8 }.`
              };
            }
            const rawType = blk.type !== undefined ? blk.type : blk.setType;
            if (typeof rawType !== 'string' || !rawType.trim()) {
              return {
                ok: false,
                error: `${blkScope}: missing "type" ("normal", "top", or "backoff").`
              };
            }
            const blkType = rawType.trim().toLowerCase();
            if (!['normal', 'top', 'backoff'].includes(blkType)) {
              return {
                ok: false,
                error: `${blkScope}: invalid "type" "${rawType}". Must be "normal", "top", or "backoff".`
              };
            }
            if (
              typeof blk.count !== 'number' ||
              !Number.isInteger(blk.count) ||
              blk.count < 1 ||
              blk.count > 20
            ) {
              return {
                ok: false,
                error: `${blkScope}: "count" must be an integer between 1 and 20.`
              };
            }
            const blkHasNoRepFields =
              blk.repMin === undefined &&
              blk.repMax === undefined &&
              minRes.value === null &&
              maxRes.value === null;
            const blkDefRep = getDefaultRepRange(blkType);
            const bMinRes = parseStrictRep(
              'repMin',
              blkHasNoRepFields
                ? blkDefRep.repMin
                : blk.repMin !== undefined
                  ? blk.repMin
                  : minRes.value,
              blkScope
            );
            if (!bMinRes.ok) return bMinRes;
            const bMaxRes = parseStrictRep(
              'repMax',
              blkHasNoRepFields
                ? blkDefRep.repMax
                : blk.repMax !== undefined
                  ? blk.repMax
                  : maxRes.value,
              blkScope
            );
            if (!bMaxRes.ok) return bMaxRes;
            if (bMinRes.value !== null && bMaxRes.value !== null && bMinRes.value > bMaxRes.value) {
              return {
                ok: false,
                error: `${blkScope}: "repMin" (${bMinRes.value}) cannot be greater than "repMax" (${bMaxRes.value}).`
              };
            }
            validatedSets.push({
              type: blkType,
              count: blk.count,
              repMin: bMinRes.value,
              repMax: bMaxRes.value
            });
          }
        }

        const validatedEx = {
          name: exName,
          setType,
          repMin: minRes.value,
          repMax: maxRes.value,
          sets: validatedSets
        };
        syncExercisePrimaryFields(validatedEx);
        validatedExercises.push(validatedEx);
      }

      validated.push({
        name: cleanName,
        color: resolvedColor,
        exercises: validatedExercises
      });
    }

    return { ok: true, templates: validated };
  }

  function updateImportTemplateLiveStatus() {
    if (!importTemplateTextarea || !importTemplateError || !importTemplatePreview) return;
    const raw = importTemplateTextarea.value.trim();
    if (!raw) {
      importTemplateError.classList.add('hidden');
      importTemplateError.textContent = '';
      importTemplatePreview.classList.add('hidden');
      importTemplatePreview.textContent = '';
      return;
    }

    const res = validateAndParseTemplateJson(raw);
    if (res.ok) {
      importTemplateError.classList.add('hidden');
      importTemplateError.textContent = '';
      const summary = res.templates
        .map((t) => {
          const totalSets = getTemplateTotalPlannedSets(t);
          const setPart = totalSets > 0 ? ` · ${totalSets} sets` : '';
          return `"${t.name}" (${t.exercises.length} ${t.exercises.length === 1 ? 'ex' : 'exs'}${setPart})`;
        })
        .join(', ');
      importTemplatePreview.textContent = `✓ Valid JSON · Ready to import ${res.templates.length} ${res.templates.length === 1 ? 'template' : 'templates'}: ${summary}`;
      importTemplatePreview.classList.remove('hidden');
    } else {
      importTemplatePreview.classList.add('hidden');
      importTemplatePreview.textContent = '';
      importTemplateError.textContent = `Format Error: ${res.error}`;
      importTemplateError.classList.remove('hidden');
    }
  }

  function openImportTemplateModal() {
    if (!importTemplateModal) return;
    importTemplateTextarea.value = '';
    if (importTemplateFileInput) importTemplateFileInput.value = '';
    importTemplateError.classList.add('hidden');
    importTemplateError.textContent = '';
    importTemplatePreview.classList.add('hidden');
    importTemplatePreview.textContent = '';
    if (importTemplateOverwriteCheckbox) importTemplateOverwriteCheckbox.checked = true;
    importTemplateModal.classList.remove('hidden');
    setTimeout(() => importTemplateTextarea.focus(), 30);
  }

  function closeImportTemplateModal() {
    if (importTemplateModal) importTemplateModal.classList.add('hidden');
  }

  function handleImportTemplateSubmit(e) {
    e.preventDefault();
    const res = validateAndParseTemplateJson(importTemplateTextarea.value);
    if (!res.ok) {
      importTemplatePreview.classList.add('hidden');
      importTemplateError.textContent = `Format Error: ${res.error}`;
      importTemplateError.classList.remove('hidden');
      showToast('Invalid template JSON format');
      return;
    }

    const overwrite = importTemplateOverwriteCheckbox ? importTemplateOverwriteCheckbox.checked : true;
    let createdCount = 0;
    let updatedCount = 0;

    for (const incoming of res.templates) {
      const existing = templates.find(
        (t) => t.name.toLowerCase() === incoming.name.toLowerCase()
      );

      if (existing && overwrite) {
        existing.name = incoming.name;
        if (incoming.color) existing.color = incoming.color;
        existing.exercises = incoming.exercises.map(cloneExerciseEntry);
        existing.createdAt = new Date().toISOString();
        updatedCount++;

        if (activePlan && activePlan.name.toLowerCase() === existing.name.toLowerCase()) {
          activePlan.name = existing.name;
          activePlan.color = existing.color;
          activePlan.exercises = existing.exercises.map(cloneExerciseEntry);
          if (activePlan.activeIndex >= activePlan.exercises.length) {
            activePlan.activeIndex = 0;
          }
          saveActivePlan();
        }
      } else {
        let finalName = incoming.name;
        if (existing) {
          let suffix = 2;
          while (templates.some((t) => t.name.toLowerCase() === `${incoming.name} (${suffix})`.toLowerCase())) {
            suffix++;
          }
          finalName = `${incoming.name} (${suffix})`;
        }
        templates.unshift({
          id: generateId(),
          name: finalName,
          color: incoming.color || getNextAutoColorId(),
          createdAt: new Date().toISOString(),
          exercises: incoming.exercises.map(cloneExerciseEntry)
        });
        createdCount++;
      }
    }

    saveTemplates();
    closeImportTemplateModal();
    refreshActiveView();

    const parts = [];
    if (createdCount > 0) parts.push(`${createdCount} imported`);
    if (updatedCount > 0) parts.push(`${updatedCount} updated`);
    showToast(`Templates: ${parts.join(', ')}`);
  }

  async function copyTemplateJsonById(templateId) {
    const tpl = templates.find((t) => t.id === templateId);
    if (!tpl) return;
    const cleanPayload = {
      name: tpl.name,
      color: tpl.color,
      exercises: tpl.exercises.map((ex) => {
        const alts = Array.isArray(ex.alternatives) && ex.alternatives.length > 0 ? ex.alternatives : null;
        if (Array.isArray(ex.sets) && ex.sets.length > 0) {
          const obj = {
            name: ex.name,
            sets: ex.sets.map((b) => ({
              type: b.type || 'normal',
              count: b.count || 1,
              repMin: b.repMin !== undefined ? b.repMin : null,
              repMax: b.repMax !== undefined ? b.repMax : null
            }))
          };
          if (alts) obj.alternatives = alts;
          return obj;
        }
        const obj = {
          name: ex.name,
          setType: ex.setType || 'normal',
          repMin: ex.repMin !== undefined ? ex.repMin : null,
          repMax: ex.repMax !== undefined ? ex.repMax : null
        };
        if (alts) obj.alternatives = alts;
        return obj;
      })
    };
    const ok = await copyTextToClipboard(JSON.stringify(cleanPayload, null, 2));
    showToast(ok ? `Copied "${tpl.name}" JSON` : 'Copy failed');
  }

  // --- Standalone Quick Weigh-In Card, Auto-Prompt Modal & iPhone Calendar Reminder (.ics) ---
  function hasTodayBodyweight() {
    const todayKey = getTodayKey();
    const todayCi = checkins[todayKey];
    return Boolean(
      todayCi &&
        todayCi.bodyweight !== null &&
        todayCi.bodyweight !== undefined &&
        todayCi.bodyweight !== '' &&
        Number.isFinite(Number(todayCi.bodyweight)) &&
        Number(todayCi.bodyweight) > 0
    );
  }

  function closeWeighinPromptModal() {
    if (weighinPromptModal) weighinPromptModal.classList.add('hidden');
  }

  function maybePromptDailyWeighin() {
    if (!weighinPromptModal || isReloadingForUpdate) return;
    const todayKey = getTodayKey();
    if (hasTodayBodyweight()) return;
    if (localStorage.getItem(WEIGHIN_DISMISS_KEY) === todayKey) return;
    if (weighinPromptShownForDate === todayKey) return;

    // Don't interrupt if another modal is currently open
    const anyModalOpen = [editModal, saveTemplateModal, importTemplateModal, swapExerciseModal, coachAdviceModal, finishWorkoutModal, mergeExerciseModal, cloudModal, backupModal].some(
      (m) => m && !m.classList.contains('hidden')
    );
    if (anyModalOpen) return;

    weighinPromptShownForDate = todayKey;
    const prevBw = getPreviousBodyweightEntry(todayKey);
    if (weighinPromptRef) {
      weighinPromptRef.textContent = prevBw
        ? `Last: ${formatWeight(prevBw.weight)} ${prevBw.unit}`
        : '';
    }
    if (weighinPromptInput) {
      weighinPromptInput.value = '';
      weighinPromptInput.placeholder = prevBw ? formatWeight(prevBw.weight) : '0.0';
    }
    weighinPromptModal.classList.remove('hidden');
    setTimeout(() => weighinPromptInput && weighinPromptInput.focus(), 120);
  }

  function renderQuickWeighinCard() {
    if (!quickWeighinCard) return;
    const todayKey = getTodayKey();
    const dismissedDate = localStorage.getItem(WEIGHIN_DISMISS_KEY);
    if (hasTodayBodyweight() || dismissedDate === todayKey) {
      quickWeighinCard.classList.add('hidden');
      return;
    }

    const prevBw = getPreviousBodyweightEntry(todayKey);
    if (quickBwRef) {
      quickBwRef.textContent = prevBw
        ? `· last ${formatWeight(prevBw.weight)} ${prevBw.unit}`
        : `(${settings.unit})`;
    }
    if (quickBwInput) {
      quickBwInput.placeholder = prevBw
        ? `e.g. ${formatWeight(prevBw.weight)} ${settings.unit} (fasted)`
        : `Fasted weight (${settings.unit})`;
    }
    quickWeighinCard.classList.remove('hidden');
  }

  function formatIcsLocalDateTime(dateObj, hhmm) {
    const [hh, mm] = hhmm.split(':').map((n) => String(parseInt(n, 10) || 0).padStart(2, '0'));
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}${m}${d}T${hh}${mm}00`;
  }

  function formatIcsEndDateTime(dateObj, hhmm, addMinutes = 10) {
    const [h, m] = hhmm.split(':').map((n) => parseInt(n, 10) || 0);
    const end = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(), h, m + addMinutes, 0);
    const y = end.getFullYear();
    const mo = String(end.getMonth() + 1).padStart(2, '0');
    const d = String(end.getDate()).padStart(2, '0');
    const eh = String(end.getHours()).padStart(2, '0');
    const em = String(end.getMinutes()).padStart(2, '0');
    return `${y}${mo}${d}T${eh}${em}00`;
  }

  function getNextMatchingDay(allowedWeekdays) {
    const dt = new Date();
    dt.setHours(0, 0, 0, 0);
    for (let i = 0; i < 7; i++) {
      const candidate = new Date(dt);
      candidate.setDate(dt.getDate() + i);
      if (allowedWeekdays.includes(candidate.getDay())) return candidate;
    }
    return dt;
  }

  function exportWeighinReminderIcs() {
    const wdTime = settings.reminderWeekday || '08:05';
    const weTime = settings.reminderWeekend || '11:00';
    const appBaseUrl = `${window.location.origin}${window.location.pathname}?tab=progress&pmode=bodyweight`;

    const nextWeekday = getNextMatchingDay([1, 2, 3, 4, 5]); // Mon-Fri
    const nextWeekend = getNextMatchingDay([0, 6]); // Sat-Sun
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const seq = Math.floor(Date.now() / 1000);

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//IronLog//Weigh-In Reminders//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'X-WR-CALNAME:IronLog Weigh-In',
      'BEGIN:VEVENT',
      'UID:ironlog-weighin-weekday@ironlog.app',
      `SEQUENCE:${seq}`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${formatIcsLocalDateTime(nextWeekday, wdTime)}`,
      `DTEND:${formatIcsEndDateTime(nextWeekday, wdTime, 10)}`,
      'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR',
      'SUMMARY:IronLog · Morning Weigh-In',
      `DESCRIPTION:Weigh in fasted (before food & drink) and log in IronLog.\\n${appBaseUrl}`,
      `URL:${appBaseUrl}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Time for your fasted morning weigh-in!',
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
      'BEGIN:VEVENT',
      'UID:ironlog-weighin-weekend@ironlog.app',
      `SEQUENCE:${seq}`,
      `DTSTAMP:${nowStamp}`,
      `DTSTART:${formatIcsLocalDateTime(nextWeekend, weTime)}`,
      `DTEND:${formatIcsEndDateTime(nextWeekend, weTime, 10)}`,
      'RRULE:FREQ=WEEKLY;BYDAY=SA,SU',
      'SUMMARY:IronLog · Morning Weigh-In',
      `DESCRIPTION:Weigh in fasted (before food & drink) and log in IronLog.\\n${appBaseUrl}`,
      `URL:${appBaseUrl}`,
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'DESCRIPTION:Time for your fasted morning weigh-in!',
      'TRIGGER:PT0M',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ];

    const blob = new Blob([lines.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ironlog-weighin-reminders.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`Reminder file ready (${wdTime} / ${weTime})`);
  }

  function setTodayDayLabel(newName) {
    const todayKey = getTodayKey();
    const clean = normalizeWorkoutName(String(newName || ''));
    if (clean) {
      dayNames[todayKey] = clean;
    } else {
      delete dayNames[todayKey];
    }
    saveDayNames();
    renderLogView();
  }

  function renderTodayDayPicker() {
    if (!todayDayPicker || todayDayPicker.classList.contains('hidden')) return;
    const todayKey = getTodayKey();
    const currentName = (dayNames[todayKey] || '').trim();
    const currentKey = currentName.toLowerCase();

    if (todayDayClearBtn) {
      todayDayClearBtn.classList.toggle('hidden', !currentName);
    }

    if (todayDayTemplateChips) {
      if (templates.length === 0) {
        todayDayTemplateChips.innerHTML =
          '<span class="section-meta">No saved templates yet — enter a custom name below.</span>';
      } else {
        todayDayTemplateChips.innerHTML = templates
          .map((tpl) => {
            const c = getColorMeta(tpl.color);
            const isSelected = tpl.name.toLowerCase() === currentKey;
            return `
              <button
                type="button"
                class="chip today-tpl-chip ${isSelected ? 'selected' : ''}"
                data-today-tpl-id="${escapeHtml(tpl.id)}"
                style="--tpl-color:${c.hex};--tpl-bg:${c.bg};--tpl-border:${c.border};"
              >
                <span class="today-tpl-dot"></span>${escapeHtml(tpl.name)}
              </button>
            `;
          })
          .join('');
      }
    }

    if (todayDayFollowBtn) {
      const matchedTpl = currentKey
        ? templates.find((t) => t.name.toLowerCase() === currentKey)
        : null;
      const alreadyFollowing = Boolean(
        matchedTpl && activePlan && activePlan.name.toLowerCase() === matchedTpl.name.toLowerCase()
      );
      if (matchedTpl && !alreadyFollowing) {
        todayDayFollowBtn.textContent = `Follow "${matchedTpl.name}" Checklist →`;
        todayDayFollowBtn.dataset.followTplId = matchedTpl.id;
        todayDayFollowBtn.classList.remove('hidden');
      } else {
        todayDayFollowBtn.classList.add('hidden');
        delete todayDayFollowBtn.dataset.followTplId;
      }
    }
  }

  function toggleTodayDayPicker(forceOpen = null) {
    if (!todayDayPicker) return;
    const isCurrentlyHidden = todayDayPicker.classList.contains('hidden');
    const shouldOpen = forceOpen === null ? isCurrentlyHidden : Boolean(forceOpen);
    todayDayPicker.classList.toggle('hidden', !shouldOpen);
    if (todayDayNamePill) {
      todayDayNamePill.setAttribute('aria-expanded', String(shouldOpen));
    }
    if (shouldOpen) {
      if (todayDayCustomInput) {
        todayDayCustomInput.value = dayNames[getTodayKey()] || '';
      }
      renderTodayDayPicker();
    }
  }

  // --- TAB 1: LOG VIEW ---
  function renderLogView() {
    // Auto-fill active/first exercise into Workout Name when following a routine (e.g. on reopen/reload)
    if (
      activePlan &&
      Array.isArray(activePlan.exercises) &&
      activePlan.exercises.length > 0 &&
      !workoutInput.value.trim() &&
      !userClearedWorkout &&
      !isAutoSelectingPlan
    ) {
      const targetIdx =
        Number.isInteger(activePlan.activeIndex) &&
        activePlan.activeIndex >= 0 &&
        activePlan.activeIndex < activePlan.exercises.length
          ? activePlan.activeIndex
          : 0;
      isAutoSelectingPlan = true;
      try {
        selectPlanExercise(targetIdx, false);
      } finally {
        isAutoSelectingPlan = false;
      }
    }

    renderQuickWeighinCard();
    renderActivePlan();
    renderWorkoutSuggestions();
    updateClearWorkoutBtn();
    renderLastSessionHint();
    renderBackoffCalculator();

    const todayKey = getTodayKey();
    const todaySets = sets.filter((s) => s.date === todayKey);

    const todayName = dayNames[todayKey];
    if (todayName) {
      const pillColor = getColorForWorkoutDayName(todayName);
      todayDayNamePill.textContent = `${todayName} ▾`;
      todayDayNamePill.style.setProperty('--tpl-color', pillColor.hex);
      todayDayNamePill.style.setProperty('--tpl-bg', pillColor.bg);
      todayDayNamePill.style.setProperty('--tpl-border', pillColor.border);
      todayDayNamePill.classList.remove('empty', 'hidden');
    } else {
      todayDayNamePill.textContent = '+ Label';
      todayDayNamePill.style.removeProperty('--tpl-color');
      todayDayNamePill.style.removeProperty('--tpl-bg');
      todayDayNamePill.style.removeProperty('--tpl-border');
      todayDayNamePill.classList.add('empty');
      todayDayNamePill.classList.remove('hidden');
    }
    renderTodayDayPicker();

    const topCount = todaySets.filter((s) => s.setType === 'top').length;
    const summaryParts = [`${todaySets.length} ${todaySets.length === 1 ? 'set' : 'sets'}`];
    if (topCount > 0) summaryParts.push(`${topCount} top`);
    todaySummaryMeta.textContent = summaryParts.join(' · ');

    saveTodayTemplateBtn.classList.toggle('hidden', todaySets.length === 0);
    saveTodayTemplateBtn.textContent = todayName ? 'Edit Name / Save' : 'Name & Save';

    if (todaySets.length === 0) {
      if (todayStatsStrip) {
        todayStatsStrip.classList.add('hidden');
        todayStatsStrip.innerHTML = '';
      }
      if (finishWorkoutBar) {
        finishWorkoutBar.classList.add('hidden');
      }
      todayList.innerHTML = `
        <div class="empty-state">
          <div class="empty-title">No sets logged today</div>
          <div class="empty-desc">Enter your workout above, or open Templates / History to follow a previous workout day.</div>
        </div>
      `;
      return;
    }

    const durMins = getWorkoutDurationMinutes(todaySets, todayKey);
    if (todayStatsStrip) {
      const volInfo = calcDayVolume(todaySets);
      const durText = durMins !== null ? formatDurationLabel(durMins) : 'Just started';
      todayStatsStrip.innerHTML = `
        <div class="today-stat-pill">
          <span class="today-stat-val">${todaySets.length}</span>
          <span class="today-stat-lbl">${topCount > 0 ? `Sets (${topCount} Top)` : 'Total Sets'}</span>
        </div>
        <div class="today-stat-pill">
          <span class="today-stat-val">${volInfo.volume.toLocaleString()} ${escapeHtml(volInfo.unit)}</span>
          <span class="today-stat-lbl">Volume</span>
        </div>
        <div class="today-stat-pill">
          <span class="today-stat-val">${escapeHtml(durText)}</span>
          <span class="today-stat-lbl">Duration</span>
        </div>
      `;
      todayStatsStrip.classList.remove('hidden');
    }

    if (finishWorkoutBar) {
      finishWorkoutBar.classList.remove('hidden');
      if (finishWorkoutMeta) {
        const durPart = durMins !== null && durMins >= 1 ? ` · ${formatDurationLabel(durMins)}` : '';
        finishWorkoutMeta.textContent = `${todaySets.length} ${todaySets.length === 1 ? 'set' : 'sets'}${durPart} · Opens Daily Review for Gemini`;
      }
    }

    const prIds = computePRSetIds();
    const groups = groupSetsByWorkout(todaySets);
    todayList.innerHTML = groups
      .map((g) => {
        const rows = g.sets.map((s, idx) => renderSetRowHtml(s, idx + 1, prIds)).join('');
        return `
          <article class="workout-card">
            <div class="workout-card-header">
              <h3 class="workout-name-title">${escapeHtml(g.name)}</h3>
              <button type="button" class="quick-add-btn" data-quick-workout="${escapeHtml(g.name)}">+ Set</button>
            </div>
            <div class="set-list">${rows}</div>
          </article>
        `;
      })
      .join('');
  }

  // --- TAB 2: TEMPLATES VIEW ---
  function renderTemplatesView() {
    templatesSummaryMeta.textContent = `${templates.length} ${templates.length === 1 ? 'template' : 'templates'}`;

    if (templates.length === 0) {
      const sortedDates = Array.from(new Set(sets.map((s) => s.date))).sort((a, b) =>
        b.localeCompare(a)
      );
      const latestDate = sortedDates[0];
      const latestLabel = latestDate
        ? dayNames[latestDate] || formatDisplayDate(latestDate)
        : '';
      const quickFollowHtml = latestDate
        ? `<div style="margin-top:14px"><button type="button" class="mini-action-btn primary" data-follow-date="${escapeHtml(latestDate)}">Follow Latest (${escapeHtml(latestLabel)})</button></div>`
        : '';

      templatesList.innerHTML = `
        <div class="empty-state">
          <div class="empty-title">No saved workouts yet</div>
          <div class="empty-desc">Finish a workout day, tap "Name &amp; Save" (e.g. Push), and next time tap Follow — no retyping exercise names.</div>
          ${quickFollowHtml}
        </div>
      `;
      return;
    }

    templatesList.innerHTML = templates
      .map((tpl) => {
        const previewHtml = tpl.exercises
          .map((ex, idx) => {
            const ref = getLastSessionReference(ex.name);
            const rightText = ref
              ? `${formatWeight(ref.set.weight)}${escapeHtml(ref.set.unit || 'kg')} × ${formatRepsCompact(ref.set.reps, getSetPartialReps(ref.set))}`
              : '—';
            const targetMetaHtml = renderExerciseTargetMetaHtml(ex);
            return `
              <div class="template-ex-line">
                <div class="template-ex-main">
                  <span class="template-ex-name">${idx + 1}. ${escapeHtml(ex.name)}</span>
                  ${targetMetaHtml}
                </div>
                <span class="template-ex-sets">Last: ${rightText}</span>
              </div>
            `;
          })
          .join('');

        const colorStyle = getColorStyleVars(tpl.color);
        const totalPlannedSets = getTemplateTotalPlannedSets(tpl);
        const metaSetPart =
          totalPlannedSets > 0
            ? ` · ${totalPlannedSets} ${totalPlannedSets === 1 ? 'set' : 'sets'}`
            : '';
        const hasCoachBadge = templateHasCoachAdvice(tpl)
          ? '<span class="tpl-coach-pill">✨ Coach</span>'
          : '';
        return `
          <article class="template-card" style="${colorStyle}" data-template-id="${escapeHtml(tpl.id)}">
            <div class="template-card-top">
              <div>
                <div class="template-name-row">
                  <button type="button" class="template-color-dot" data-cycle-color="${escapeHtml(tpl.id)}" title="Tap to change color" aria-label="Change template color"></button>
                  <h3 class="template-card-name">${escapeHtml(tpl.name)}</h3>
                  ${hasCoachBadge}
                </div>
                <div class="template-card-meta">${tpl.exercises.length} ${tpl.exercises.length === 1 ? 'exercise' : 'exercises'}${metaSetPart}</div>
              </div>
              <button type="button" class="template-follow-btn" data-follow-template="${escapeHtml(tpl.id)}">Follow</button>
            </div>
            <div class="template-exercises-preview">${previewHtml}</div>
            <div class="template-card-actions">
              <button type="button" class="text-btn" data-copy-template="${escapeHtml(tpl.id)}">Copy JSON</button>
              <button type="button" class="text-btn" data-edit-template="${escapeHtml(tpl.id)}">Edit</button>
              <button type="button" class="text-btn" style="color: var(--danger)" data-delete-template="${escapeHtml(tpl.id)}">Delete</button>
            </div>
          </article>
        `;
      })
      .join('');
  }

  // --- TAB 3: REVIEW & GEMINI ANALYSIS ---
  function shiftDateKey(dateKey, deltaDays) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    return getTodayKey(dt);
  }

  function getMondayOfDateKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const offset = (dt.getDay() + 6) % 7; // Mon = 0 ... Sun = 6
    dt.setDate(dt.getDate() - offset);
    return getTodayKey(dt);
  }

  function getWeekDates(mondayKey) {
    const out = [];
    for (let i = 0; i < 7; i++) {
      out.push(shiftDateKey(mondayKey, i));
    }
    return out;
  }

  function getOrCreateCheckin(dateKey) {
    if (!checkins[dateKey]) {
      checkins[dateKey] = {
        isRestDay: false,
        bodyweight: null,
        bodyweightUnit: settings.unit,
        calories: null,
        protein: null,
        carbsG: null,
        fat: null,
        caffeine: '',
        carbs: '',
        fatigue: '',
        pump: '',
        effort: '',
        sleep: '',
        joints: [],
        note: ''
      };
    }
    return checkins[dateKey];
  }

  function hasMacroData(ci) {
    if (!ci) return false;
    return [ci.calories, ci.protein, ci.carbsG, ci.fat].some(
      (v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v))
    );
  }

  function formatMacroLine(ci, isZh) {
    if (!hasMacroData(ci)) return '';
    const parts = [];
    if (Number.isFinite(Number(ci.calories)) && ci.calories !== null && ci.calories !== '') {
      parts.push(`${Math.round(Number(ci.calories))} kcal`);
    }
    if (Number.isFinite(Number(ci.protein)) && ci.protein !== null && ci.protein !== '') {
      parts.push(isZh ? `蛋白質 ${formatWeight(ci.protein)}g` : `P ${formatWeight(ci.protein)}g`);
    }
    if (Number.isFinite(Number(ci.carbsG)) && ci.carbsG !== null && ci.carbsG !== '') {
      parts.push(isZh ? `碳水 ${formatWeight(ci.carbsG)}g` : `C ${formatWeight(ci.carbsG)}g`);
    }
    if (Number.isFinite(Number(ci.fat)) && ci.fat !== null && ci.fat !== '') {
      parts.push(isZh ? `脂肪 ${formatWeight(ci.fat)}g` : `F ${formatWeight(ci.fat)}g`);
    }
    return parts.join(' | ');
  }

  function formatCompactMacro(ci) {
    if (!hasMacroData(ci)) return '';
    const bits = [];
    if (Number.isFinite(Number(ci.calories)) && ci.calories !== null && ci.calories !== '') {
      bits.push(`${Math.round(Number(ci.calories))}kcal`);
    }
    const pcf = [];
    if (Number.isFinite(Number(ci.protein)) && ci.protein !== null && ci.protein !== '') {
      pcf.push(`P${Math.round(Number(ci.protein))}`);
    }
    if (Number.isFinite(Number(ci.carbsG)) && ci.carbsG !== null && ci.carbsG !== '') {
      pcf.push(`C${Math.round(Number(ci.carbsG))}`);
    }
    if (Number.isFinite(Number(ci.fat)) && ci.fat !== null && ci.fat !== '') {
      pcf.push(`F${Math.round(Number(ci.fat))}`);
    }
    if (pcf.length > 0) bits.push(`(${pcf.join('/')})`);
    return bits.join(' ');
  }

  // --- MyFitnessPal Premium CSV Parser ---
  function parseCsvLine(line) {
    const out = [];
    let cur = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cur += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === ',') {
          out.push(cur.trim());
          cur = '';
        } else {
          cur += ch;
        }
      }
    }
    out.push(cur.trim());
    return out;
  }

  function normalizeCsvDate(raw) {
    if (!raw) return null;
    const s = raw.trim();
    // YYYY-MM-DD or YYYY/M/D
    let m = s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (m) {
      return `${m[1]}-${String(Number(m[2])).padStart(2, '0')}-${String(Number(m[3])).padStart(2, '0')}`;
    }
    // M/D/YYYY or MM/DD/YYYY (US MFP format)
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (m) {
      return `${m[3]}-${String(Number(m[1])).padStart(2, '0')}-${String(Number(m[2])).padStart(2, '0')}`;
    }
    const dt = new Date(s);
    if (!Number.isNaN(dt.getTime())) {
      return getTodayKey(dt);
    }
    return null;
  }

  function parseCsvNum(raw) {
    if (raw === undefined || raw === null) return 0;
    const cleaned = String(raw).replace(/,/g, '').trim();
    const n = parseFloat(cleaned);
    return Number.isFinite(n) ? n : 0;
  }

  function handleMfpCsvImport(file, inputEl) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const text = String(reader.result || '').replace(/^\uFEFF/, '');
        const rawLines = text
          .split(/\r?\n/)
          .map((l) => l.trim())
          .filter(Boolean);
        if (rawLines.length < 2) throw new Error('Empty CSV');

        const headers = parseCsvLine(rawLines[0]).map((h) => h.toLowerCase());
        const dateIdx = headers.findIndex((h) => h === 'date' || h.startsWith('date'));
        if (dateIdx === -1) throw new Error('No Date column');

        const calIdx = headers.findIndex((h) => h === 'calories' || h.startsWith('calories'));
        const proteinIdx = headers.findIndex((h) => h.startsWith('protein'));
        const carbsIdx = headers.findIndex((h) => h.startsWith('carbohydrate') || h.startsWith('carbs'));
        // Exact match for total fat (avoid saturated/polyunsaturated/monounsaturated/trans fat)
        const fatIdx = headers.findIndex((h) => h === 'fat (g)' || h === 'fat');
        const weightIdx = headers.findIndex((h) => h === 'weight' || h.startsWith('weight'));

        const isNutritionCsv = calIdx !== -1 || proteinIdx !== -1 || carbsIdx !== -1 || fatIdx !== -1;
        const isWeightCsv = !isNutritionCsv && weightIdx !== -1;

        if (!isNutritionCsv && !isWeightCsv) {
          throw new Error('Unrecognized MFP CSV format');
        }

        if (isNutritionCsv) {
          // MFP Nutrition-Summary CSV has one row per meal; sum all meals per date
          const dailyTotals = new Map();
          for (let i = 1; i < rawLines.length; i++) {
            const cols = parseCsvLine(rawLines[i]);
            const dk = normalizeCsvDate(cols[dateIdx]);
            if (!dk) continue;
            if (!dailyTotals.has(dk)) {
              dailyTotals.set(dk, { calories: 0, protein: 0, carbsG: 0, fat: 0 });
            }
            const t = dailyTotals.get(dk);
            if (calIdx !== -1) t.calories += parseCsvNum(cols[calIdx]);
            if (proteinIdx !== -1) t.protein += parseCsvNum(cols[proteinIdx]);
            if (carbsIdx !== -1) t.carbsG += parseCsvNum(cols[carbsIdx]);
            if (fatIdx !== -1) t.fat += parseCsvNum(cols[fatIdx]);
          }

          let importedDays = 0;
          for (const [dk, t] of dailyTotals.entries()) {
            const ci = getOrCreateCheckin(dk);
            ci.calories = Math.round(t.calories);
            ci.protein = Math.round(t.protein);
            ci.carbsG = Math.round(t.carbsG);
            ci.fat = Math.round(t.fat);
            importedDays++;
          }

          if (importedDays === 0) throw new Error('No valid rows');
          saveCheckins();
          backupModal.classList.add('hidden');
          refreshActiveView();
          showToast(`Imported MFP nutrition (${importedDays} ${importedDays === 1 ? 'day' : 'days'})`);
          return;
        }

        if (isWeightCsv) {
          let importedDays = 0;
          for (let i = 1; i < rawLines.length; i++) {
            const cols = parseCsvLine(rawLines[i]);
            const dk = normalizeCsvDate(cols[dateIdx]);
            const w = parseCsvNum(cols[weightIdx]);
            if (!dk || w <= 0) continue;
            const ci = getOrCreateCheckin(dk);
            ci.bodyweight = Math.round(w * 10) / 10;
            ci.bodyweightUnit = settings.unit;
            importedDays++;
          }
          if (importedDays === 0) throw new Error('No valid weight rows');
          saveCheckins();
          backupModal.classList.add('hidden');
          refreshActiveView();
          showToast(`Imported MFP weight (${importedDays} ${importedDays === 1 ? 'day' : 'days'})`);
        }
      } catch {
        showToast('Invalid MFP CSV — use Nutrition or Measurement CSV');
      } finally {
        if (inputEl) inputEl.value = '';
      }
    };
    reader.readAsText(file);
  }

  function getPreviousBodyweightEntry(beforeDateKey) {
    const keys = Object.keys(checkins)
      .filter((k) => k < beforeDateKey && Number.isFinite(Number(checkins[k]?.bodyweight)))
      .sort((a, b) => b.localeCompare(a));
    if (keys.length === 0) return null;
    const dk = keys[0];
    return {
      date: dk,
      weight: Number(checkins[dk].bodyweight),
      unit: checkins[dk].bodyweightUnit || settings.unit
    };
  }

  function getPreviousSessionComparison(workoutName, beforeDateKey) {
    const key = workoutName.toLowerCase();
    const prevSets = sets.filter(
      (s) => s.workout.toLowerCase() === key && s.date < beforeDateKey
    );
    if (prevSets.length === 0) return null;

    const latestDate = prevSets.reduce((max, s) => (s.date > max ? s.date : max), prevSets[0].date);
    const sessionSets = prevSets.filter((s) => s.date === latestDate);
    const topSets = sessionSets.filter((s) => s.setType === 'top');
    const best = (topSets.length > 0 ? topSets : sessionSets).reduce((b, cur) =>
      cur.weight > b.weight || (cur.weight === b.weight && cur.reps > b.reps) ? cur : b
    );

    return {
      date: latestDate,
      best,
      totalSets: sessionSets.length
    };
  }

  function buildSingleDayPrompt(dateKey) {
    const isZh = settings.promptLang === 'zh';
    const daySets = sets
      .filter((s) => s.date === dateKey)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const dayName = dayNames[dateKey] || '';
    const ci = checkins[dateKey] || {};
    const prevBw = getPreviousBodyweightEntry(dateKey);

    const isToday = dateKey === getTodayKey();
    const isRest = Boolean(ci.isRestDay);
    const lines = [];
    if (isZh) {
      if (isRest) {
        lines.push(
          isToday
            ? '今天是休息日，以下是今天的空腹體重、飲食與恢復狀態，幫我看一下：'
            : `${dateKey} 是休息日，以下是當天的空腹體重、飲食與恢復狀態，幫我看一下：`
        );
      } else {
        lines.push(
          isToday
            ? '以下是今天的訓練紀錄與體感，幫我分析一下：'
            : `以下是 ${dateKey} 的訓練紀錄與體感，幫我分析一下：`
        );
      }
      lines.push('');
      lines.push('【基本資訊】');
      lines.push(
        `- 日期：${dateKey}${isRest ? '（休息日）' : dayName ? `（課表：${dayName}）` : ''}`
      );
      lines.push(`- 訓練目標：${settings.goal}`);
    } else {
      if (isRest) {
        lines.push(
          isToday
            ? 'Today is a rest day. Below is my fasted weight, nutrition, and recovery check-in:'
            : `${dateKey} was a rest day. Below is my fasted weight, nutrition, and recovery check-in:`
        );
      } else {
        lines.push(
          isToday
            ? "Below is today's workout and check-in, please help me analyze it:"
            : `Below is my workout and check-in for ${dateKey}, please help me analyze it:`
        );
      }
      lines.push('');
      lines.push('[SESSION CONTEXT]');
      lines.push(
        `- Date: ${dateKey}${isRest ? ' (Rest Day)' : dayName ? ` (Routine: ${dayName})` : ''}`
      );
      lines.push(`- Training Goal: ${settings.goal}`);
    }

    // Body weight & 7-day rolling average
    const hasTodayBw = Number.isFinite(Number(ci.bodyweight)) && ci.bodyweight !== null && ci.bodyweight !== '';
    const avg7Info = getSevenDayAvgBodyweight(dateKey, hasTodayBw ? ci.bodyweightUnit || settings.unit : null);

    if (hasTodayBw) {
      const bwVal = Number(ci.bodyweight);
      const bwUnit = ci.bodyweightUnit || settings.unit;
      let deltaText = '';
      if (prevBw && prevBw.unit === bwUnit) {
        const diff = Math.round((bwVal - prevBw.weight) * 10) / 10;
        const sign = diff > 0 ? '+' : '';
        deltaText = isZh
          ? `（對比上次 ${prevBw.date} 的 ${formatWeight(prevBw.weight)} ${bwUnit}：${sign}${diff} ${bwUnit}）`
          : ` (vs ${formatWeight(prevBw.weight)} ${bwUnit} on ${prevBw.date}: ${sign}${diff} ${bwUnit})`;
      }
      const avg7Text = avg7Info
        ? isZh
          ? `｜近 7 日均重：${formatWeight(avg7Info.avg)} ${avg7Info.unit}（${avg7Info.count} 筆）`
          : ` | 7D Avg: ${formatWeight(avg7Info.avg)} ${avg7Info.unit} (${avg7Info.count} weigh-ins)`
        : '';
      lines.push(
        isZh
          ? `- 早晨空腹體重（未進食未喝水）：${formatWeight(bwVal)} ${bwUnit}${deltaText}${avg7Text}`
          : `- Morning Fasted Weight (before food/drink): ${formatWeight(bwVal)} ${bwUnit}${deltaText}${avg7Text}`
      );
    } else if (avg7Info) {
      lines.push(
        isZh
          ? `- 近 7 日平均空腹體重：${formatWeight(avg7Info.avg)} ${avg7Info.unit}（${avg7Info.count} 筆）`
          : `- 7-Day Avg Fasted Weight: ${formatWeight(avg7Info.avg)} ${avg7Info.unit} (${avg7Info.count} weigh-ins)`
      );
    }

    if (!isRest && daySets.length > 0) {
      const durMins = getWorkoutDurationMinutes(daySets, dateKey);
      const endLabel =
        ci.workoutEndDate && ci.workoutEndTime
          ? `${ci.workoutEndDate} ${ci.workoutEndTime}`
          : ci.workoutEndDate || '';
      if (durMins !== null && durMins >= 1) {
        const endPartZh = endLabel ? `，結束於 ${endLabel}` : '';
        const endPartEn = endLabel ? `, ended ${endLabel}` : '';
        lines.push(
          isZh
            ? `- 實際訓練時長：約 ${formatDurationLabel(durMins)}（共 ${daySets.length} 組${endPartZh}）`
            : `- Workout Duration: ~${formatDurationLabel(durMins)} (${daySets.length} sets${endPartEn})`
        );
      } else if (endLabel) {
        lines.push(
          isZh ? `- 訓練結束時間：${endLabel}` : `- Workout Ended: ${endLabel}`
        );
      }
    }

    if (!isRest && ci.caffeine) {
      lines.push(isZh ? `- 練前咖啡 / 提神：${ci.caffeine}` : `- Pre-Workout Caffeine: ${ci.caffeine}`);
    }
    if (!isRest && ci.carbs) {
      lines.push(isZh ? `- 練前碳水攝取：${ci.carbs}` : `- Pre-Workout Carbs: ${ci.carbs}`);
    }
    if (ci.sleep) {
      lines.push(isZh ? `- 昨晚睡眠品質：${ci.sleep}` : `- Last Night's Sleep: ${ci.sleep}`);
    }
    if (ci.fatigue) {
      lines.push(isZh ? `- 精力 / 疲勞狀態：${ci.fatigue}` : `- Energy / Fatigue: ${ci.fatigue}`);
    }
    if (!isRest && ci.pump) {
      lines.push(isZh ? `- 目標肌群感受度 / 充血：${ci.pump}` : `- Muscle Feel / Pump: ${ci.pump}`);
    }
    if (!isRest && ci.effort) {
      lines.push(isZh ? `- 整體訓練強度：${ci.effort}` : `- Overall Effort: ${ci.effort}`);
    }
    if (Array.isArray(ci.joints) && ci.joints.length > 0) {
      lines.push(
        isZh
          ? `- 關節 / 身體不適：${ci.joints.join(', ')}`
          : `- Joints / Discomfort: ${ci.joints.join(', ')}`
      );
    }
    if (ci.note && ci.note.trim()) {
      lines.push(isZh ? `- 補充筆記：${ci.note.trim()}` : `- Extra Note: ${ci.note.trim()}`);
    }

    if (!(isRest && daySets.length === 0)) {
      lines.push('');
      lines.push(isZh ? '【當日訓練明細】' : '[WORKOUT LOG]');

      if (daySets.length === 0) {
        lines.push(isZh ? '（當日未記錄任何訓練組數 / 休息日）' : '(No workout sets logged — rest day)');
      } else {
        // Group chronologically in the order performed
        const exOrder = [];
        const exMap = new Map();
        for (const s of daySets) {
          const key = s.workout.toLowerCase();
          if (!exMap.has(key)) {
            exMap.set(key, { name: s.workout, sets: [] });
            exOrder.push(key);
          }
          exMap.get(key).sets.push(s);
        }

        const comparisons = [];
        exOrder.forEach((key, idx) => {
          const grp = exMap.get(key);
          const tplCfg = findTemplateExerciseConfigForRoutine(key, dayName);
          const targetTxt = tplCfg ? formatExerciseTargetPlainText(tplCfg) : '';
          const targetPart = targetTxt ? ` | Target: ${targetTxt}` : '';
          lines.push(`${idx + 1}. ${grp.name} (${grp.sets.length} sets${targetPart})`);
          grp.sets.forEach((s, sIdx) => {
            const typeLabel = (SET_TYPE_META[s.setType] || SET_TYPE_META.normal).label;
            const restPart = s.restTime ? ` | Rest: ${s.restTime}` : '';
            const remarkPart = s.remark ? ` | Note: ${s.remark}` : '';
            lines.push(
              `   - Set ${sIdx + 1} [${typeLabel}]: ${formatWeight(s.weight)} ${s.unit || 'kg'} × ${formatRepsForPrompt(s.reps, getSetPartialReps(s))}${restPart}${remarkPart}`
            );
          });

          // Build comparison vs last session
          const prev = getPreviousSessionComparison(grp.name, dateKey);
          if (prev) {
            const todayTop = grp.sets.filter((s) => s.setType === 'top');
            const todayBest = (todayTop.length > 0 ? todayTop : grp.sets).reduce((b, cur) =>
              cur.weight > b.weight || (cur.weight === b.weight && cur.reps > b.reps) ? cur : b
            );
            const diffW = Math.round((todayBest.weight - prev.best.weight) * 100) / 100;
            const diffR = todayBest.reps - prev.best.reps;
            const deltaStr =
              todayBest.unit === prev.best.unit
                ? diffW !== 0
                  ? `${diffW > 0 ? '+' : ''}${formatWeight(diffW)} ${todayBest.unit}`
                  : diffR !== 0
                    ? `${diffR > 0 ? '+' : ''}${diffR} reps`
                    : 'Same weight & reps'
                : '';
            comparisons.push(
              `- ${grp.name}: Today ${formatWeight(todayBest.weight)}${todayBest.unit || 'kg'} × ${formatRepsCompact(todayBest.reps, getSetPartialReps(todayBest))} vs Last (${prev.date}) ${formatWeight(prev.best.weight)}${prev.best.unit || 'kg'} × ${formatRepsCompact(prev.best.reps, getSetPartialReps(prev.best))}${deltaStr ? ` (${deltaStr})` : ''}`
            );
          }
        });

        if (comparisons.length > 0) {
          lines.push('');
          lines.push(isZh ? '【與上一次同動作最佳組對比】' : '[COMPARISON VS PREVIOUS SESSION]');
          comparisons.forEach((c) => lines.push(c));
        }
      }
    }

    lines.push('');
    if (isZh) {
      if (isRest) {
        lines.push('幫我看一下今天的恢復與飲食狀況，以及下次訓練需要注意的地方。');
      } else {
        lines.push(
          `幫我看一下這次的進步與恢復狀況，以及下次練${dayName ? `「${dayName}」` : '這套課表'}的重量／次數建議。`
        );
        lines.push('');
        lines.push(
          `最後請在回覆最下方附上一小段 IronLog 專用的純 JSON 程式碼區塊（動作名稱請與上面一致），方便我直接複製貼回 App：`
        );
        lines.push('```json');
        lines.push(
          `{"routine":"${dayName || 'Workout'}","summary":"本次重點提醒","exercises":[{"name":"動作原名","sets":[{"type":"top","count":2,"weight":60,"repMin":6,"repMax":8},{"type":"backoff","count":1,"weight":45,"repMin":8,"repMax":12}],"note":"動作提醒"}]}`
        );
        lines.push('```');
      }
    } else {
      if (isRest) {
        lines.push('Please check my recovery and nutrition today, and let me know anything to keep in mind for my next session.');
      } else {
        lines.push(
          `Please review my progress & recovery today, and suggest weight/rep adjustments for my next ${dayName ? `"${dayName}" ` : ''}session.`
        );
        lines.push('');
        lines.push(
          'At the very end of your reply, please include a pure JSON code block for IronLog (keeping the exact exercise names above) so I can paste it straight back into the app:'
        );
        lines.push('```json');
        lines.push(
          `{"routine":"${dayName || 'Workout'}","summary":"Key focus for next session","exercises":[{"name":"Exact Exercise Name","sets":[{"type":"top","count":2,"weight":60,"repMin":6,"repMax":8},{"type":"backoff","count":1,"weight":45,"repMin":8,"repMax":12}],"note":"Coaching cue"}]}`
        );
        lines.push('```');
      }
    }

    return lines.join('\n');
  }

  function buildWeeklyPrompt(weekStartKey = reviewWeekStartKey) {
    const isZh = settings.promptLang === 'zh';
    const dates = getWeekDates(weekStartKey);
    const startDate = dates[0];
    const endDate = dates[6];

    const weekSets = sets.filter((s) => s.date >= startDate && s.date <= endDate);
    const activeDays = dates.filter((dk) => weekSets.some((s) => s.date === dk));
    const wci = weeklyCheckins[weekStartKey] || {};

    // Collect morning weights across Mon - Sun
    const bwEntries = dates
      .map((dk) => {
        const ci = checkins[dk];
        if (!ci || ci.bodyweight === null || ci.bodyweight === '' || !Number.isFinite(Number(ci.bodyweight))) {
          return null;
        }
        return { date: dk, weight: Number(ci.bodyweight), unit: ci.bodyweightUnit || settings.unit };
      })
      .filter(Boolean);

    const lines = [];
    if (isZh) {
      lines.push(`以下是我這週（${startDate} 週一 ～ ${endDate} 週日）的訓練、空腹體重與 MyFitnessPal 飲食紀錄，幫我做一下週日總結分析：`);
      lines.push('');
      lines.push('【本週總覽（Mon – Sun）】');
      lines.push(`- 區間：${startDate} ～ ${endDate}`);
      lines.push(`- 訓練目標：${settings.goal}`);
      lines.push(`- 訓練天數：${activeDays.length} 天｜總組數：${weekSets.length} 組`);
    } else {
      lines.push(`Below is my Sunday weekly summary (${startDate} Mon – ${endDate} Sun) with workouts, fasted weight, and MyFitnessPal nutrition — please help me review it:`);
      lines.push('');
      lines.push('[WEEKLY OVERVIEW (MON – SUN)]');
      lines.push(`- Range: ${startDate} to ${endDate}`);
      lines.push(`- Training Goal: ${settings.goal}`);
      lines.push(`- Training Days: ${activeDays.length} | Total Sets: ${weekSets.length}`);
    }

    if (bwEntries.length > 0) {
      const unit = bwEntries[bwEntries.length - 1].unit;
      const sameUnit = bwEntries.filter((e) => e.unit === unit);
      const avg =
        Math.round((sameUnit.reduce((sum, e) => sum + e.weight, 0) / sameUnit.length) * 10) / 10;
      const first = sameUnit[0];
      const last = sameUnit[sameUnit.length - 1];
      const diff = Math.round((last.weight - first.weight) * 10) / 10;
      const sign = diff > 0 ? '+' : '';
      lines.push(
        isZh
          ? `- 空腹晨間體重趨勢：${formatWeight(first.weight)} → ${formatWeight(last.weight)} ${unit}（${sign}${diff} ${unit}，7 日平均 ${formatWeight(avg)} ${unit}，共量 ${sameUnit.length} 次）`
          : `- Morning Fasted Weight Trend: ${formatWeight(first.weight)} -> ${formatWeight(last.weight)} ${unit} (${sign}${diff} ${unit}, avg ${formatWeight(avg)} ${unit} over ${sameUnit.length} weigh-ins)`
      );
    }

    // Collect 7-day nutrition averages if any days have macro data
    const macroDays = dates
      .map((dk) => checkins[dk])
      .filter((ci) => hasMacroData(ci));

    if (macroDays.length > 0) {
      const avgField = (field) => {
        const vals = macroDays
          .map((ci) => ci[field])
          .filter((v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v)))
          .map(Number);
        if (vals.length === 0) return null;
        return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
      };
      const avgCal = avgField('calories');
      const avgP = avgField('protein');
      const avgC = avgField('carbsG');
      const avgF = avgField('fat');
      const parts = [];
      if (avgCal !== null) parts.push(`${avgCal} kcal`);
      if (avgP !== null) parts.push(isZh ? `蛋白質 ${avgP}g` : `P ${avgP}g`);
      if (avgC !== null) parts.push(isZh ? `碳水 ${avgC}g` : `C ${avgC}g`);
      if (avgF !== null) parts.push(isZh ? `脂肪 ${avgF}g` : `F ${avgF}g`);
      if (parts.length > 0) {
        lines.push(
          isZh
            ? `- 7 日平均飲食（共 ${macroDays.length} 天）：${parts.join(' | ')}`
            : `- 7-Day Avg Nutrition (${macroDays.length} days): ${parts.join(' | ')}`
        );
      }
    }

    if (wci.recovery) {
      lines.push(isZh ? `- 週日恢復／疲勞感受：${wci.recovery}` : `- Weekly Recovery / Fatigue: ${wci.recovery}`);
    }
    if (wci.adherence) {
      lines.push(isZh ? `- 本週飲食達標度：${wci.adherence}` : `- Diet Adherence: ${wci.adherence}`);
    }
    if (wci.note && wci.note.trim()) {
      lines.push(isZh ? `- 週日心得備註：${wci.note.trim()}` : `- Sunday Reflection: ${wci.note.trim()}`);
    }

    lines.push('');
    lines.push(isZh ? '【逐日紀錄】' : '[DAY-BY-DAY LOG]');

    let anyDayContent = false;
    for (const dk of dates) {
      const dSets = weekSets
        .filter((s) => s.date === dk)
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      const ci = checkins[dk];
      const dName = dayNames[dk] || '';

      if (dSets.length === 0 && !ci) continue;
      anyDayContent = true;

      const headerLabel = `${dk}${dName ? ` [${dName}]` : dSets.length === 0 ? ' [Rest]' : ''}`;
      lines.push(`• ${headerLabel}`);

      if (ci) {
        const metaParts = [];
        const isRestDayRow = Boolean(ci.isRestDay) && dSets.length === 0;
        if (ci.bodyweight !== null && ci.bodyweight !== '' && Number.isFinite(Number(ci.bodyweight))) {
          metaParts.push(`BW ${formatWeight(ci.bodyweight)}${ci.bodyweightUnit || settings.unit}`);
        }
        const compactMacro = formatCompactMacro(ci);
        if (compactMacro) metaParts.push(compactMacro);
        if (!isRestDayRow && ci.caffeine) metaParts.push(`Caffeine: ${ci.caffeine}`);
        if (!isRestDayRow && ci.carbs) metaParts.push(`Carbs: ${ci.carbs}`);
        if (ci.sleep) metaParts.push(`Sleep: ${ci.sleep}`);
        if (ci.fatigue) metaParts.push(`Energy: ${ci.fatigue}`);
        if (!isRestDayRow && ci.pump) metaParts.push(`Pump: ${ci.pump}`);
        if (!isRestDayRow && ci.effort) metaParts.push(`Effort: ${ci.effort}`);
        if (Array.isArray(ci.joints) && ci.joints.length > 0 && !(ci.joints.length === 1 && ci.joints[0] === 'None')) {
          metaParts.push(`Joints: ${ci.joints.join('/')}`);
        }
        if (ci.note && ci.note.trim()) metaParts.push(`Note: ${ci.note.trim()}`);
        if (metaParts.length > 0) {
          lines.push(`  Check-in: ${metaParts.join(' | ')}`);
        }
      }

      if (dSets.length > 0) {
        const exOrder = [];
        const exMap = new Map();
        for (const s of dSets) {
          const k = s.workout.toLowerCase();
          if (!exMap.has(k)) {
            exMap.set(k, { name: s.workout, sets: [] });
            exOrder.push(k);
          }
          exMap.get(k).sets.push(s);
        }
        for (const k of exOrder) {
          const grp = exMap.get(k);
          const setSummary = grp.sets
            .map((s) => {
              const tag = s.setType === 'top' ? 'T' : s.setType === 'backoff' ? 'B' : '';
              return `${formatWeight(s.weight)}${s.unit || 'kg'}×${formatRepsCompact(s.reps, getSetPartialReps(s))}${tag ? `(${tag})` : ''}`;
            })
            .join(', ');
          lines.push(`  - ${grp.name}: ${setSummary}`);
        }
      }
    }

    if (!anyDayContent) {
      lines.push(isZh ? '（最近 7 天尚無訓練或回饋紀錄）' : '(No logs or check-ins in the last 7 days)');
    }

    lines.push('');
    if (isZh) {
      lines.push('幫我看一下這週的訓練量、體重與疲勞恢復狀況，以及下週該怎麼調整。');
    } else {
      lines.push('Please review my weekly volume, weight trend, and recovery, and let me know what to adjust next week.');
    }

    return lines.join('\n');
  }

  function renderReviewView() {
    // Scope toggle UI
    reviewScopeControl.querySelectorAll('.seg-btn').forEach((btn) => {
      const isAct = btn.dataset.scope === reviewScope;
      btn.classList.toggle('active', isAct);
      btn.setAttribute('aria-checked', String(isAct));
    });

    // Goal pills UI
    reviewGoalPills.querySelectorAll('.opt-pill').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.goal === settings.goal);
    });

    // Prompt language button
    promptLangBtn.textContent = settings.promptLang === 'zh' ? '繁中' : 'EN';

    const isWeek = reviewScope === 'week';
    reviewDateNav.classList.toggle('hidden', isWeek);
    reviewCheckinCard.classList.toggle('hidden', isWeek);
    if (reviewWeekNav) reviewWeekNav.classList.toggle('hidden', !isWeek);
    if (reviewWeeklyCard) reviewWeeklyCard.classList.toggle('hidden', !isWeek);

    if (!isWeek) {
      const todayKey = getTodayKey();
      reviewDateLabel.textContent = formatDisplayDate(reviewDateKey);
      const daySets = sets.filter((s) => s.date === reviewDateKey);
      const dName = dayNames[reviewDateKey];
      const subParts = [];
      if (dName) subParts.push(dName);
      subParts.push(
        daySets.length > 0
          ? `${daySets.length} ${daySets.length === 1 ? 'set' : 'sets'}`
          : 'No sets logged'
      );
      reviewDateSub.textContent = subParts.join(' · ');
      reviewNextDayBtn.disabled = reviewDateKey >= todayKey;

      // Populate check-in card for reviewDateKey
      const ci = checkins[reviewDateKey] || {};
      const isRest = Boolean(ci.isRestDay);
      if (checkinDayTypeControl) {
        checkinDayTypeControl.querySelectorAll('.seg-btn').forEach((btn) => {
          const isAct = (btn.dataset.dayType === 'rest') === isRest;
          btn.classList.toggle('active', isAct);
          btn.setAttribute('aria-checked', String(isAct));
        });
      }
      if (checkinTrainingFields) {
        checkinTrainingFields.classList.toggle('hidden', isRest);
      }
      if (isRest && daySets.length === 0) {
        reviewDateSub.textContent = 'Rest Day';
      }

      if (reviewBwDisplay) {
        const hasBw =
          ci.bodyweight !== null &&
          ci.bodyweight !== undefined &&
          ci.bodyweight !== '' &&
          Number.isFinite(Number(ci.bodyweight)) &&
          Number(ci.bodyweight) > 0;
        const prevBw = getPreviousBodyweightEntry(reviewDateKey);
        if (hasBw) {
          const u = ci.bodyweightUnit || settings.unit;
          let diffStr = '';
          if (prevBw && prevBw.unit === u) {
            const d = Math.round((Number(ci.bodyweight) - prevBw.weight) * 10) / 10;
            if (d !== 0) diffStr = ` (${d > 0 ? '+' : ''}${formatWeight(d)} ${u})`;
          }
          reviewBwDisplay.textContent = `${formatWeight(ci.bodyweight)} ${u}${diffStr}`;
        } else {
          reviewBwDisplay.textContent = prevBw
            ? `Not logged · Last: ${formatWeight(prevBw.weight)} ${prevBw.unit}`
            : 'Not logged yet';
        }
      }

      reviewCheckinCard.querySelectorAll('[data-checkin-field]').forEach((group) => {
        const field = group.dataset.checkinField;
        const val = ci[field] || '';
        group.querySelectorAll('.opt-pill').forEach((btn) => {
          btn.classList.toggle('selected', btn.dataset.val === val);
        });
      });

      const selectedJoints = Array.isArray(ci.joints) ? ci.joints : [];
      checkinJointsPills.querySelectorAll('.opt-pill').forEach((btn) => {
        const j = btn.dataset.joint;
        const isSel = selectedJoints.includes(j);
        btn.classList.toggle('selected', isSel && j === 'None');
        btn.classList.toggle('selected-warn', isSel && j !== 'None');
      });

      checkinNoteInput.value = ci.note || '';
      geminiSummaryMeta.textContent = isRest
        ? 'Rest day mode · includes fasted weight, nutrition & recovery'
        : 'Includes today’s sets, comparison vs last session & check-in';
    } else {
      renderSundayWeeklyCard();
      geminiSummaryMeta.textContent = 'Includes Mon–Sun workouts, MyFitnessPal 7-day macros, fasted weight & Sunday review';
    }

    geminiPromptPreview.textContent = isWeek
      ? buildWeeklyPrompt(reviewWeekStartKey)
      : buildSingleDayPrompt(reviewDateKey);
  }

  function renderSundayWeeklyCard() {
    const currentWeekMonday = getMondayOfDateKey(getTodayKey());
    const lastWeekMonday = shiftDateKey(currentWeekMonday, -7);
    const dates = getWeekDates(reviewWeekStartKey);
    const startDate = dates[0];
    const endDate = dates[6];

    if (reviewWeekStartKey === currentWeekMonday) {
      reviewWeekLabel.textContent = 'This Week (Sun Review)';
    } else if (reviewWeekStartKey === lastWeekMonday) {
      reviewWeekLabel.textContent = 'Last Week';
    } else {
      reviewWeekLabel.textContent = `${formatShortDate(startDate)} – ${formatShortDate(endDate)}`;
    }
    reviewWeekSub.textContent = `Mon ${formatShortDate(startDate)} – Sun ${formatShortDate(endDate)}`;
    reviewNextWeekBtn.disabled = reviewWeekStartKey >= currentWeekMonday;

    // 4-Stat Weekly Overview
    const weekSets = sets.filter((s) => s.date >= startDate && s.date <= endDate);
    const trainedCount = dates.filter((dk) => weekSets.some((s) => s.date === dk)).length;

    const macroDays = dates.map((dk) => checkins[dk]).filter((ci) => hasMacroData(ci));
    const avgOf = (arr) =>
      arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;

    const calVals = macroDays
      .map((ci) => ci.calories)
      .filter((v) => v !== null && v !== '' && Number.isFinite(Number(v)))
      .map(Number);
    const proVals = macroDays
      .map((ci) => ci.protein)
      .filter((v) => v !== null && v !== '' && Number.isFinite(Number(v)))
      .map(Number);
    const bwVals = dates
      .map((dk) => checkins[dk]?.bodyweight)
      .filter((v) => v !== null && v !== undefined && v !== '' && Number.isFinite(Number(v)))
      .map(Number);

    const avgCal = avgOf(calVals);
    const avgPro = avgOf(proVals);
    const avgBw =
      bwVals.length > 0
        ? Math.round((bwVals.reduce((a, b) => a + b, 0) / bwVals.length) * 10) / 10
        : null;

    weeklyStatsGrid.innerHTML = `
      <div class="weekly-stat-box">
        <div class="weekly-stat-val">${trainedCount}/7</div>
        <div class="weekly-stat-lbl">Sessions</div>
      </div>
      <div class="weekly-stat-box">
        <div class="weekly-stat-val">${avgCal !== null ? avgCal : '—'}</div>
        <div class="weekly-stat-lbl">Avg kcal</div>
      </div>
      <div class="weekly-stat-box">
        <div class="weekly-stat-val">${avgPro !== null ? `${avgPro}g` : '—'}</div>
        <div class="weekly-stat-lbl">Avg Pro</div>
      </div>
      <div class="weekly-stat-box">
        <div class="weekly-stat-val">${avgBw !== null ? formatWeight(avgBw) : '—'}</div>
        <div class="weekly-stat-lbl">Avg ${escapeHtml(settings.unit)}</div>
      </div>
    `;

    // Mon - Sun compact daily breakdown
    const dayLabels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    weeklyDaysList.innerHTML = dates
      .map((dk, idx) => {
        const dSets = weekSets.filter((s) => s.date === dk);
        const rName = (dayNames[dk] || '').trim();
        const ci = checkins[dk];
        const color = getColorForWorkoutDayName(rName);

        let routineHtml = '<span class="weekly-day-routine rest">Rest</span>';
        if (dSets.length > 0) {
          const label = rName || `${dSets.length} ${dSets.length === 1 ? 'set' : 'sets'}`;
          routineHtml = `<span class="weekly-day-routine"><span class="filter-pill-dot" style="background:${color.hex}"></span>${escapeHtml(label)}</span>`;
        }

        const rightParts = [];
        const macroStr = formatCompactMacro(ci);
        if (macroStr) rightParts.push(macroStr);
        if (ci && ci.bodyweight !== null && ci.bodyweight !== '' && Number.isFinite(Number(ci.bodyweight))) {
          rightParts.push(`${formatWeight(ci.bodyweight)}${ci.bodyweightUnit || settings.unit}`);
        }
        const rightText = rightParts.length > 0 ? rightParts.join(' · ') : '—';

        return `
          <div class="weekly-day-row ${idx === 6 ? 'is-sunday' : ''}" data-open-review-date="${dk}">
            <div class="weekly-day-left">
              <span class="weekly-day-tag">${dayLabels[idx]} ${formatShortDate(dk)}</span>
              ${routineHtml}
            </div>
            <span class="weekly-day-right">${escapeHtml(rightText)}</span>
          </div>
        `;
      })
      .join('');

    // Sunday Weekly Check-in fields
    const wci = weeklyCheckins[reviewWeekStartKey] || {};
    reviewWeeklyCard.querySelectorAll('[data-weekly-field]').forEach((group) => {
      const field = group.dataset.weeklyField;
      const val = wci[field] || '';
      group.querySelectorAll('.opt-pill').forEach((btn) => {
        const isSel = btn.dataset.val === val;
        btn.classList.toggle('selected', isSel && val !== 'Need Deload' && val !== 'Off Track');
        btn.classList.toggle('selected-warn', isSel && (val === 'Need Deload' || val === 'Off Track'));
      });
    });
    weeklySundayNoteInput.value = wci.note || '';
  }

  async function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fallback below
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, text.length);
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function parseWeightText(rawText) {
    if (!rawText) return null;
    const text = String(rawText).trim();
    const numMatch = text.match(/(\d+(?:[.,]\d+)?)/);
    if (!numMatch) return null;
    const value = parseFloat(numMatch[1].replace(',', '.'));
    if (!Number.isFinite(value) || value <= 0 || value > 500) return null;
    const lower = text.toLowerCase();
    let detectedUnit = null;
    if (/\blb\b|\blbs\b|磅/.test(lower)) detectedUnit = 'lb';
    else if (/\bkg\b|公斤/.test(lower)) detectedUnit = 'kg';
    return {
      value: Math.round(value * 10) / 10,
      unit: detectedUnit
    };
  }

  function applyUrlSyncParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const rawBw = params.get('bw');
      const targetTab = params.get('tab');
      const targetPmode = params.get('pmode');
      const justUpdated = params.get('updated');
      let syncedMessage = '';

      if (justUpdated) {
        syncedMessage = `Updated to ${APP_VERSION}!`;
      }

      if (rawBw !== null) {
        const parsed = parseWeightText(rawBw);
        if (parsed) {
          const todayKey = getTodayKey();
          const unitParam = (params.get('unit') || '').toLowerCase();
          const finalUnit =
            unitParam === 'lb' || unitParam === 'kg'
              ? unitParam
              : parsed.unit || settings.unit;
          const ci = getOrCreateCheckin(todayKey);
          ci.bodyweight = parsed.value;
          ci.bodyweightUnit = finalUnit;
          saveCheckins();
          reviewDateKey = todayKey;
          syncedMessage = `Synced weight: ${formatWeight(parsed.value)} ${finalUnit}`;
        }
      }

      if (targetPmode && ['lifts', 'bodyweight', 'calendar'].includes(targetPmode)) {
        progressMode = targetPmode;
      }

      if (rawBw !== null || justUpdated || params.has('t') || targetTab || targetPmode) {
        // Clean URL query params so reload won't re-apply stale values
        window.history.replaceState({}, '', window.location.pathname);
      }

      if (targetTab && ['log', 'templates', 'review', 'history', 'progress'].includes(targetTab)) {
        switchTab(targetTab);
      }
      if (syncedMessage) {
        showToast(syncedMessage);
      }
    } catch {
      // Ignore malformed URL params
    }
  }

  async function handleCopyForGemini(openAfter = false) {
    const promptText =
      reviewScope === 'week'
        ? buildWeeklyPrompt(reviewWeekStartKey)
        : buildSingleDayPrompt(reviewDateKey);
    const copied = await copyTextToClipboard(promptText);
    if (copied) {
      showToast(openAfter ? 'Copied! Opening Gemini...' : 'Copied! Paste into Gemini');
    } else {
      showToast('Copy failed — select text above');
    }
    if (openAfter) {
      window.open('https://gemini.google.com/app', '_blank', 'noopener');
    }
  }
  // --- TAB 4: HISTORY VIEW ---
  function renderHistoryRoutineFilters() {
    // Gather unique logged dates and count sessions per routine/day name
    const allDates = Array.from(new Set(sets.map((s) => s.date)));
    const routineMap = new Map(); // lowerName -> { label, count }
    let unnamedCount = 0;

    for (const dk of allDates) {
      const name = (dayNames[dk] || '').trim();
      if (!name) {
        unnamedCount++;
        continue;
      }
      const key = normalizeRoutineKey(name);
      const displayLabel = getCanonicalRoutineDisplayName(name);
      if (!routineMap.has(key)) {
        routineMap.set(key, { key, label: displayLabel, count: 0 });
      }
      routineMap.get(key).count++;
    }

    const routines = Array.from(routineMap.values()).sort((a, b) =>
      a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: 'base' })
    );

    // Reset filter to 'all' if previously selected routine no longer exists
    const validFilters = new Set(['all', ...routines.map((r) => r.key)]);
    if (unnamedCount > 0) validFilters.add('__unnamed__');
    if (!validFilters.has(historyFilterType)) {
      historyFilterType = 'all';
    }

    const pills = [];
    pills.push(`
      <button type="button" class="filter-pill ${historyFilterType === 'all' ? 'active' : ''}" data-filter="all">
        All <span class="filter-pill-count">${allDates.length}</span>
      </button>
    `);

    for (const r of routines) {
      const color = getColorForWorkoutDayName(r.label);
      const isAct = historyFilterType === r.key;
      pills.push(`
        <button type="button" class="filter-pill ${isAct ? 'active' : ''}" data-filter="${escapeHtml(r.key)}">
          <span class="filter-pill-dot" style="background:${color.hex}"></span>
          ${escapeHtml(r.label)}
          <span class="filter-pill-count">${r.count}</span>
        </button>
      `);
    }

    if (unnamedCount > 0 && routines.length > 0) {
      pills.push(`
        <button type="button" class="filter-pill ${historyFilterType === '__unnamed__' ? 'active' : ''}" data-filter="__unnamed__">
          Unnamed <span class="filter-pill-count">${unnamedCount}</span>
        </button>
      `);
    }

    historyTypeFilters.innerHTML = pills.join('');
  }

  function renderHistoryView() {
    renderHistoryRoutineFilters();

    const q = historySearchQuery.trim().toLowerCase();
    const filtered = sets.filter((s) => {
      const dayRoutine = (dayNames[s.date] || '').trim();
      const dayRoutineKey = normalizeRoutineKey(dayRoutine);

      if (historyFilterType === '__unnamed__') {
        if (dayRoutineKey !== '') return false;
      } else if (historyFilterType !== 'all') {
        if (dayRoutineKey !== historyFilterType) return false;
      }

      if (q) {
        const matchRoutine = dayRoutine.toLowerCase().includes(q) || dayRoutineKey.includes(normalizeRoutineKey(q));
        const matchWorkout = s.workout.toLowerCase().includes(q);
        const matchRemark = (s.remark || '').toLowerCase().includes(q);
        if (!matchRoutine && !matchWorkout && !matchRemark) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      historyList.innerHTML = `
        <div class="empty-state">
          <div class="empty-title">No matching workouts</div>
          <div class="empty-desc">${sets.length === 0 ? 'Your logged workouts will appear here.' : 'Try clearing your search or switching routine filter.'}</div>
        </div>
      `;
      return;
    }

    // Group by date descending
    const dayMap = new Map();
    for (const s of filtered) {
      if (!dayMap.has(s.date)) dayMap.set(s.date, []);
      dayMap.get(s.date).push(s);
    }

    const sortedDays = Array.from(dayMap.keys()).sort((a, b) => b.localeCompare(a));
    const prIds = computePRSetIds();

    historyList.innerHTML = sortedDays
      .map((dateKey, dayIdx) => {
        const daySets = dayMap.get(dateKey);
        const groups = groupSetsByWorkout(daySets);
        const isDefaultRecent = dayIdx < 2;
        const isExpanded = q
          ? true
          : isDefaultRecent
            ? !historyCollapsedRecent.has(dateKey)
            : historyExpandedDates.has(dateKey);

        const cardsHtml = isExpanded
          ? groups
              .map((g) => {
                const rows = g.sets.map((s, idx) => renderSetRowHtml(s, idx + 1, prIds)).join('');
                return `
                  <article class="workout-card">
                    <div class="workout-card-header">
                      <h3 class="workout-name-title">${escapeHtml(g.name)}</h3>
                      <span class="section-meta">${g.sets.length} ${g.sets.length === 1 ? 'set' : 'sets'}</span>
                    </div>
                    <div class="set-list">${rows}</div>
                  </article>
                `;
              })
              .join('')
          : '';

        const orderedNames = [...groups].reverse().map((g) => g.name);
        const previewText = orderedNames.join(' · ');

        const dayName = dayNames[dateKey];
        const dayColorStyle = dayName ? getColorStyleVars(getColorForWorkoutDayName(dayName).id) : '';
        const dayNameBadge = dayName
          ? `<span class="day-name-pill" style="${dayColorStyle}">${escapeHtml(dayName)}</span>`
          : '';

        // Optional daily check-in strip if user logged morning weight / feel on this day
        const ci = checkins[dateKey];
        let checkinStripHtml = '';
        if (ci) {
          const parts = [];
          if (ci.bodyweight !== null && ci.bodyweight !== '' && Number.isFinite(Number(ci.bodyweight))) {
            parts.push(`BW ${formatWeight(ci.bodyweight)}${ci.bodyweightUnit || settings.unit}`);
          }
          const compactMacro = formatCompactMacro(ci);
          if (compactMacro) parts.push(compactMacro);
          if (ci.caffeine && ci.caffeine !== 'None') parts.push(ci.caffeine);
          if (ci.fatigue) parts.push(ci.fatigue);
          if (ci.sleep) parts.push(`Sleep: ${ci.sleep}`);
          if (parts.length > 0) {
            checkinStripHtml = `
              <div class="day-checkin-strip">
                <span class="day-checkin-text">${escapeHtml(parts.join(' · '))}</span>
                <button type="button" class="text-btn" data-open-review-date="${escapeHtml(dateKey)}">Review →</button>
              </div>
            `;
          }
        }

        return `
          <div class="day-group ${isExpanded ? 'expanded' : ''}">
            <div class="day-summary-toggle" data-toggle-history-day="${escapeHtml(dateKey)}" data-is-recent="${isDefaultRecent ? '1' : '0'}" role="button" tabindex="0" aria-expanded="${isExpanded}">
              <div class="day-summary-left">
                <div class="day-summary-title-row">
                  <span class="day-chevron" aria-hidden="true">▸</span>
                  <span class="day-label">${escapeHtml(formatDisplayDate(dateKey))}</span>
                  ${dayNameBadge}
                  <span class="section-meta">${daySets.length} ${daySets.length === 1 ? 'set' : 'sets'}</span>
                </div>
                <div class="day-collapsed-preview">${escapeHtml(previewText)}</div>
              </div>
              <div class="day-header-actions">
                <button type="button" class="mini-action-btn" data-save-date="${escapeHtml(dateKey)}">${dayName ? 'Rename' : 'Name'}</button>
                <button type="button" class="mini-action-btn primary" data-follow-date="${escapeHtml(dateKey)}">Follow</button>
              </div>
            </div>
            ${checkinStripHtml}
            <div class="workout-groups day-sets-collapse ${isExpanded ? '' : 'hidden'}">${cardsHtml}</div>
          </div>
        `;
      })
      .join('');
  }

  // --- TAB 5: PROGRESS VIEW ---
  function renderProgressView() {
    if (progressModeControl) {
      progressModeControl.querySelectorAll('.seg-btn').forEach((btn) => {
        const isAct = btn.dataset.pmode === progressMode;
        btn.classList.toggle('active', isAct);
        btn.setAttribute('aria-checked', String(isAct));
      });
    }

    const isLifts = progressMode === 'lifts';
    const isBw = progressMode === 'bodyweight';
    const isCalendar = progressMode === 'calendar';

    if (progressLiftsPanel) progressLiftsPanel.classList.toggle('hidden', !isLifts);
    if (progressBwPanel) progressBwPanel.classList.toggle('hidden', !isBw);
    if (progressCalendarPanel) progressCalendarPanel.classList.toggle('hidden', !isCalendar);

    if (isBw) {
      renderBodyweightProgressView();
      return;
    }

    if (isCalendar) {
      renderTrainingCalendar();
      return;
    }

    const workouts = getUniqueWorkouts();
    if (workouts.length === 0) {
      progressWorkoutSelect.innerHTML = '<option value="">No workouts yet</option>';
      progressWorkoutSelect.disabled = true;
      progressContent.innerHTML = `
        <div class="empty-state">
          <div class="empty-title">No progress data yet</div>
          <div class="empty-desc">Log sets to see your weight progression, best lifts, and estimated 1RM.</div>
        </div>
      `;
      return;
    }

    // Rebuild static progress containers if replaced by empty state earlier
    if (!document.getElementById('progress-stats')) {
      progressContent.innerHTML = `
        <div class="stats-grid" id="progress-stats"></div>
        <div class="card chart-card">
          <div class="chart-header">
            <h3 class="chart-title">Weight Progression</h3>
            <span class="chart-legend">
              <span class="legend-item"><i class="seg-dot dot-top"></i>Top</span>
              <span class="legend-item"><i class="seg-dot dot-normal"></i>Best</span>
            </span>
          </div>
          <div id="progress-chart" class="chart-container"></div>
        </div>
        <div class="section-header">
          <h2 class="section-title">All Logged Sets</h2>
          <span class="section-meta" id="progress-count-meta"></span>
        </div>
        <div id="progress-entries" class="workout-groups"></div>
      `;
    }

    const statsEl = document.getElementById('progress-stats');
    const chartEl = document.getElementById('progress-chart');
    const entriesEl = document.getElementById('progress-entries');
    const countMetaEl = document.getElementById('progress-count-meta');

    progressWorkoutSelect.disabled = false;
    const prevValue = progressWorkoutSelect.value;
    progressWorkoutSelect.innerHTML = workouts
      .map((w) => `<option value="${escapeHtml(w)}">${escapeHtml(w)}</option>`)
      .join('');

    const selected = workouts.includes(prevValue) ? prevValue : workouts[0];
    progressWorkoutSelect.value = selected;

    const matching = sets
      .filter((s) => s.workout.toLowerCase() === selected.toLowerCase())
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const primaryUnit = matching[0]?.unit || settings.unit;
    const maxWeightSet = matching.reduce((best, cur) =>
      cur.weight > best.weight ? cur : best
    );
    const topSets = matching.filter((s) => s.setType === 'top');
    const bestTopWeight = topSets.length
      ? Math.max(...topSets.map((s) => s.weight))
      : null;

    // Epley estimated 1RM
    const bestE1RM = matching.reduce((best, s) => {
      const e1rm = s.reps === 1 ? s.weight : s.weight * (1 + s.reps / 30);
      return Math.max(best, e1rm);
    }, 0);

    statsEl.innerHTML = `
      <div class="stat-card">
        <div class="stat-value">${formatWeight(maxWeightSet.weight)}<small> ${escapeHtml(primaryUnit)}</small></div>
        <div class="stat-label">Best Weight</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${bestTopWeight !== null ? `${formatWeight(bestTopWeight)}<small> ${escapeHtml(primaryUnit)}</small>` : '—'}</div>
        <div class="stat-label">Top Set PR</div>
      </div>
      <div class="stat-card">
        <div class="stat-value">${bestE1RM > 0 ? `${formatWeight(Math.round(bestE1RM * 10) / 10)}<small> ${escapeHtml(primaryUnit)}</small>` : '—'}</div>
        <div class="stat-label">Est. 1RM</div>
      </div>
    `;

    renderProgressChart(chartEl, matching, primaryUnit);

    countMetaEl.textContent = `${matching.length} ${matching.length === 1 ? 'set' : 'sets'}`;

    // Group matching sets by date
    const byDay = new Map();
    for (const s of matching) {
      if (!byDay.has(s.date)) byDay.set(s.date, []);
      byDay.get(s.date).push(s);
    }
    const dayKeys = Array.from(byDay.keys()).sort((a, b) => b.localeCompare(a));
    const prIds = computePRSetIds();

    entriesEl.innerHTML = dayKeys
      .map((dk) => {
        const daySets = byDay.get(dk).sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );
        return `
          <article class="workout-card">
            <div class="workout-card-header">
              <h3 class="workout-name-title">${escapeHtml(formatDisplayDate(dk))}</h3>
              <span class="section-meta">${daySets.length} ${daySets.length === 1 ? 'set' : 'sets'}</span>
            </div>
            <div class="set-list">
              ${daySets.map((s, idx) => renderSetRowHtml(s, idx + 1, prIds)).join('')}
            </div>
          </article>
        `;
      })
      .join('');
  }

  function renderProgressChart(container, matchingSets, unit) {
    // Aggregate daily peak weight (preferring top set if logged that day)
    const dayMap = new Map();
    for (const s of matchingSets) {
      const existing = dayMap.get(s.date);
      if (!existing) {
        dayMap.set(s.date, { date: s.date, weight: s.weight, isTop: s.setType === 'top' });
      } else {
        if (s.weight > existing.weight || (s.weight === existing.weight && s.setType === 'top')) {
          dayMap.set(s.date, {
            date: s.date,
            weight: s.weight,
            isTop: existing.isTop || s.setType === 'top'
          });
        } else if (s.setType === 'top') {
          existing.isTop = true;
        }
      }
    }

    const points = Array.from(dayMap.values())
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);

    if (points.length === 0) {
      container.innerHTML = '<span class="empty-desc">No chart data</span>';
      return;
    }

    const width = 340;
    const height = 165;
    const padL = 42;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const weights = points.map((p) => p.weight);
    const hasNegative = weights.some((w) => w < 0);
    let minW = Math.min(...weights);
    let maxW = Math.max(...weights);
    if (minW === maxW) {
      minW = hasNegative ? minW - 5 : Math.max(0, minW - 5);
      maxW = maxW + 5;
    } else {
      const span = maxW - minW;
      minW = hasNegative ? minW - span * 0.15 : Math.max(0, minW - span * 0.15);
      maxW = maxW + span * 0.15;
    }

    const getX = (i) =>
      points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW;
    const getY = (w) => padT + plotH - ((w - minW) / (maxW - minW)) * plotH;

    const coords = points.map((p, i) => ({
      ...p,
      x: getX(i),
      y: getY(p.weight)
    }));

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');

    const areaPath =
      coords.length > 1
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : '';

    const yTicks = [minW, (minW + maxW) / 2, maxW];
    const gridLines = yTicks
      .map((val) => {
        const y = getY(val).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#242429" stroke-dasharray="3 3" />
          <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" fill="#71717a" font-size="10">${formatWeight(Math.round(val * 10) / 10)}</text>
        `;
      })
      .join('');

    const labelStep = Math.max(1, Math.ceil(coords.length / 5));
    const xLabels = coords
      .filter((_, i) => i % labelStep === 0 || i === coords.length - 1)
      .map(
        (c) =>
          `<text x="${c.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="#71717a" font-size="10">${formatShortDate(c.date)}</text>`
      )
      .join('');

    const dots = coords
      .map((c) => {
        const fill = c.isTop ? '#f59e0b' : '#ffffff';
        return `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="4.5" fill="${fill}" stroke="#000000" stroke-width="2">
            <title>${c.date}: ${formatWeight(c.weight)} ${escapeHtml(unit)}</title>
          </circle>
        `;
      })
      .join('');

    container.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Weight progression chart">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#ffffff" stop-opacity="0.18" />
            <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
          </linearGradient>
        </defs>
        ${gridLines}
        ${areaPath ? `<path d="${areaPath}" fill="url(#areaGrad)" />` : ''}
        ${coords.length > 1 ? `<path d="${linePath}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${dots}
        ${xLabels}
      </svg>
    `;
  }

  function renderCalendarAndWeight() {
    renderTrainingCalendar();
    renderBodyweightTrend();
  }

  function renderTrainingCalendar() {
    const todayKey = getTodayKey();
    const monthDate = new Date(calendarYear, calendarMonth, 1);
    calMonthTitle.textContent = monthDate.toLocaleDateString(undefined, {
      month: 'long',
      year: 'numeric'
    });

    const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();
    // Monday = 0 ... Sunday = 6
    const firstWeekday = (monthDate.getDay() + 6) % 7;

    const monthPrefix = `${calendarYear}-${String(calendarMonth + 1).padStart(2, '0')}-`;
    const trainedMap = new Map(); // dateKey -> sets[]
    for (const s of sets) {
      if (s.date.startsWith(monthPrefix)) {
        if (!trainedMap.has(s.date)) trainedMap.set(s.date, []);
        trainedMap.get(s.date).push(s);
      }
    }

    calMonthMeta.textContent = `${trainedMap.size} ${trainedMap.size === 1 ? 'session' : 'sessions'} this month`;

    const cells = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push('<div class="cal-cell empty"></div>');
    }

    const legendMap = new Map(); // canonicalKey -> { label, hex }
    const routineColorMap = buildDistinctRoutineColorMap();

    for (let day = 1; day <= daysInMonth; day++) {
      const dk = `${monthPrefix}${String(day).padStart(2, '0')}`;
      const daySets = trainedMap.get(dk) || [];
      const trained = daySets.length > 0;
      const ci = checkins[dk];
      const hasBw =
        ci &&
        ci.bodyweight !== null &&
        ci.bodyweight !== '' &&
        Number.isFinite(Number(ci.bodyweight));

      const rawRoutineName = (dayNames[dk] || '').trim();
      const canonicalKey = normalizeRoutineKey(rawRoutineName);
      const displayLabel = rawRoutineName ? getCanonicalRoutineDisplayName(rawRoutineName) : 'Workout';
      const color = canonicalKey
        ? routineColorMap.get(canonicalKey) || getColorForWorkoutDayName(rawRoutineName)
        : TEMPLATE_COLORS[6]; // Silver for unnamed Workout

      if (trained) {
        const legendKey = canonicalKey || '__unnamed__';
        if (!legendMap.has(legendKey)) {
          legendMap.set(legendKey, { label: displayLabel, hex: color.hex });
        }
      }

      const classes = ['cal-cell'];
      if (dk === todayKey) classes.push('today');
      if (trained) classes.push('trained');
      if (dk === selectedCalendarDate) classes.push('selected');

      const styleAttr = trained
        ? `style="--cal-bg:${color.bg};--cal-border:${color.border};"`
        : '';

      const trainedDotHtml = trained
        ? `<span class="cal-dot" style="background:${color.hex}"></span>`
        : '';
      const bwText = hasBw ? formatWeight(ci.bodyweight) : '';

      cells.push(`
        <button type="button" class="${classes.join(' ')}" data-cal-date="${dk}" ${styleAttr}>
          <span class="cal-cell-top">
            <span class="cal-day-num">${day}</span>
            ${trainedDotHtml}
          </span>
          <span class="cal-bw-val">${escapeHtml(bwText)}</span>
        </button>
      `);
    }

    calGrid.innerHTML = cells.join('');

    const sortedLegend = Array.from(legendMap.values()).sort((a, b) =>
      a.label.localeCompare(b.label, undefined, { numeric: true, sensitivity: 'base' })
    );
    const legendItems = sortedLegend.map(
      (item) =>
        `<span class="legend-item"><i class="seg-dot" style="background:${item.hex}"></i>${escapeHtml(item.label)}</span>`
    );
    legendItems.push(
      '<span class="legend-item"><span class="cal-legend-bw">70.5</span>Morning BW</span>'
    );
    calLegend.innerHTML = legendItems.join('');

    renderSelectedCalendarDetail();
  }

  function renderSelectedCalendarDetail() {
    if (!selectedCalendarDate) {
      calDayDetail.classList.add('hidden');
      return;
    }

    const dk = selectedCalendarDate;
    const daySets = sets
      .filter((s) => s.date === dk)
      .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const ci = checkins[dk];
    const rName = (dayNames[dk] || '').trim();
    const color = getColorForWorkoutDayName(rName);

    const hasBw =
      ci &&
      ci.bodyweight !== null &&
      ci.bodyweight !== '' &&
      Number.isFinite(Number(ci.bodyweight));

    if (daySets.length === 0 && !ci) {
      calDayDetail.innerHTML = `
        <div class="cal-detail-top">
          <span class="cal-detail-date">${escapeHtml(formatDisplayDate(dk))}</span>
          <button type="button" class="text-btn" data-open-review-date="${escapeHtml(dk)}">Check-in →</button>
        </div>
        <div class="cal-detail-body">Rest day — no workout sets or morning weight logged.</div>
      `;
      calDayDetail.classList.remove('hidden');
      return;
    }

    const exercises = extractOrderedExercises(daySets);
    const bodyLines = [];
    if (exercises.length > 0) {
      bodyLines.push(`${daySets.length} ${daySets.length === 1 ? 'set' : 'sets'}: ${exercises.join(' · ')}`);
    }
    if (ci) {
      const ciParts = [];
      if (hasBw) ciParts.push(`Morning BW: ${formatWeight(ci.bodyweight)} ${ci.bodyweightUnit || settings.unit}`);
      const compactMacro = formatCompactMacro(ci);
      if (compactMacro) ciParts.push(compactMacro);
      if (ci.caffeine && ci.caffeine !== 'None') ciParts.push(ci.caffeine);
      if (ci.fatigue) ciParts.push(`Energy: ${ci.fatigue}`);
      if (ci.sleep) ciParts.push(`Sleep: ${ci.sleep}`);
      if (ciParts.length > 0) bodyLines.push(ciParts.join(' · '));
    }

    const badgeHtml = rName
      ? `<span class="day-name-pill" style="${getColorStyleVars(color.id)}">${escapeHtml(rName)}</span>`
      : '';

    calDayDetail.innerHTML = `
      <div class="cal-detail-top">
        <div class="cal-detail-title-row">
          <span class="cal-detail-date">${escapeHtml(formatDisplayDate(dk))}</span>
          ${badgeHtml}
        </div>
      </div>
      <div class="cal-detail-body">${bodyLines.map((l) => `<div>${escapeHtml(l)}</div>`).join('')}</div>
      <div class="cal-detail-actions">
        ${daySets.length > 0 ? `<button type="button" class="mini-action-btn primary" data-follow-date="${escapeHtml(dk)}">Follow</button>` : ''}
        <button type="button" class="mini-action-btn" data-open-review-date="${escapeHtml(dk)}">Open Review</button>
      </div>
    `;
    calDayDetail.classList.remove('hidden');
  }

  function renderBodyweightProgressView() {
    if (bwLogDate && !bwLogDate.value) {
      bwLogDate.value = getTodayKey();
    }
    if (bwLogInput) {
      bwLogInput.placeholder = settings.unit;
    }
    if (bwTargetBtn) {
      bwTargetBtn.textContent =
        settings.targetWeight !== null
          ? `Target: ${formatWeight(settings.targetWeight)} ${settings.unit}`
          : 'Set Target';
    }
    if (reminderWeekdayTime) reminderWeekdayTime.value = settings.reminderWeekday || '08:05';
    if (reminderWeekendTime) reminderWeekendTime.value = settings.reminderWeekend || '11:00';
    if (bwReminderStatus) {
      bwReminderStatus.textContent = `Mon–Fri ${settings.reminderWeekday || '08:05'} · Sat–Sun ${settings.reminderWeekend || '11:00'}`;
    }
    if (bwRangePills) {
      bwRangePills.querySelectorAll('.bw-range-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.range === bwChartRange);
      });
    }

    const entries = Object.keys(checkins)
      .map((dk) => {
        const ci = checkins[dk];
        if (
          !ci ||
          ci.bodyweight === null ||
          ci.bodyweight === undefined ||
          ci.bodyweight === '' ||
          !Number.isFinite(Number(ci.bodyweight)) ||
          Number(ci.bodyweight) <= 0
        ) {
          return null;
        }
        return {
          date: dk,
          weight: Number(ci.bodyweight),
          unit: ci.bodyweightUnit || settings.unit
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.date.localeCompare(b.date));

    if (entries.length === 0) {
      bwTrendMeta.textContent = '0 weigh-ins';
      bwStatsGrid.innerHTML = '';
      if (bwTargetLegend) bwTargetLegend.classList.add('hidden');
      bwTrendChart.innerHTML =
        '<span class="empty-desc">Log your fasted morning weight above to track your progress.</span>';
      bwHistoryMeta.textContent = '0 entries';
      bwHistoryList.innerHTML =
        '<div class="empty-state" style="border:none"><div class="empty-desc">No weigh-ins recorded yet.</div></div>';
      return;
    }

    const primaryUnit = entries[entries.length - 1].unit;
    const sameUnit = entries.filter((e) => e.unit === primaryUnit);
    const latest = sameUnit[sameUnit.length - 1];
    const todayKey = getTodayKey();
    const sevenDaysAgo = shiftDateKey(todayKey, -6);

    const last7 = sameUnit.filter((e) => e.date >= sevenDaysAgo);
    const avg7 =
      last7.length > 0
        ? Math.round((last7.reduce((sum, e) => sum + e.weight, 0) / last7.length) * 10) / 10
        : null;

    // Filter points for selected chart timeframe
    let points = sameUnit;
    if (bwChartRange === '14') {
      const cutoff = shiftDateKey(todayKey, -13);
      points = sameUnit.filter((e) => e.date >= cutoff);
      if (points.length === 0) points = sameUnit.slice(-14);
    } else if (bwChartRange === '30') {
      const cutoff = shiftDateKey(todayKey, -29);
      points = sameUnit.filter((e) => e.date >= cutoff);
      if (points.length === 0) points = sameUnit.slice(-30);
    }

    const rangeDelta =
      points.length >= 2
        ? Math.round((points[points.length - 1].weight - points[0].weight) * 10) / 10
        : null;
    const lowest = Math.min(...sameUnit.map((e) => e.weight));
    const target = settings.targetWeight;
    const toGoal =
      target !== null ? Math.round((latest.weight - target) * 10) / 10 : null;

    bwTrendMeta.textContent = `${points.length} ${points.length === 1 ? 'weigh-in' : 'weigh-ins'} shown`;

    const fourthLabel = target !== null ? 'To Target' : 'Lowest';
    const fourthVal =
      target !== null
        ? toGoal === 0
          ? 'Hit!'
          : `${toGoal > 0 ? '-' : '+'}${formatWeight(Math.abs(toGoal))}`
        : formatWeight(lowest);

    bwStatsGrid.innerHTML = `
      <div class="weekly-stat-box">
        <div class="weekly-stat-val">${formatWeight(latest.weight)}</div>
        <div class="weekly-stat-lbl">Latest ${escapeHtml(primaryUnit)}</div>
      </div>
      <div class="weekly-stat-box">
        <div class="weekly-stat-val">${avg7 !== null ? formatWeight(avg7) : '—'}</div>
        <div class="weekly-stat-lbl">7D Avg</div>
      </div>
      <div class="weekly-stat-box">
        <div class="weekly-stat-val">${rangeDelta !== null ? `${rangeDelta > 0 ? '+' : ''}${formatWeight(rangeDelta)}` : '—'}</div>
        <div class="weekly-stat-lbl">${bwChartRange === 'all' ? 'Total Δ' : `${bwChartRange}D Δ`}</div>
      </div>
      <div class="weekly-stat-box">
        <div class="weekly-stat-val">${fourthVal}</div>
        <div class="weekly-stat-lbl">${fourthLabel}</div>
      </div>
    `;

    // Compute 7-day rolling average for each plotted point
    const movingAvgs = points.map((p) => {
      const winStart = shiftDateKey(p.date, -6);
      const win = sameUnit.filter((e) => e.date >= winStart && e.date <= p.date);
      const avg = win.reduce((s, e) => s + e.weight, 0) / win.length;
      return Math.round(avg * 10) / 10;
    });

    const width = 340;
    const height = 180;
    const padL = 44;
    const padR = 16;
    const padT = 18;
    const padB = 28;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const allY = [...points.map((p) => p.weight), ...movingAvgs];
    const showTargetLine =
      target !== null &&
      Math.abs(target - latest.weight) <= Math.max(15, (Math.max(...allY) - Math.min(...allY)) * 2.5);
    if (showTargetLine) allY.push(target);
    if (bwTargetLegend) bwTargetLegend.classList.toggle('hidden', !showTargetLine);

    let minW = Math.min(...allY);
    let maxW = Math.max(...allY);
    if (minW === maxW) {
      minW = Math.max(0, minW - 1);
      maxW = maxW + 1;
    } else {
      const span = maxW - minW;
      minW = Math.max(0, minW - span * 0.16);
      maxW = maxW + span * 0.16;
    }

    const getX = (i) =>
      points.length === 1 ? padL + plotW / 2 : padL + (i / (points.length - 1)) * plotW;
    const getY = (w) => padT + plotH - ((w - minW) / (maxW - minW)) * plotH;

    const coords = points.map((p, i) => ({
      ...p,
      x: getX(i),
      y: getY(p.weight),
      avgY: getY(movingAvgs[i])
    }));

    const linePath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const avgPath = coords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.avgY.toFixed(1)}`)
      .join(' ');
    const areaPath =
      coords.length > 1
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : '';

    const yTicks = [minW, (minW + maxW) / 2, maxW];
    const gridLines = yTicks
      .map((val) => {
        const y = getY(val).toFixed(1);
        return `
          <line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#242429" stroke-dasharray="3 3" />
          <text x="${padL - 8}" y="${Number(y) + 4}" text-anchor="end" fill="#71717a" font-size="10">${formatWeight(Math.round(val * 10) / 10)}</text>
        `;
      })
      .join('');

    const targetLineSvg = showTargetLine
      ? `<line x1="${padL}" y1="${getY(target).toFixed(1)}" x2="${width - padR}" y2="${getY(target).toFixed(1)}" stroke="#f59e0b" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.85" />`
      : '';

    const labelStep = Math.max(1, Math.ceil(coords.length / 5));
    const xLabels = coords
      .filter((_, i) => i % labelStep === 0 || i === coords.length - 1)
      .map(
        (c) =>
          `<text x="${c.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" fill="#71717a" font-size="10">${formatShortDate(c.date)}</text>`
      )
      .join('');

    const dots = coords
      .map(
        (c) => `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="3.8" fill="#38bdf8" stroke="#000000" stroke-width="1.8">
            <title>${c.date}: ${formatWeight(c.weight)} ${escapeHtml(primaryUnit)}</title>
          </circle>
        `
      )
      .join('');

    bwTrendChart.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Body weight progress chart">
        <defs>
          <linearGradient id="bwAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.24" />
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
          </linearGradient>
        </defs>
        ${gridLines}
        ${targetLineSvg}
        ${areaPath ? `<path d="${areaPath}" fill="url(#bwAreaGrad)" />` : ''}
        ${coords.length > 1 ? `<path d="${linePath}" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />` : ''}
        ${coords.length > 1 ? `<path d="${avgPath}" fill="none" stroke="#e4e4e7" stroke-width="1.5" stroke-dasharray="4 3" opacity="0.85" />` : ''}
        ${dots}
        ${xLabels}
      </svg>
    `;

    // Render Weigh-in History List (newest first)
    bwHistoryMeta.textContent = `${sameUnit.length} ${sameUnit.length === 1 ? 'entry' : 'entries'}`;
    const desc = [...sameUnit].reverse();
    bwHistoryList.innerHTML = desc
      .map((entry, idx) => {
        const prev = desc[idx + 1];
        let deltaHtml = '';
        if (prev) {
          const d = Math.round((entry.weight - prev.weight) * 10) / 10;
          if (d !== 0) {
            const cls = d < 0 ? 'down' : 'up';
            deltaHtml = `<span class="bw-delta-pill ${cls}">${d > 0 ? '+' : ''}${formatWeight(d)}</span>`;
          }
        }
        const routine = (dayNames[entry.date] || '').trim();
        return `
          <div class="bw-history-row" data-bw-edit-date="${entry.date}" data-bw-edit-val="${formatWeight(entry.weight)}">
            <div class="bw-history-left">
              <span class="bw-history-date">${escapeHtml(formatDisplayDate(entry.date))}</span>
              <span class="bw-history-sub">${entry.date}${routine ? ` · ${escapeHtml(routine)}` : ''}</span>
            </div>
            <div class="bw-history-right">
              ${deltaHtml}
              <span class="bw-history-val">${formatWeight(entry.weight)} ${escapeHtml(entry.unit)}</span>
              <button type="button" class="tpl-ctrl-btn danger" data-bw-delete-date="${entry.date}" aria-label="Delete weigh-in">✕</button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // --- CRUD Actions ---
  function handleLogSubmit(e) {
    e.preventDefault();
    const workout = normalizeWorkoutName(workoutInput.value);
    const weight = parseWeightValue(weightInput.value);
    const reps = parseInt(repsInput.value, 10);
    const partialReps = partialRepsInput ? parsePartialRepsValue(partialRepsInput.value) : 0;
    const remark = remarkInput.value.trim();

    if (!workout) {
      workoutInput.focus();
      showToast('Enter a workout name');
      return;
    }
    if (!Number.isFinite(weight)) {
      weightInput.focus();
      showToast('Enter a valid weight');
      return;
    }
    if (!Number.isFinite(reps) || reps < 1) {
      repsInput.focus();
      showToast('Enter valid reps');
      return;
    }

    const loggedType = selectedSetType;
    const newSet = {
      id: generateId(),
      date: getTodayKey(),
      createdAt: new Date().toISOString(),
      workout,
      weight,
      unit: settings.unit,
      setType: loggedType,
      reps,
      partialReps,
      restTime: selectedRestTime,
      remark
    };

    sets.push(newSet);
    saveSets();

    // Sync active exercise highlight & auto-advance set type (e.g. 2 Top -> Backoff)
    let nextSetNotice = '';
    if (activePlan) {
      if (!dayNames[newSet.date] && activePlan.name) {
        dayNames[newSet.date] = activePlan.name;
        saveDayNames();
      }
      const matchIdx = activePlan.exercises.findIndex(
        (ex) => ex.name.toLowerCase() === workout.toLowerCase()
      );
      if (matchIdx !== -1) {
        activePlan.activeIndex = matchIdx;
        saveActivePlan();

        const matchedEx = activePlan.exercises[matchIdx];
        const prog = getExercisePlanProgress(matchedEx);
        if (prog && prog.hasExplicitPlan) {
          if (prog.nextSlot) {
            if (prog.nextSlot.setType !== selectedSetType) {
              setFormType(prog.nextSlot.setType);
              const nextMeta = SET_TYPE_META[prog.nextSlot.setType] || SET_TYPE_META.normal;
              nextSetNotice = ` · Next: ${nextMeta.label}`;
            }
          } else if (prog.loggedCount === prog.totalPlanned) {
            nextSetNotice = ` · Done (${prog.loggedCount}/${prog.totalPlanned})`;
          }
        }
      }
    }

    // Keep workout, weight, and reps populated for fast consecutive set logging; clear partial reps & remark
    if (partialRepsInput) partialRepsInput.value = '';
    syncPartialRepsBarUI();
    remarkInput.value = '';
    syncRemarkChipHighlights(remarkInput, remarkQuickChips);
    updateLogExtrasSummary();
    updateHeader();
    renderLogView();

    const typeLabel = SET_TYPE_META[loggedType].label;
    const isNewPR = computePRSetIds().has(newSet.id);
    const prPrefix = isNewPR ? '🏆 NEW PR! · ' : '';
    const undoSetId = newSet.id;
    const prevRemark = remark;
    const prevPartial = partialReps;
    showToast(`${prPrefix}${typeLabel} · ${formatWeight(weight)}${settings.unit} × ${formatRepsCompact(reps, partialReps)}${nextSetNotice}`, {
      duration: 3600,
      actionLabel: 'Undo',
      onAction: () => {
        const beforeLen = sets.length;
        sets = sets.filter((s) => s.id !== undoSetId);
        if (sets.length === beforeLen) return;
        saveSets();
        setFormType(loggedType);
        if (partialRepsInput && prevPartial > 0) {
          partialRepsInput.value = String(prevPartial);
          syncPartialRepsBarUI();
        }
        if (prevRemark) {
          remarkInput.value = prevRemark;
          syncRemarkChipHighlights(remarkInput, remarkQuickChips);
          updateLogExtrasSummary();
        }
        refreshActiveView();
        showToast(`Undid ${workout} set`);
      }
    });
  }

  function openEditModal(setId) {
    const item = sets.find((s) => s.id === setId);
    if (!item) return;

    editIdInput.value = item.id;
    editWorkoutInput.value = item.workout;
    editWeightInput.value = formatWeight(item.weight);
    syncWeightSignUI(editWeightInput, editWeightSignBtn);
    editRepsInput.value = String(item.reps);
    if (editPartialRepsInput) {
      const p = getSetPartialReps(item);
      editPartialRepsInput.value = p > 0 ? String(p) : '';
    }
    editRemarkInput.value = item.remark || '';
    editUnitLabel.textContent = item.unit || settings.unit;
    setEditFormType(item.setType || 'normal');
    setEditRestTime(item.restTime || '');
    syncRemarkChipHighlights(editRemarkInput, editRemarkQuickChips);

    editModal.classList.remove('hidden');
  }

  function closeEditModal() {
    editModal.classList.add('hidden');
  }

  function handleEditSubmit(e) {
    e.preventDefault();
    const id = editIdInput.value;
    const item = sets.find((s) => s.id === id);
    if (!item) return;

    const workout = normalizeWorkoutName(editWorkoutInput.value);
    const weight = parseWeightValue(editWeightInput.value);
    const reps = parseInt(editRepsInput.value, 10);
    const partialReps = editPartialRepsInput ? parsePartialRepsValue(editPartialRepsInput.value) : 0;
    const remark = editRemarkInput.value.trim();

    if (!workout || !Number.isFinite(weight) || !Number.isFinite(reps) || reps < 1) {
      showToast('Please check your inputs');
      return;
    }

    item.workout = workout;
    item.weight = weight;
    item.reps = reps;
    item.partialReps = partialReps;
    item.setType = editSetType;
    item.restTime = editRestTime;
    item.remark = remark;

    saveSets();
    closeEditModal();
    refreshActiveView();
    showToast('Set updated');
  }

  function handleDeleteSet() {
    const id = editIdInput.value;
    sets = sets.filter((s) => s.id !== id);
    saveSets();
    closeEditModal();
    refreshActiveView();
    showToast('Set deleted');
  }

  function refreshActiveView() {
    updateHeader();
    if (activeTab === 'log') renderLogView();
    if (activeTab === 'templates') renderTemplatesView();
    if (activeTab === 'review') renderReviewView();
    if (activeTab === 'history') renderHistoryView();
    if (activeTab === 'progress') renderProgressView();
  }

  // --- Backup / Restore & GitHub Cloud Auto-Sync ---
  function buildBackupPayload() {
    return {
      app: 'IronLog',
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      settings,
      sets,
      templates,
      dayNames,
      checkins,
      weeklyCheckins,
      customAlts,
      coachPlans
    };
  }

  function hasAnyLocalData() {
    return (
      sets.length > 0 ||
      templates.length > 0 ||
      Object.keys(checkins).length > 0 ||
      Object.keys(weeklyCheckins).length > 0
    );
  }

  function applyImportedBackupPayload(parsed) {
    const incoming = Array.isArray(parsed) ? parsed : parsed.sets;
    if (!Array.isArray(incoming)) throw new Error('Invalid format');

    suppressAutoSync = true;
    try {
      const valid = incoming.filter(
        (s) =>
          s &&
          typeof s.workout === 'string' &&
          Number.isFinite(Number(s.weight)) &&
          Number.isFinite(Number(s.reps))
      );

      const existingIds = new Set(sets.map((s) => s.id));
      let added = 0;
      for (const item of valid) {
        const id = item.id || generateId();
        if (!existingIds.has(id)) {
          sets.push({
            id,
            date: item.date || getTodayKey(new Date(item.createdAt || Date.now())),
            createdAt: item.createdAt || new Date().toISOString(),
            workout: normalizeWorkoutName(item.workout),
            weight: Number(item.weight),
            unit: item.unit === 'lb' ? 'lb' : 'kg',
            setType: ['top', 'backoff', 'normal'].includes(item.setType) ? item.setType : 'normal',
            reps: Math.max(1, parseInt(item.reps, 10)),
            partialReps: parsePartialRepsValue(item.partialReps),
            restTime: typeof item.restTime === 'string' ? item.restTime : '',
            remark: typeof item.remark === 'string' ? item.remark : ''
          });
          existingIds.add(id);
          added++;
        }
      }
      saveSets();

      // Restore settings if present
      if (parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings)) {
        if (parsed.settings.unit === 'lb' || parsed.settings.unit === 'kg') {
          settings.unit = parsed.settings.unit;
        }
        if (typeof parsed.settings.goal === 'string' && parsed.settings.goal) {
          settings.goal = parsed.settings.goal;
        }
        if (parsed.settings.promptLang === 'en' || parsed.settings.promptLang === 'zh') {
          settings.promptLang = parsed.settings.promptLang;
        }
        if (['screenshot', 'manual', 'none'].includes(parsed.settings.singleDayNutrition)) {
          settings.singleDayNutrition = parsed.settings.singleDayNutrition;
        }
        if (
          parsed.settings.targetWeight !== null &&
          parsed.settings.targetWeight !== undefined &&
          Number.isFinite(Number(parsed.settings.targetWeight)) &&
          Number(parsed.settings.targetWeight) > 0
        ) {
          settings.targetWeight = Number(parsed.settings.targetWeight);
        }
        if (
          typeof parsed.settings.reminderWeekday === 'string' &&
          /^\d{2}:\d{2}$/.test(parsed.settings.reminderWeekday)
        ) {
          settings.reminderWeekday = parsed.settings.reminderWeekday;
        }
        if (
          typeof parsed.settings.reminderWeekend === 'string' &&
          /^\d{2}:\d{2}$/.test(parsed.settings.reminderWeekend)
        ) {
          settings.reminderWeekend = parsed.settings.reminderWeekend;
        }
        saveSettings();
        applyUnitUI();
      }

      // Import templates
      if (Array.isArray(parsed.templates)) {
        const existingTplIds = new Set(templates.map((t) => t.id));
        const existingTplNames = new Set(templates.map((t) => t.name.toLowerCase()));
        for (const t of parsed.templates) {
          if (!t || typeof t.name !== 'string') continue;
          const exercises = Array.isArray(t.exercises)
            ? normalizeExerciseList(t.exercises)
            : Array.isArray(t.items)
              ? normalizeExerciseList(t.items)
              : [];
          const cleanName = normalizeWorkoutName(t.name);
          if (exercises.length > 0 && cleanName) {
            const id = t.id || generateId();
            if (!existingTplIds.has(id) && !existingTplNames.has(cleanName.toLowerCase())) {
              templates.push({
                id,
                name: cleanName,
                color: TEMPLATE_COLORS.some((c) => c.id === t.color)
                  ? t.color
                  : getNextAutoColorId(),
                createdAt: t.createdAt || new Date().toISOString(),
                exercises
              });
              existingTplIds.add(id);
              existingTplNames.add(cleanName.toLowerCase());
            }
          }
        }
        saveTemplates();
      }

      // Import day names
      if (parsed.dayNames && typeof parsed.dayNames === 'object' && !Array.isArray(parsed.dayNames)) {
        for (const [dk, name] of Object.entries(parsed.dayNames)) {
          if (typeof name === 'string' && name.trim() && !dayNames[dk]) {
            dayNames[dk] = normalizeWorkoutName(name);
          }
        }
        saveDayNames();
      }

      // Import daily check-ins
      if (parsed.checkins && typeof parsed.checkins === 'object' && !Array.isArray(parsed.checkins)) {
        for (const [dk, ci] of Object.entries(parsed.checkins)) {
          if (ci && typeof ci === 'object' && !checkins[dk]) {
            checkins[dk] = ci;
          }
        }
        saveCheckins();
      }

      // Import weekly Sunday check-ins
      if (
        parsed.weeklyCheckins &&
        typeof parsed.weeklyCheckins === 'object' &&
        !Array.isArray(parsed.weeklyCheckins)
      ) {
        for (const [wk, wci] of Object.entries(parsed.weeklyCheckins)) {
          if (wci && typeof wci === 'object' && !weeklyCheckins[wk]) {
            weeklyCheckins[wk] = wci;
          }
        }
        saveWeeklyCheckins();
      }

      // Import custom alternatives
      if (parsed.customAlts && typeof parsed.customAlts === 'object' && !Array.isArray(parsed.customAlts)) {
        for (const [k, v] of Object.entries(parsed.customAlts)) {
          const cleanKey = normalizeWorkoutName(k).toLowerCase();
          const incomingAlts = normalizeAltsArray(v, cleanKey);
          if (cleanKey && incomingAlts.length > 0) {
            customAlts[cleanKey] = normalizeAltsArray(
              [...(customAlts[cleanKey] || []), ...incomingAlts],
              cleanKey
            );
          }
        }
        saveCustomAlts();
      }

      // Import Gemini Coach plans
      if (parsed.coachPlans && typeof parsed.coachPlans === 'object') {
        const incomingCoach = normalizeCoachPlansObj(parsed.coachPlans);
        for (const [k, v] of Object.entries(incomingCoach.routines)) {
          if (!coachPlans.routines[k]) coachPlans.routines[k] = v;
        }
        for (const [k, v] of Object.entries(incomingCoach.exercises)) {
          if (!coachPlans.exercises[k]) coachPlans.exercises[k] = v;
        }
        saveCoachPlans();
      }

      return added;
    } finally {
      suppressAutoSync = false;
    }
  }

  function handleExport() {
    const payload = buildBackupPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ironlog-backup-${getTodayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Backup exported');
  }

  function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const added = applyImportedBackupPayload(parsed);
        backupModal.classList.add('hidden');
        refreshActiveView();
        scheduleCloudSync();
        showToast(`Imported ${added} ${added === 1 ? 'set' : 'sets'}`);
      } catch {
        showToast('Invalid backup file');
      } finally {
        importInput.value = '';
      }
    };
    reader.readAsText(file);
  }

  function normalizeRepoSlug(raw) {
    return String(raw || '')
      .trim()
      .replace(/^https?:\/\/github\.com\//i, '')
      .replace(/\.git$/i, '')
      .replace(/^\/+|\/+$/g, '');
  }

  function isCloudConfigured() {
    return Boolean(cloudConfig.repo && cloudConfig.token);
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  function base64ToUtf8(b64) {
    const clean = String(b64 || '').replace(/\s+/g, '');
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  function formatRelativeSyncTime(iso) {
    if (!iso) return 'Never';
    try {
      const dt = new Date(iso);
      const diffSec = Math.max(0, Math.floor((Date.now() - dt.getTime()) / 1000));
      if (diffSec < 60) return 'Just now';
      if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
      return dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  }

  function updateCloudStatusUI() {
    const configured = isCloudConfigured();

    if (cloudHeaderBtn) {
      cloudHeaderBtn.classList.toggle('hidden', !configured);
    }
    const isRetrying = Boolean(cloudRetryTimer);
    if (configured && cloudHeaderDot && cloudHeaderText) {
      cloudHeaderDot.classList.remove('syncing', 'pending', 'error');
      if (isCloudSyncing) {
        cloudHeaderDot.classList.add('syncing');
        cloudHeaderText.textContent = 'Syncing';
      } else if (isRetrying) {
        cloudHeaderDot.classList.add('pending');
        cloudHeaderText.textContent = 'Retry';
      } else if (cloudConfig.lastError) {
        cloudHeaderDot.classList.add('error');
        cloudHeaderText.textContent = 'Sync Err';
      } else if (cloudConfig.pending) {
        cloudHeaderDot.classList.add('pending');
        cloudHeaderText.textContent = 'Pending';
      } else {
        cloudHeaderText.textContent = 'Synced';
      }
    }

    if (settingsCloudStatus) {
      if (!configured) {
        settingsCloudStatus.textContent = 'Off · Tap to connect private repo';
      } else if (isCloudSyncing) {
        settingsCloudStatus.textContent = `Syncing to ${cloudConfig.repo}...`;
      } else if (isRetrying) {
        settingsCloudStatus.textContent = `Network glitch · Auto-retrying (${cloudRetryAttempt}/${CLOUD_RETRY_DELAYS.length})...`;
      } else if (cloudConfig.lastError) {
        settingsCloudStatus.textContent = `Error · ${cloudConfig.lastError}`;
      } else if (cloudConfig.pending) {
        settingsCloudStatus.textContent = `Pending sync · ${cloudConfig.repo}`;
      } else {
        settingsCloudStatus.textContent = `Synced ${formatRelativeSyncTime(cloudConfig.lastSyncedAt)} · ${cloudConfig.repo}`;
      }
    }

    if (openCloudModalBtn) {
      openCloudModalBtn.textContent = configured ? 'Manage' : 'Setup';
    }

    if (cloudStatusNote) {
      if (!configured) {
        cloudStatusNote.textContent = 'Not connected yet. Create a Private GitHub repo (e.g. lazyrat021/gymlog-data) and paste a token with Contents: Read & Write permission.';
      } else if (isCloudSyncing) {
        cloudStatusNote.textContent = `Syncing backup to ${cloudConfig.repo}...`;
      } else if (isRetrying) {
        cloudStatusNote.textContent = `Temporary network issue (${cloudConfig.lastError || 'offline'}) · Auto-retrying (${cloudRetryAttempt}/${CLOUD_RETRY_DELAYS.length})...`;
      } else if (cloudConfig.lastError) {
        cloudStatusNote.textContent = `Last sync failed: ${cloudConfig.lastError}`;
      } else if (cloudConfig.lastSyncedAt) {
        cloudStatusNote.textContent = `Connected to ${cloudConfig.repo} · Last synced: ${formatRelativeSyncTime(cloudConfig.lastSyncedAt)} (${sets.length} sets, ${templates.length} templates)`;
      } else {
        cloudStatusNote.textContent = `Connected to ${cloudConfig.repo} · Ready to backup or restore.`;
      }
    }

    if (cloudCopyLinkBtn) {
      cloudCopyLinkBtn.classList.toggle('hidden', !configured);
    }

    if (cloudDisconnectBtn) {
      cloudDisconnectBtn.classList.toggle('hidden', !configured);
    }
  }

  function openCloudModal() {
    backupModal.classList.add('hidden');
    cloudRepoInput.value = cloudConfig.repo || 'lazyrat021/gymlog-data';
    cloudTokenInput.value = cloudConfig.token || '';
    cloudAutoCheckbox.checked = cloudConfig.autoSync !== false;
    updateCloudStatusUI();
    cloudModal.classList.remove('hidden');
  }

  function closeCloudModal() {
    cloudModal.classList.add('hidden');
  }

  function clearCloudRetryTimer(resetAttempts = false) {
    if (cloudRetryTimer) {
      clearTimeout(cloudRetryTimer);
      cloudRetryTimer = null;
    }
    if (resetAttempts) {
      cloudRetryAttempt = 0;
    }
  }

  function scheduleCloudSync() {
    if (suppressAutoSync || !isCloudConfigured() || !cloudConfig.autoSync) return;
    cloudConfig.pending = true;
    clearCloudRetryTimer(true);
    saveCloudConfig();

    if (isCloudSyncing) {
      cloudSyncQueued = true;
      return;
    }

    clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      syncWithGitHub({ manual: false });
    }, 3000);
  }

  function normalizeIncomingSet(item) {
    if (
      !item ||
      typeof item.workout !== 'string' ||
      !Number.isFinite(Number(item.weight)) ||
      !Number.isFinite(Number(item.reps))
    ) {
      return null;
    }
    return {
      id: item.id || generateId(),
      date: item.date || getTodayKey(new Date(item.createdAt || Date.now())),
      createdAt: item.createdAt || new Date().toISOString(),
      workout: normalizeWorkoutName(item.workout),
      weight: Number(item.weight),
      unit: item.unit === 'lb' ? 'lb' : 'kg',
      setType: ['top', 'backoff', 'normal'].includes(item.setType) ? item.setType : 'normal',
      reps: Math.max(1, parseInt(item.reps, 10)),
      partialReps: parsePartialRepsValue(item.partialReps),
      restTime: typeof item.restTime === 'string' ? item.restTime : '',
      remark: typeof item.remark === 'string' ? item.remark : ''
    };
  }

  function normalizeIncomingTemplate(t, idx) {
    if (!t || typeof t.name !== 'string') return null;
    const exercises = Array.isArray(t.exercises)
      ? normalizeExerciseList(t.exercises)
      : Array.isArray(t.items)
        ? normalizeExerciseList(t.items)
        : [];
    const cleanName = normalizeWorkoutName(t.name);
    if (exercises.length === 0 || !cleanName) return null;
    const fallbackColor = TEMPLATE_COLORS[idx % TEMPLATE_COLORS.length].id;
    const createdAt = t.createdAt || new Date().toISOString();
    return {
      id: t.id || generateId(),
      name: cleanName,
      color: TEMPLATE_COLORS.some((c) => c.id === t.color) ? t.color : fallbackColor,
      createdAt,
      updatedAt: t.updatedAt || createdAt,
      exercises
    };
  }

  function applyCloudSnapshot(parsed, { mode = 'replace' } = {}) {
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid cloud backup format');
    const incomingSetsRaw = Array.isArray(parsed) ? parsed : parsed.sets;
    if (!Array.isArray(incomingSetsRaw)) throw new Error('Invalid cloud backup format');

    suppressAutoSync = true;
    try {
      const remoteSets = incomingSetsRaw.map(normalizeIncomingSet).filter(Boolean);
      const remoteTemplates = Array.isArray(parsed.templates)
        ? parsed.templates.map((t, idx) => normalizeIncomingTemplate(t, idx)).filter(Boolean)
        : [];

      if (mode === 'replace') {
        sets = remoteSets;
        templates = remoteTemplates;

        dayNames = {};
        if (parsed.dayNames && typeof parsed.dayNames === 'object' && !Array.isArray(parsed.dayNames)) {
          for (const [dk, name] of Object.entries(parsed.dayNames)) {
            if (typeof name === 'string' && name.trim()) {
              dayNames[dk] = normalizeWorkoutName(name);
            }
          }
        }

        checkins = {};
        if (parsed.checkins && typeof parsed.checkins === 'object' && !Array.isArray(parsed.checkins)) {
          for (const [dk, ci] of Object.entries(parsed.checkins)) {
            if (ci && typeof ci === 'object') checkins[dk] = ci;
          }
        }

        weeklyCheckins = {};
        if (
          parsed.weeklyCheckins &&
          typeof parsed.weeklyCheckins === 'object' &&
          !Array.isArray(parsed.weeklyCheckins)
        ) {
          for (const [wk, wci] of Object.entries(parsed.weeklyCheckins)) {
            if (wci && typeof wci === 'object') weeklyCheckins[wk] = wci;
          }
        }

        customAlts = {};
        if (parsed.customAlts && typeof parsed.customAlts === 'object' && !Array.isArray(parsed.customAlts)) {
          for (const [k, v] of Object.entries(parsed.customAlts)) {
            const cleanKey = normalizeWorkoutName(k).toLowerCase();
            const list = normalizeAltsArray(v, cleanKey);
            if (cleanKey && list.length > 0) customAlts[cleanKey] = list;
          }
        }

        coachPlans = normalizeCoachPlansObj(parsed.coachPlans);

        if (parsed.settings && typeof parsed.settings === 'object' && !Array.isArray(parsed.settings)) {
          if (parsed.settings.unit === 'lb' || parsed.settings.unit === 'kg') {
            settings.unit = parsed.settings.unit;
          }
          if (typeof parsed.settings.goal === 'string' && parsed.settings.goal) {
            settings.goal = parsed.settings.goal;
          }
          if (parsed.settings.promptLang === 'en' || parsed.settings.promptLang === 'zh') {
            settings.promptLang = parsed.settings.promptLang;
          }
          if (['screenshot', 'manual', 'none'].includes(parsed.settings.singleDayNutrition)) {
            settings.singleDayNutrition = parsed.settings.singleDayNutrition;
          }
          if (
            parsed.settings.targetWeight !== null &&
            parsed.settings.targetWeight !== undefined &&
            Number.isFinite(Number(parsed.settings.targetWeight)) &&
            Number(parsed.settings.targetWeight) > 0
          ) {
            settings.targetWeight = Number(parsed.settings.targetWeight);
          } else if (parsed.settings.targetWeight === null) {
            settings.targetWeight = null;
          }
          if (
            typeof parsed.settings.reminderWeekday === 'string' &&
            /^\d{2}:\d{2}$/.test(parsed.settings.reminderWeekday)
          ) {
            settings.reminderWeekday = parsed.settings.reminderWeekday;
          }
          if (
            typeof parsed.settings.reminderWeekend === 'string' &&
            /^\d{2}:\d{2}$/.test(parsed.settings.reminderWeekend)
          ) {
            settings.reminderWeekend = parsed.settings.reminderWeekend;
          }
          applyUnitUI();
        }
      } else {
        // Smart conflict merge: union sets by id, pick newest updatedAt per template, merge checkins
        const existingIds = new Set(sets.map((s) => s.id));
        for (const rs of remoteSets) {
          if (!existingIds.has(rs.id)) {
            sets.push(rs);
            existingIds.add(rs.id);
          }
        }

        const tplTs = (t) => {
          const ts = Date.parse(t.updatedAt || t.createdAt || '');
          return Number.isFinite(ts) ? ts : 0;
        };
        const mergedTpls = templates.map((t) => ({
          ...t,
          exercises: t.exercises.map(cloneExerciseEntry)
        }));
        for (const rt of remoteTemplates) {
          const matchIdx = mergedTpls.findIndex(
            (lt) => lt.id === rt.id || lt.name.toLowerCase() === rt.name.toLowerCase()
          );
          if (matchIdx === -1) {
            mergedTpls.push(rt);
          } else if (tplTs(rt) > tplTs(mergedTpls[matchIdx])) {
            mergedTpls[matchIdx] = rt;
          }
        }
        templates = mergedTpls;

        if (parsed.dayNames && typeof parsed.dayNames === 'object' && !Array.isArray(parsed.dayNames)) {
          for (const [dk, name] of Object.entries(parsed.dayNames)) {
            if (typeof name === 'string' && name.trim() && !dayNames[dk]) {
              dayNames[dk] = normalizeWorkoutName(name);
            }
          }
        }
        if (parsed.checkins && typeof parsed.checkins === 'object' && !Array.isArray(parsed.checkins)) {
          for (const [dk, ci] of Object.entries(parsed.checkins)) {
            if (ci && typeof ci === 'object' && !checkins[dk]) {
              checkins[dk] = ci;
            }
          }
        }
        if (
          parsed.weeklyCheckins &&
          typeof parsed.weeklyCheckins === 'object' &&
          !Array.isArray(parsed.weeklyCheckins)
        ) {
          for (const [wk, wci] of Object.entries(parsed.weeklyCheckins)) {
            if (wci && typeof wci === 'object' && !weeklyCheckins[wk]) {
              weeklyCheckins[wk] = wci;
            }
          }
        }
        if (parsed.customAlts && typeof parsed.customAlts === 'object' && !Array.isArray(parsed.customAlts)) {
          for (const [k, v] of Object.entries(parsed.customAlts)) {
            const cleanKey = normalizeWorkoutName(k).toLowerCase();
            const incomingAlts = normalizeAltsArray(v, cleanKey);
            if (cleanKey && incomingAlts.length > 0) {
              customAlts[cleanKey] = normalizeAltsArray(
                [...(customAlts[cleanKey] || []), ...incomingAlts],
                cleanKey
              );
            }
          }
        }
        if (parsed.coachPlans && typeof parsed.coachPlans === 'object') {
          const incomingCoach = normalizeCoachPlansObj(parsed.coachPlans);
          for (const [k, v] of Object.entries(incomingCoach.routines)) {
            const curTs = Date.parse((coachPlans.routines[k] && coachPlans.routines[k].updatedAt) || '') || 0;
            const incTs = Date.parse(v.updatedAt || '') || 0;
            if (!coachPlans.routines[k] || incTs > curTs) coachPlans.routines[k] = v;
          }
          for (const [k, v] of Object.entries(incomingCoach.exercises)) {
            const curTs = Date.parse((coachPlans.exercises[k] && coachPlans.exercises[k].updatedAt) || '') || 0;
            const incTs = Date.parse(v.updatedAt || '') || 0;
            if (!coachPlans.exercises[k] || incTs > curTs) coachPlans.exercises[k] = v;
          }
        }
      }

      // Sync activePlan exercises/color if its template was edited on PC/other device
      if (activePlan) {
        const matchedTpl = templates.find(
          (t) => t.name.toLowerCase() === activePlan.name.toLowerCase()
        );
        if (matchedTpl) {
          activePlan.name = matchedTpl.name;
          activePlan.color = matchedTpl.color;
          activePlan.exercises = matchedTpl.exercises.map(cloneExerciseEntry);
          if (activePlan.activeIndex >= activePlan.exercises.length) {
            activePlan.activeIndex = 0;
          }
          saveActivePlan();
        }
      }

      saveSets();
      saveSettings();
      saveTemplates();
      saveDayNames();
      saveCheckins();
      saveWeeklyCheckins();
      saveCustomAlts();
      saveCoachPlans();
    } finally {
      suppressAutoSync = false;
    }
  }

  async function fetchWithTimeout(url, options = {}, timeoutMs = 15000) {
    if (typeof AbortController !== 'function') {
      return fetch(url, options);
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      return await fetch(url, { ...options, signal: controller.signal });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('Network timeout');
      }
      throw err;
    } finally {
      clearTimeout(timer);
    }
  }

  function makeCloudError(message, { isAuthError = false, isConflict = false } = {}) {
    const err = new Error(message);
    if (isAuthError) err.isAuthError = true;
    if (isConflict) err.isConflict = true;
    return err;
  }

  async function fetchCloudBackupFile(repo, token) {
    const url = `https://api.github.com/repos/${repo}/contents/${CLOUD_BACKUP_FILE}?t=${Date.now()}`;
    const res = await fetchWithTimeout(url, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28'
      }
    });

    if (res.status === 404) {
      // Distinguish between missing repo vs missing file
      const repoRes = await fetchWithTimeout(`https://api.github.com/repos/${repo}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json'
        }
      });
      if (!repoRes.ok) {
        throw makeCloudError('Repo not found or token lacks access', { isAuthError: true });
      }
      return { exists: false, sha: null, data: null };
    }

    if (res.status === 401) throw makeCloudError('Invalid GitHub token', { isAuthError: true });
    if (res.status === 403) throw makeCloudError('Token needs Contents: Read & Write permission', { isAuthError: true });
    if (!res.ok) throw makeCloudError(`GitHub API error (${res.status})`);

    const json = await res.json();
    let parsedData = null;
    if (json && typeof json.content === 'string') {
      parsedData = JSON.parse(base64ToUtf8(json.content));
    }
    return { exists: true, sha: json.sha, data: parsedData };
  }

  async function uploadBackupPayloadToGitHub(repo, token, existingSha) {
    const payload = buildBackupPayload();
    const encoded = utf8ToBase64(JSON.stringify(payload, null, 2));
    const putUrl = `https://api.github.com/repos/${repo}/contents/${CLOUD_BACKUP_FILE}`;

    const body = {
      message: `IronLog sync (${getTodayKey()} · ${sets.length} sets · ${templates.length} templates)`,
      content: encoded
    };
    if (existingSha) {
      body.sha = existingSha;
    }

    const putRes = await fetchWithTimeout(putUrl, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        'X-GitHub-Api-Version': '2022-11-28'
      },
      body: JSON.stringify(body)
    });

    if (putRes.status === 409) {
      throw makeCloudError('Conflict', { isConflict: true });
    }
    if (putRes.status === 401) throw makeCloudError('Invalid GitHub token', { isAuthError: true });
    if (putRes.status === 403) throw makeCloudError('Token needs Contents: Read & Write', { isAuthError: true });
    if (!putRes.ok) throw makeCloudError(`Upload failed (${putRes.status})`);

    const putJson = await putRes.json();
    return (putJson && putJson.content && putJson.content.sha) || null;
  }

  function finishCloudSyncSuccess() {
    clearCloudRetryTimer(true);
    isCloudSyncing = false;
    saveCloudConfig();
    if (cloudSyncQueued) {
      cloudSyncQueued = false;
      clearTimeout(cloudSyncTimer);
      cloudSyncTimer = setTimeout(() => {
        syncWithGitHub({ manual: false });
      }, 1000);
    }
  }

  async function syncWithGitHub({ manual = false, forcePull = false, retry = true } = {}) {
    if (!isCloudConfigured()) return false;
    if (isCloudSyncing) {
      cloudSyncQueued = true;
      return false;
    }

    if (manual) {
      clearCloudRetryTimer(true);
    } else {
      clearCloudRetryTimer(false);
    }

    if (!navigator.onLine) {
      if (manual) showToast('Offline — will auto-sync when online');
      return false;
    }

    lastCloudCheckAt = Date.now();
    isCloudSyncing = true;
    cloudConfig.lastError = '';
    updateCloudStatusUI();

    try {
      const remote = await fetchCloudBackupFile(cloudConfig.repo, cloudConfig.token);

      // Case 1: Brand-new device / empty PC browser & cloud backup exists -> auto-pull everything!
      if (!hasAnyLocalData() && remote.exists && remote.data) {
        applyCloudSnapshot(remote.data, { mode: 'replace' });
        cloudConfig.lastSyncedSha = remote.sha || null;
        cloudConfig.lastSyncedAt = new Date().toISOString();
        cloudConfig.pending = false;
        cloudConfig.lastError = '';
        finishCloudSyncSuccess();
        refreshActiveView();
        showToast(`Synced from GitHub (${templates.length} templates, ${sets.length} sets)`);
        return true;
      }

      // Case 2: Explicit Force Pull from GitHub
      if (forcePull) {
        if (!remote.exists || !remote.data) {
          throw new Error('No ironlog-backup.json found in repo yet');
        }
        applyCloudSnapshot(remote.data, { mode: 'replace' });
        cloudConfig.lastSyncedSha = remote.sha || null;
        cloudConfig.lastSyncedAt = new Date().toISOString();
        cloudConfig.pending = false;
        cloudConfig.lastError = '';
        finishCloudSyncSuccess();
        closeCloudModal();
        refreshActiveView();
        showToast(`Pulled latest from GitHub (${templates.length} templates, ${sets.length} sets)`);
        return true;
      }

      const remoteChanged = Boolean(
        remote.exists && remote.data && remote.sha && remote.sha !== cloudConfig.lastSyncedSha
      );

      // Case 3: Another device (e.g. PC or iPhone) pushed newer changes to GitHub
      if (remoteChanged) {
        // On first v2.26 upgrade (no lastSyncedSha recorded yet on a device with local data),
        // merge non-destructively so no unsaved local logs can ever be lost.
        const isFirstUpgradeWithLocal = !cloudConfig.lastSyncedSha && hasAnyLocalData();
        if (!cloudConfig.pending && !isFirstUpgradeWithLocal) {
          // Local has no unsynced edits -> cleanly adopt remote snapshot (preserves PC template edits & deletions!)
          applyCloudSnapshot(remote.data, { mode: 'replace' });
          cloudConfig.lastSyncedSha = remote.sha;
          cloudConfig.lastSyncedAt = new Date().toISOString();
          cloudConfig.pending = false;
          cloudConfig.lastError = '';
          finishCloudSyncSuccess();
          refreshActiveView();
          showToast('Synced latest changes from cloud');
          return true;
        }

        // Both devices edited (or first v2.26 upgrade) -> smart merge & push combined state
        applyCloudSnapshot(remote.data, { mode: 'merge' });
        const newSha = await uploadBackupPayloadToGitHub(
          cloudConfig.repo,
          cloudConfig.token,
          remote.sha
        );
        cloudConfig.lastSyncedSha = newSha || remote.sha;
        cloudConfig.lastSyncedAt = new Date().toISOString();
        cloudConfig.pending = false;
        cloudConfig.lastError = '';
        finishCloudSyncSuccess();
        refreshActiveView();
        if (manual) showToast('Merged & synced with GitHub!');
        return true;
      }

      // Case 4: Remote matches our last synced SHA (or file doesn't exist yet)
      if (cloudConfig.pending || !remote.exists || manual) {
        if (!hasAnyLocalData() && !remote.exists) {
          cloudConfig.lastSyncedAt = new Date().toISOString();
          cloudConfig.pending = false;
          finishCloudSyncSuccess();
          if (manual) showToast('Connected! Log a set or template to sync');
          return true;
        }
        const newSha = await uploadBackupPayloadToGitHub(
          cloudConfig.repo,
          cloudConfig.token,
          remote.exists ? remote.sha : null
        );
        cloudConfig.lastSyncedSha = newSha || remote.sha || null;
        cloudConfig.lastSyncedAt = new Date().toISOString();
        cloudConfig.pending = false;
        cloudConfig.lastError = '';
        finishCloudSyncSuccess();
        if (manual) showToast('Synced with GitHub!');
        return true;
      }

      // Already up to date on both sides
      cloudConfig.lastSyncedAt = new Date().toISOString();
      cloudConfig.lastError = '';
      finishCloudSyncSuccess();
      if (manual) showToast('Already up to date');
      return true;
    } catch (err) {
      if (err && err.isConflict && retry) {
        isCloudSyncing = false;
        return syncWithGitHub({ manual, forcePull, retry: false });
      }
      isCloudSyncing = false;
      cloudConfig.lastError = err && err.message ? err.message : 'Sync failed';

      // Auto-retry transient network glitches with exponential backoff (5s -> 15s -> 30s -> 60s)
      const canAutoRetry =
        !forcePull &&
        !(err && err.isAuthError) &&
        cloudConfig.autoSync &&
        navigator.onLine &&
        cloudRetryAttempt < CLOUD_RETRY_DELAYS.length;

      if (canAutoRetry) {
        const delayMs = CLOUD_RETRY_DELAYS[cloudRetryAttempt];
        cloudRetryAttempt++;
        cloudRetryTimer = setTimeout(() => {
          cloudRetryTimer = null;
          syncWithGitHub({ manual: false });
        }, delayMs);
      }

      saveCloudConfig();
      if (manual) {
        showToast(
          canAutoRetry
            ? `Sync glitch — retrying in ${Math.round(CLOUD_RETRY_DELAYS[cloudRetryAttempt - 1] / 1000)}s...`
            : `Cloud error: ${cloudConfig.lastError}`
        );
      }
      return false;
    }
  }

  async function pushBackupToGitHub({ manual = false, retry = true } = {}) {
    return syncWithGitHub({ manual, forcePull: false, retry });
  }

  async function restoreBackupFromGitHub() {
    const repo = normalizeRepoSlug(cloudRepoInput.value || cloudConfig.repo);
    const token = (cloudTokenInput.value || cloudConfig.token || '').trim();
    if (!repo || !token) {
      showToast('Enter repo and token first');
      return;
    }
    if (
      hasAnyLocalData() &&
      cloudConfig.pending &&
      !window.confirm('You have unsynced local changes. Overwrite local data with the latest GitHub cloud copy?')
    ) {
      return;
    }

    cloudConfig.repo = repo;
    cloudConfig.token = token;
    cloudConfig.autoSync = cloudAutoCheckbox.checked;
    cloudConfig.lastError = '';
    saveCloudConfig();

    await syncWithGitHub({ manual: true, forcePull: true });
  }

  async function copyDeviceSyncLink() {
    const repo = normalizeRepoSlug(cloudRepoInput.value || cloudConfig.repo);
    const token = (cloudTokenInput.value || cloudConfig.token || '').trim();
    if (!repo || !token) {
      showToast('Connect & save cloud sync first');
      return;
    }
    const payload = utf8ToBase64(JSON.stringify({ r: repo, t: token }));
    const baseUrl = `${window.location.origin}${window.location.pathname}`;
    const syncUrl = `${baseUrl}#sync=${encodeURIComponent(payload)}`;
    const ok = await copyTextToClipboard(syncUrl);
    showToast(ok ? 'PC Sync Link copied! Open on notebook browser' : 'Copy failed');
  }

  function applyHashDeviceSync() {
    try {
      const hash = window.location.hash || '';
      if (!hash.startsWith('#sync=')) return false;
      const rawEncoded = decodeURIComponent(hash.slice(6));
      // Immediately scrub sensitive token from browser URL bar & history
      window.history.replaceState(null, '', window.location.pathname + window.location.search);

      const parsed = JSON.parse(base64ToUtf8(rawEncoded));
      const repo = normalizeRepoSlug(parsed && parsed.r);
      const token = String((parsed && parsed.t) || '').trim();
      if (!repo || !repo.includes('/') || !token) {
        showToast('Invalid sync link');
        return false;
      }

      cloudConfig = {
        repo,
        token,
        autoSync: true,
        lastSyncedAt: null,
        lastSyncedSha: null,
        pending: false,
        lastError: ''
      };
      saveCloudConfig();
      showToast('Device paired! Pulling latest data...');
      return true;
    } catch {
      return false;
    }
  }

  async function handleCloudFormSubmit(e) {
    e.preventDefault();
    const repo = normalizeRepoSlug(cloudRepoInput.value);
    const token = cloudTokenInput.value.trim();
    if (!repo || !repo.includes('/')) {
      showToast('Use format: username/repo-name');
      cloudRepoInput.focus();
      return;
    }
    if (!token) {
      showToast('Enter your GitHub token');
      cloudTokenInput.focus();
      return;
    }

    const changedRepo = repo !== cloudConfig.repo;
    cloudConfig.repo = repo;
    cloudConfig.token = token;
    cloudConfig.autoSync = cloudAutoCheckbox.checked;
    if (changedRepo) cloudConfig.lastSyncedSha = null;
    cloudConfig.lastError = '';
    saveCloudConfig();

    const ok = await syncWithGitHub({ manual: true });
    if (ok) {
      closeCloudModal();
    }
  }

  function handleCloudDisconnect() {
    if (!window.confirm('Disconnect GitHub Cloud Sync on this device? (Your local & GitHub data will NOT be deleted.)')) {
      return;
    }
    clearTimeout(cloudSyncTimer);
    clearCloudRetryTimer(true);
    cloudSyncQueued = false;
    cloudConfig = { repo: '', token: '', autoSync: true, lastSyncedAt: null, lastSyncedSha: null, pending: false, lastError: '' };
    saveCloudConfig();
    closeCloudModal();
    showToast('Cloud sync disconnected');
  }

  function handleClearAll() {
    if (!window.confirm('Delete ALL logged gym sets, templates, and check-ins on this device? This cannot be undone.')) {
      return;
    }
    sets = [];
    templates = [];
    dayNames = {};
    checkins = {};
    weeklyCheckins = {};
    customAlts = {};
    coachPlans = { routines: {}, exercises: {} };
    activePlan = null;
    saveSets();
    saveTemplates();
    saveDayNames();
    saveCheckins();
    saveWeeklyCheckins();
    saveCustomAlts();
    saveCoachPlans();
    saveActivePlan();
    backupModal.classList.add('hidden');
    refreshActiveView();
    showToast('All data cleared');
  }

  // --- Event Listeners ---
  function bindEvents() {
    // Tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    // Unit toggles
    unitToggleBtn.addEventListener('click', toggleUnit);
    modalUnitBtn.addEventListener('click', toggleUnit);

    // Set type segmented control (Log form)
    document.querySelectorAll('#set-form .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => setFormType(btn.dataset.type));
    });

    // Set type segmented control (Edit modal)
    editTypeControl.querySelectorAll('.seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => setEditFormType(btn.dataset.type));
    });

    // Rest time pills (Log form & Edit modal — tap again to toggle off)
    if (restTimePills) {
      restTimePills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rest]');
        if (!btn) return;
        const val = btn.dataset.rest;
        setFormRestTime(selectedRestTime === val ? '' : val);
      });
    }
    if (editRestTimePills) {
      editRestTimePills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rest]');
        if (!btn) return;
        const val = btn.dataset.rest;
        setEditRestTime(editRestTime === val ? '' : val);
      });
    }

    // Quick Remark Tag chips (Log form & Edit modal)
    if (remarkQuickChips) {
      remarkQuickChips.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-remark-tag]');
        if (!chip) return;
        toggleRemarkTag(remarkInput, remarkQuickChips, chip.dataset.remarkTag);
      });
    }
    remarkInput.addEventListener('input', () => {
      syncRemarkChipHighlights(remarkInput, remarkQuickChips);
      updateLogExtrasSummary();
    });
    if (logExtrasToggle) {
      logExtrasToggle.addEventListener('click', () => {
        setLogExtrasExpanded(!isLogExtrasExpanded);
      });
    }
    if (toastEl) {
      toastEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-toast-action]');
        if (!btn || typeof toastActionHandler !== 'function') return;
        const fn = toastActionHandler;
        toastActionHandler = null;
        clearTimeout(toastTimer);
        toastEl.classList.remove('show', 'has-action');
        fn();
      });
    }
    if (editRemarkQuickChips) {
      editRemarkQuickChips.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-remark-tag]');
        if (!chip) return;
        toggleRemarkTag(editRemarkInput, editRemarkQuickChips, chip.dataset.remarkTag);
      });
    }
    editRemarkInput.addEventListener('input', () =>
      syncRemarkChipHighlights(editRemarkInput, editRemarkQuickChips)
    );

    // Stepper buttons (Weight allows negative e.g. -35kg; Partial allows 0+)
    document.querySelectorAll('.step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stepKind = btn.dataset.step;
        const delta = parseFloat(btn.dataset.delta);
        if (stepKind === 'weight') {
          const parsed = parseWeightValue(weightInput.value);
          const current = Number.isFinite(parsed) ? parsed : 0;
          const next = Math.max(-500, Math.round((current + delta) * 100) / 100);
          weightInput.value = formatWeight(next);
          syncWeightSignUI(weightInput, weightSignBtn);
          if (selectedSetType === 'backoff') renderBackoffCalculator();
        } else if (stepKind === 'reps') {
          const current = parseInt(repsInput.value, 10) || 0;
          const next = Math.max(1, Math.round(current + delta));
          repsInput.value = String(next);
        } else if (stepKind === 'partial' && partialRepsInput) {
          const current = parsePartialRepsValue(partialRepsInput.value);
          const next = Math.min(999, Math.max(0, current + Math.round(delta)));
          partialRepsInput.value = next > 0 ? String(next) : '';
          syncPartialRepsBarUI();
        } else if (stepKind === 'edit-partial' && editPartialRepsInput) {
          const current = parsePartialRepsValue(editPartialRepsInput.value);
          const next = Math.min(999, Math.max(0, current + Math.round(delta)));
          editPartialRepsInput.value = next > 0 ? String(next) : '';
        }
      });
    });

    if (weightSignBtn) {
      weightSignBtn.addEventListener('click', () => toggleWeightSign(weightInput, weightSignBtn));
    }
    if (editWeightSignBtn) {
      editWeightSignBtn.addEventListener('click', () =>
        toggleWeightSign(editWeightInput, editWeightSignBtn)
      );
    }

    if (partialRepsInput) {
      partialRepsInput.addEventListener('input', syncPartialRepsBarUI);
    }

    // Workout input & suggestions
    workoutInput.addEventListener('input', () => {
      userClearedWorkout = workoutInput.value.trim() === '';
      updateClearWorkoutBtn();
      renderWorkoutSuggestions();
      renderActivePlan();
      renderLastSessionHint();
      renderBackoffCalculator();
    });

    weightInput.addEventListener('input', () => {
      const cleaned = sanitizeWeightInputString(weightInput.value);
      if (cleaned !== weightInput.value) weightInput.value = cleaned;
      syncWeightSignUI(weightInput, weightSignBtn);
      if (selectedSetType === 'backoff') renderBackoffCalculator();
    });

    if (editWeightInput) {
      editWeightInput.addEventListener('input', () => {
        const cleaned = sanitizeWeightInputString(editWeightInput.value);
        if (cleaned !== editWeightInput.value) editWeightInput.value = cleaned;
        syncWeightSignUI(editWeightInput, editWeightSignBtn);
      });
    }

    backoffCalcPills.addEventListener('click', (e) => {
      const pill = e.target.closest('.backoff-pill');
      if (!pill) return;
      weightInput.value = pill.dataset.backoffWeight;
      syncWeightSignUI(weightInput, weightSignBtn);
      repsInput.focus();
      showToast(`Backoff set to ${pill.dataset.backoffWeight} ${settings.unit}`);
    });

    if (lastSessionHint) {
      lastSessionHint.addEventListener('click', (e) => {
        const coachClearBtn = e.target.closest('[data-coach-clear-ex]');
        if (coachClearBtn) {
          const exKey = coachClearBtn.dataset.coachClearEx;
          if (exKey && coachPlans.exercises[exKey]) {
            delete coachPlans.exercises[exKey];
            saveCoachPlans();
            renderActivePlan();
            renderLastSessionHint();
            showToast('Coach target dismissed');
          }
          return;
        }
        const coachApplyBtn = e.target.closest('.coach-apply-btn');
        if (coachApplyBtn) {
          const w = coachApplyBtn.dataset.coachApplyWeight;
          const r = coachApplyBtn.dataset.coachApplyReps;
          const t = coachApplyBtn.dataset.coachApplyType;
          if (t && ['normal', 'top', 'backoff'].includes(t) && t !== selectedSetType) {
            setFormType(t);
          }
          if (w) {
            weightInput.value = w;
            syncWeightSignUI(weightInput, weightSignBtn);
          }
          if (r) repsInput.value = r;
          renderBackoffCalculator();
          showToast(`Coach target applied${w ? ` · ${w} ${settings.unit}` : ''}${r ? ` × ${r}` : ''}`);
          return;
        }
        const applyBtn = e.target.closest('.overload-apply-btn');
        if (!applyBtn) return;
        weightInput.value = applyBtn.dataset.applyWeight;
        syncWeightSignUI(weightInput, weightSignBtn);
        repsInput.value = applyBtn.dataset.applyReps;
        renderBackoffCalculator();
        showToast(`Target applied · ${applyBtn.dataset.applyWeight} × ${applyBtn.dataset.applyReps}`);
      });
    }

    if (activePlanCoachBanner) {
      activePlanCoachBanner.addEventListener('click', (e) => {
        const dismissBtn = e.target.closest('[data-dismiss-coach-routine]');
        if (!dismissBtn) return;
        const rKey = dismissBtn.dataset.dismissCoachRoutine;
        if (rKey && coachPlans.routines[rKey]) {
          delete coachPlans.routines[rKey];
          saveCoachPlans();
          renderActivePlan();
          showToast('Routine coach note dismissed');
        }
      });
    }

    if (openCoachImportBtn) {
      openCoachImportBtn.addEventListener('click', openCoachAdviceModal);
    }
    if (coachCloseBtn) {
      coachCloseBtn.addEventListener('click', closeCoachAdviceModal);
    }
    if (coachAdviceModal) {
      coachAdviceModal.addEventListener('click', (e) => {
        if (e.target === coachAdviceModal) closeCoachAdviceModal();
      });
    }
    if (coachAdviceTextarea) {
      coachAdviceTextarea.addEventListener('input', updateCoachAdviceLivePreview);
    }
    if (coachAdviceForm) {
      coachAdviceForm.addEventListener('submit', handleCoachAdviceSubmit);
    }
    if (copyCoachFormatPromptBtn) {
      copyCoachFormatPromptBtn.addEventListener('click', async () => {
        const ok = await copyTextToClipboard(buildCoachFormatPrompt());
        showToast(ok ? 'Format prompt copied!' : 'Copy failed');
      });
    }
    if (coachClearAllBtn) {
      coachClearAllBtn.addEventListener('click', handleCoachClearAll);
    }

    if (swapWorkoutBtn) {
      swapWorkoutBtn.addEventListener('click', () => {
        openSwapModal(workoutInput.value, null);
      });
    }
    if (swapCloseBtn) {
      swapCloseBtn.addEventListener('click', closeSwapModal);
    }
    if (swapExerciseModal) {
      swapExerciseModal.addEventListener('click', (e) => {
        if (e.target === swapExerciseModal) closeSwapModal();
      });
    }
    if (swapRestoreBar) {
      swapRestoreBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-swap-pick]');
        if (btn) applyExerciseSwap(btn.dataset.swapPick);
      });
    }
    if (swapAlternativesList) {
      swapAlternativesList.addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-swap-del]');
        if (delBtn && swapModalContext) {
          e.stopPropagation();
          removeCustomAlternativeForExercise(swapModalContext.baseName, delBtn.dataset.swapDel);
          renderSwapModalContent();
          showToast('Removed saved alternative');
          return;
        }
        const pickCard = e.target.closest('[data-swap-pick]');
        if (pickCard) {
          applyExerciseSwap(pickCard.dataset.swapPick);
        }
      });
    }
    if (swapAddForm) {
      swapAddForm.addEventListener('submit', (e) => {
        e.preventDefault();
        if (!swapModalContext) return;
        const customName = normalizeWorkoutName(swapCustomInput ? swapCustomInput.value : '');
        if (!customName) {
          if (swapCustomInput) swapCustomInput.focus();
          showToast('Enter an alternative exercise name');
          return;
        }
        addCustomAlternativeForExercise(swapModalContext.baseName, customName);
        applyExerciseSwap(customName);
      });
    }

    clearWorkoutBtn.addEventListener('click', () => {
      userClearedWorkout = true;
      workoutInput.value = '';
      weightInput.value = '';
      repsInput.value = '';
      if (partialRepsInput) partialRepsInput.value = '';
      remarkInput.value = '';
      setFormRestTime('');
      syncWeightSignUI(weightInput, weightSignBtn);
      syncPartialRepsBarUI();
      syncRemarkChipHighlights(remarkInput, remarkQuickChips);
      updateClearWorkoutBtn();
      renderWorkoutSuggestions();
      renderActivePlan();
      renderLastSessionHint();
      renderBackoffCalculator();
      workoutInput.focus();
    });

    workoutSuggestions.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (!chip) return;
      prefillFromWorkout(chip.dataset.workout);
    });

    // Morning Weigh-In Auto-Prompt Modal events
    if (weighinPromptForm) {
      weighinPromptForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = parseFloat(weighinPromptInput.value);
        if (!Number.isFinite(val) || val <= 0 || val > 500) {
          showToast('Enter a valid body weight');
          return;
        }
        const todayKey = getTodayKey();
        const ci = getOrCreateCheckin(todayKey);
        ci.bodyweight = Math.round(val * 10) / 10;
        ci.bodyweightUnit = settings.unit;
        saveCheckins();
        closeWeighinPromptModal();
        refreshActiveView();
        showToast(`Morning weight saved: ${formatWeight(ci.bodyweight)} ${settings.unit}`);
      });
    }
    if (weighinPromptCloseBtn) {
      weighinPromptCloseBtn.addEventListener('click', closeWeighinPromptModal);
    }
    if (weighinPromptLaterBtn) {
      weighinPromptLaterBtn.addEventListener('click', closeWeighinPromptModal);
    }
    if (weighinPromptSkipBtn) {
      weighinPromptSkipBtn.addEventListener('click', () => {
        localStorage.setItem(WEIGHIN_DISMISS_KEY, getTodayKey());
        closeWeighinPromptModal();
        renderQuickWeighinCard();
        showToast('Skipped weigh-in for today');
      });
    }
    if (weighinPromptModal) {
      weighinPromptModal.addEventListener('click', (e) => {
        if (e.target === weighinPromptModal) closeWeighinPromptModal();
      });
    }

    // Standalone Quick Weigh-In card on Log home
    if (quickWeighinCard) {
      quickWeighinCard.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = parseFloat(quickBwInput.value);
        if (!Number.isFinite(val) || val <= 0 || val > 500) {
          showToast('Enter a valid body weight');
          return;
        }
        const todayKey = getTodayKey();
        const ci = getOrCreateCheckin(todayKey);
        ci.bodyweight = Math.round(val * 10) / 10;
        ci.bodyweightUnit = settings.unit;
        saveCheckins();
        quickBwInput.value = '';
        renderQuickWeighinCard();
        showToast(`Morning weight saved: ${formatWeight(ci.bodyweight)} ${settings.unit}`);
      });
    }
    if (quickBwDismissBtn) {
      quickBwDismissBtn.addEventListener('click', () => {
        localStorage.setItem(WEIGHIN_DISMISS_KEY, getTodayKey());
        renderQuickWeighinCard();
      });
    }

    // Log form submit
    setForm.addEventListener('submit', handleLogSubmit);

    // Save Today as Template button
    saveTodayTemplateBtn.addEventListener('click', () => {
      const todayKey = getTodayKey();
      const todaySets = sets.filter((s) => s.date === todayKey);
      openSaveTemplateModal(todayKey, todaySets);
    });

    // Today's Routine Label quick picker
    if (todayDayNamePill) {
      todayDayNamePill.addEventListener('click', () => toggleTodayDayPicker());
    }
    if (todayDayCloseBtn) {
      todayDayCloseBtn.addEventListener('click', () => toggleTodayDayPicker(false));
    }
    if (todayDayClearBtn) {
      todayDayClearBtn.addEventListener('click', () => {
        setTodayDayLabel('');
        if (todayDayCustomInput) todayDayCustomInput.value = '';
        toggleTodayDayPicker(false);
        showToast("Cleared today's routine label");
      });
    }
    if (todayDayTemplateChips) {
      todayDayTemplateChips.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-today-tpl-id]');
        if (!chip) return;
        const tpl = templates.find((t) => t.id === chip.dataset.todayTplId);
        if (!tpl) return;
        setTodayDayLabel(tpl.name);
        if (todayDayCustomInput) todayDayCustomInput.value = tpl.name;
        showToast(`Today set to "${tpl.name}"`);
      });
    }
    if (todayDayFollowBtn) {
      todayDayFollowBtn.addEventListener('click', () => {
        const tpl = templates.find((t) => t.id === todayDayFollowBtn.dataset.followTplId);
        if (!tpl) return;
        toggleTodayDayPicker(false);
        startFollowingWorkout(tpl.name, tpl.exercises, tpl.color);
      });
    }
    if (todayDayCustomForm) {
      todayDayCustomForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = normalizeWorkoutName(todayDayCustomInput.value);
        if (!name) {
          todayDayCustomInput.focus();
          showToast('Enter a routine name');
          return;
        }
        setTodayDayLabel(name);
        toggleTodayDayPicker(false);
        showToast(`Today set to "${name}"`);
      });
    }

    // New & Import Template buttons on Templates tab
    if (importTemplateBtn) {
      importTemplateBtn.addEventListener('click', openImportTemplateModal);
    }
    newTemplateBtn.addEventListener('click', openCreateTemplateModal);

    // Import Template JSON Modal
    if (importTemplateForm) {
      importTemplateForm.addEventListener('submit', handleImportTemplateSubmit);
    }
    if (importTemplateCloseBtn) {
      importTemplateCloseBtn.addEventListener('click', closeImportTemplateModal);
    }
    if (importTemplateModal) {
      importTemplateModal.addEventListener('click', (e) => {
        if (e.target === importTemplateModal) closeImportTemplateModal();
      });
    }
    if (importTemplateTextarea) {
      importTemplateTextarea.addEventListener('input', updateImportTemplateLiveStatus);
    }
    if (copyTplGeminiPromptBtn) {
      copyTplGeminiPromptBtn.addEventListener('click', async () => {
        const ok = await copyTextToClipboard(buildTemplateGeminiPrompt());
        showToast(ok ? 'Gemini prompt copied!' : 'Copy failed');
      });
    }
    if (importTemplateFileInput) {
      importTemplateFileInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          importTemplateTextarea.value = String(reader.result || '');
          updateImportTemplateLiveStatus();
        };
        reader.readAsText(file);
        importTemplateFileInput.value = '';
      });
    }

    // Save / Edit Template Modal
    saveTemplateForm.addEventListener('submit', handleSaveTemplateSubmit);
    saveTemplateCloseBtn.addEventListener('click', closeSaveTemplateModal);
    saveTemplateModal.addEventListener('click', (e) => {
      if (e.target === saveTemplateModal) closeSaveTemplateModal();
    });
    templateColorPicker.addEventListener('click', (e) => {
      const swatch = e.target.closest('.color-swatch');
      if (!swatch) return;
      selectedTemplateColor = swatch.dataset.colorId;
      renderTemplateColorPicker();
    });
    templateAddExerciseBtn.addEventListener('click', () => {
      addExerciseToPendingTemplate(templateAddExerciseInput.value);
      templateAddExerciseInput.focus();
    });
    templateAddExerciseInput.addEventListener('input', renderTemplateExSuggestions);
    templateAddExerciseInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addExerciseToPendingTemplate(templateAddExerciseInput.value);
      }
    });
    templateExSuggestions.addEventListener('click', (e) => {
      const chip = e.target.closest('[data-tpl-suggest]');
      if (!chip) return;
      addExerciseToPendingTemplate(chip.dataset.tplSuggest);
    });
    templateEditorList.addEventListener('click', (e) => {
      const cycleBtn = e.target.closest('[data-tpl-cycle-type]');
      if (cycleBtn) {
        const [idxStr, bIdxStr] = cycleBtn.dataset.tplCycleType.split(':');
        const idx = parseInt(idxStr, 10);
        const bIdx = parseInt(bIdxStr, 10);
        const ex = pendingTemplateExercises[idx];
        if (ex && Array.isArray(ex.sets) && ex.sets[bIdx]) {
          const blk = ex.sets[bIdx];
          const cur = blk.type || 'normal';
          const next = SET_TYPE_ORDER[(SET_TYPE_ORDER.indexOf(cur) + 1) % SET_TYPE_ORDER.length];
          const shouldUpdateDefaultReps = isDefaultOrEmptyRepRange(blk, cur);
          blk.type = next;
          if (shouldUpdateDefaultReps) {
            const nextDef = getDefaultRepRange(next);
            blk.repMin = nextDef.repMin;
            blk.repMax = nextDef.repMax;
          }
          syncExercisePrimaryFields(ex);
          renderTemplateEditorExercises();
        }
        return;
      }

      const deltaBtn = e.target.closest('[data-tpl-count-delta]');
      if (deltaBtn) {
        const [idxStr, bIdxStr, deltaStr] = deltaBtn.dataset.tplCountDelta.split(':');
        const idx = parseInt(idxStr, 10);
        const bIdx = parseInt(bIdxStr, 10);
        const delta = parseInt(deltaStr, 10);
        const ex = pendingTemplateExercises[idx];
        if (ex && Array.isArray(ex.sets) && ex.sets[bIdx] && Number.isFinite(delta)) {
          ex.sets[bIdx].count = Math.min(20, Math.max(1, (ex.sets[bIdx].count || 1) + delta));
          syncExercisePrimaryFields(ex);
          renderTemplateEditorExercises();
        }
        return;
      }

      const removeBlockBtn = e.target.closest('[data-tpl-remove-block]');
      if (removeBlockBtn) {
        const [idxStr, bIdxStr] = removeBlockBtn.dataset.tplRemoveBlock.split(':');
        const idx = parseInt(idxStr, 10);
        const bIdx = parseInt(bIdxStr, 10);
        const ex = pendingTemplateExercises[idx];
        if (ex && Array.isArray(ex.sets) && ex.sets.length > 1 && ex.sets[bIdx]) {
          ex.sets.splice(bIdx, 1);
          syncExercisePrimaryFields(ex);
          renderTemplateEditorExercises();
        }
        return;
      }

      const addBlockBtn = e.target.closest('[data-tpl-add-block]');
      if (addBlockBtn) {
        const idx = parseInt(addBlockBtn.dataset.tplAddBlock, 10);
        const ex = pendingTemplateExercises[idx];
        if (ex) {
          if (!Array.isArray(ex.sets) || ex.sets.length === 0) {
            ex.sets = getEditorBlocksForExercise(ex);
          }
          if (ex.sets.length < 10) {
            const lastType = ex.sets[ex.sets.length - 1].type;
            const nextType = lastType === 'top' ? 'backoff' : 'normal';
            const nextDef = getDefaultRepRange(nextType);
            ex.sets.push({ type: nextType, count: 1, repMin: nextDef.repMin, repMax: nextDef.repMax });
            syncExercisePrimaryFields(ex);
            renderTemplateEditorExercises();
          }
        }
        return;
      }

      const presetBtn = e.target.closest('[data-tpl-preset]');
      if (presetBtn) {
        const [idxStr, presetId] = presetBtn.dataset.tplPreset.split(':');
        const idx = parseInt(idxStr, 10);
        const ex = pendingTemplateExercises[idx];
        const preset = SET_PLAN_PRESETS.find((p) => p.id === presetId);
        if (ex && preset) {
          const existingByType = new Map();
          if (Array.isArray(ex.sets)) {
            for (const b of ex.sets) {
              if (!existingByType.has(b.type) && (b.repMin !== null || b.repMax !== null)) {
                existingByType.set(b.type, { repMin: b.repMin, repMax: b.repMax });
              }
            }
          }
          ex.sets = preset.blocks.map((pb) => {
            const savedRange = existingByType.get(pb.type);
            const defRep = getDefaultRepRange(pb.type);
            return {
              type: pb.type,
              count: pb.count,
              repMin: savedRange ? savedRange.repMin : defRep.repMin,
              repMax: savedRange ? savedRange.repMax : defRep.repMax
            };
          });
          syncExercisePrimaryFields(ex);
          renderTemplateEditorExercises();
        }
        return;
      }

      const upBtn = e.target.closest('[data-tpl-move-up]');
      if (upBtn) {
        const idx = parseInt(upBtn.dataset.tplMoveUp, 10);
        if (idx > 0) {
          const tmp = pendingTemplateExercises[idx - 1];
          pendingTemplateExercises[idx - 1] = pendingTemplateExercises[idx];
          pendingTemplateExercises[idx] = tmp;
          renderTemplateEditorExercises();
        }
        return;
      }
      const downBtn = e.target.closest('[data-tpl-move-down]');
      if (downBtn) {
        const idx = parseInt(downBtn.dataset.tplMoveDown, 10);
        if (idx < pendingTemplateExercises.length - 1) {
          const tmp = pendingTemplateExercises[idx + 1];
          pendingTemplateExercises[idx + 1] = pendingTemplateExercises[idx];
          pendingTemplateExercises[idx] = tmp;
          renderTemplateEditorExercises();
        }
        return;
      }
      const addAltBtn = e.target.closest('[data-tpl-add-alt]');
      if (addAltBtn) {
        const idx = parseInt(addAltBtn.dataset.tplAddAlt, 10);
        const ex = pendingTemplateExercises[idx];
        if (!ex) return;
        const entered = window.prompt(`Add an alternative move for "${ex.name}" (e.g. Incline Dumbbell Press):`);
        const cleanAlt = normalizeWorkoutName(String(entered || ''));
        if (!cleanAlt) return;
        if (cleanAlt.toLowerCase() === ex.name.toLowerCase()) {
          showToast('Same as main exercise');
          return;
        }
        if (!Array.isArray(ex.alternatives)) ex.alternatives = [];
        if (!ex.alternatives.some((a) => a.toLowerCase() === cleanAlt.toLowerCase())) {
          ex.alternatives.push(cleanAlt);
          renderTemplateEditorExercises();
        } else {
          showToast('Already added');
        }
        return;
      }
      const delAltBtn = e.target.closest('[data-tpl-del-alt]');
      if (delAltBtn) {
        const [idxStr, aIdxStr] = delAltBtn.dataset.tplDelAlt.split(':');
        const idx = parseInt(idxStr, 10);
        const aIdx = parseInt(aIdxStr, 10);
        const ex = pendingTemplateExercises[idx];
        if (ex && Array.isArray(ex.alternatives)) {
          ex.alternatives.splice(aIdx, 1);
          renderTemplateEditorExercises();
        }
        return;
      }
      const removeBtn = e.target.closest('[data-tpl-remove]');
      if (removeBtn) {
        const idx = parseInt(removeBtn.dataset.tplRemove, 10);
        pendingTemplateExercises.splice(idx, 1);
        renderTemplateEditorExercises();
      }
    });
    templateEditorList.addEventListener('input', (e) => {
      const nameInput = e.target.closest('[data-tpl-ex-name]');
      if (nameInput) {
        const idx = parseInt(nameInput.dataset.tplExName, 10);
        if (pendingTemplateExercises[idx]) {
          pendingTemplateExercises[idx].name = nameInput.value;
        }
        return;
      }
      const minInput = e.target.closest('[data-tpl-rep-min]');
      if (minInput) {
        const [idxStr, bIdxStr] = minInput.dataset.tplRepMin.split(':');
        const idx = parseInt(idxStr, 10);
        const bIdx = parseInt(bIdxStr, 10);
        const ex = pendingTemplateExercises[idx];
        if (ex && Array.isArray(ex.sets) && ex.sets[bIdx]) {
          ex.sets[bIdx].repMin = parseOptionalRepVal(minInput.value);
          syncExercisePrimaryFields(ex);
        }
        return;
      }
      const maxInput = e.target.closest('[data-tpl-rep-max]');
      if (maxInput) {
        const [idxStr, bIdxStr] = maxInput.dataset.tplRepMax.split(':');
        const idx = parseInt(idxStr, 10);
        const bIdx = parseInt(bIdxStr, 10);
        const ex = pendingTemplateExercises[idx];
        if (ex && Array.isArray(ex.sets) && ex.sets[bIdx]) {
          ex.sets[bIdx].repMax = parseOptionalRepVal(maxInput.value);
          syncExercisePrimaryFields(ex);
        }
      }
    });
    templateEditorList.addEventListener('keydown', (e) => {
      const nameInput = e.target.closest('[data-tpl-ex-name]');
      if (nameInput && e.key === 'Enter') {
        e.preventDefault();
        nameInput.blur();
      }
    });
    templateEditorList.addEventListener('focusout', (e) => {
      const nameInput = e.target.closest('[data-tpl-ex-name]');
      if (!nameInput) return;
      const idx = parseInt(nameInput.dataset.tplExName, 10);
      if (!pendingTemplateExercises[idx]) return;
      const cleaned = normalizeWorkoutName(nameInput.value);
      if (cleaned) {
        pendingTemplateExercises[idx].name = cleaned;
        nameInput.value = cleaned;
        renderTemplateExSuggestions();
      }
    });

    // Active Plan controls
    if (togglePlanCollapseBtn) {
      togglePlanCollapseBtn.addEventListener('click', () => {
        isActivePlanCollapsed = !isActivePlanCollapsed;
        renderActivePlan();
      });
    }
    if (activePlanCompact) {
      activePlanCompact.addEventListener('click', () => {
        isActivePlanCollapsed = false;
        renderActivePlan();
      });
    }
    exitPlanBtn.addEventListener('click', exitActivePlan);
    if (finishWorkoutBtn) {
      finishWorkoutBtn.addEventListener('click', openFinishWorkoutModal);
    }
    if (finishCloseBtn) {
      finishCloseBtn.addEventListener('click', closeFinishWorkoutModal);
    }
    if (finishCancelBtn) {
      finishCancelBtn.addEventListener('click', closeFinishWorkoutModal);
    }
    if (finishWorkoutModal) {
      finishWorkoutModal.addEventListener('click', (e) => {
        if (e.target === finishWorkoutModal) closeFinishWorkoutModal();
      });
    }
    if (finishEndDateInput) {
      finishEndDateInput.addEventListener('input', updateFinishDurationPreview);
    }
    if (finishEndTimeInput) {
      finishEndTimeInput.addEventListener('input', updateFinishDurationPreview);
    }
    if (finishWorkoutForm) {
      finishWorkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        finishTodayWorkout(
          finishEndDateInput ? finishEndDateInput.value : getTodayKey(),
          finishEndTimeInput ? finishEndTimeInput.value : formatLocalTimeHHMM()
        );
      });
    }
    planNextBtn.addEventListener('click', () => {
      if (planNextBtn.dataset.planAction === 'finish-review') {
        openFinishWorkoutModal();
        return;
      }
      const nextIdx = parseInt(planNextBtn.dataset.nextIndex, 10);
      if (Number.isInteger(nextIdx)) {
        selectPlanExercise(nextIdx, true);
      }
    });

    activePlanList.addEventListener('click', (e) => {
      const swapBtn = e.target.closest('[data-plan-swap]');
      if (swapBtn) {
        e.stopPropagation();
        const idx = parseInt(swapBtn.dataset.planSwap, 10);
        if (activePlan && activePlan.exercises[idx]) {
          openSwapModal(activePlan.exercises[idx].name, idx);
        }
        return;
      }
      const checkBtn = e.target.closest('[data-plan-check]');
      if (checkBtn) {
        e.stopPropagation();
        toggleManualExerciseDone(checkBtn.dataset.planCheck);
        return;
      }
      const row = e.target.closest('[data-plan-index]');
      if (row) {
        const idx = parseInt(row.dataset.planIndex, 10);
        selectPlanExercise(idx, true);
      }
    });

    // Click delegation for Set rows, Quick "+ Set", Templates & History Follow/Save
    document.querySelector('.main-content').addEventListener('click', (e) => {
      const historyToggle = e.target.closest('[data-toggle-history-day]');
      if (historyToggle && !e.target.closest('button')) {
        const dk = historyToggle.dataset.toggleHistoryDay;
        const isRecent = historyToggle.dataset.isRecent === '1';
        if (isRecent) {
          if (historyCollapsedRecent.has(dk)) historyCollapsedRecent.delete(dk);
          else historyCollapsedRecent.add(dk);
        } else {
          if (historyExpandedDates.has(dk)) historyExpandedDates.delete(dk);
          else historyExpandedDates.add(dk);
        }
        renderHistoryView();
        return;
      }

      const openReviewBtn = e.target.closest('[data-open-review-date]');
      if (openReviewBtn) {
        e.stopPropagation();
        reviewScope = 'day';
        reviewDateKey = openReviewBtn.dataset.openReviewDate;
        switchTab('review');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const followDateBtn = e.target.closest('[data-follow-date]');
      if (followDateBtn) {
        e.stopPropagation();
        startFollowingDate(followDateBtn.dataset.followDate);
        return;
      }

      const saveDateBtn = e.target.closest('[data-save-date]');
      if (saveDateBtn) {
        e.stopPropagation();
        const dk = saveDateBtn.dataset.saveDate;
        const daySets = sets.filter((s) => s.date === dk);
        openSaveTemplateModal(dk, daySets);
        return;
      }

      const followTplBtn = e.target.closest('[data-follow-template]');
      if (followTplBtn) {
        const tpl = templates.find((t) => t.id === followTplBtn.dataset.followTemplate);
        if (tpl) startFollowingWorkout(tpl.name, tpl.exercises, tpl.color);
        return;
      }

      const cycleColorBtn = e.target.closest('[data-cycle-color]');
      if (cycleColorBtn) {
        const tpl = templates.find((t) => t.id === cycleColorBtn.dataset.cycleColor);
        if (!tpl) return;
        const curIdx = TEMPLATE_COLORS.findIndex((c) => c.id === tpl.color);
        const nextColor = TEMPLATE_COLORS[(curIdx + 1) % TEMPLATE_COLORS.length];
        tpl.color = nextColor.id;
        saveTemplates();
        if (activePlan && activePlan.name.toLowerCase() === tpl.name.toLowerCase()) {
          activePlan.color = nextColor.id;
          saveActivePlan();
        }
        renderTemplatesView();
        showToast(`${tpl.name} → ${nextColor.label}`);
        return;
      }

      const copyTplBtn = e.target.closest('[data-copy-template]');
      if (copyTplBtn) {
        copyTemplateJsonById(copyTplBtn.dataset.copyTemplate);
        return;
      }

      const editTplBtn = e.target.closest('[data-edit-template]');
      if (editTplBtn) {
        openEditTemplateModal(editTplBtn.dataset.editTemplate);
        return;
      }

      const deleteTplBtn = e.target.closest('[data-delete-template]');
      if (deleteTplBtn) {
        const id = deleteTplBtn.dataset.deleteTemplate;
        if (!window.confirm('Delete this template?')) return;
        templates = templates.filter((t) => t.id !== id);
        saveTemplates();
        updateHeader();
        renderTemplatesView();
        showToast('Template deleted');
        return;
      }

      const quickBtn = e.target.closest('.quick-add-btn');
      if (quickBtn) {
        e.stopPropagation();
        prefillFromWorkout(quickBtn.dataset.quickWorkout);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const row = e.target.closest('.set-row');
      if (row && row.dataset.setId) {
        openEditModal(row.dataset.setId);
      }
    });

    // History search & filters
    historySearch.addEventListener('input', () => {
      historySearchQuery = historySearch.value;
      renderHistoryView();
    });

    historyTypeFilters.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;
      historyFilterType = pill.dataset.filter;
      renderHistoryView();
    });

    // Progress mode, workout select, body weight & calendar controls
    progressModeControl.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      const m = btn.dataset.pmode;
      progressMode = ['lifts', 'bodyweight', 'calendar'].includes(m) ? m : 'lifts';
      renderProgressView();
    });

    if (bwLogForm) {
      bwLogForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const dk = bwLogDate.value || getTodayKey();
        const val = parseFloat(bwLogInput.value);
        if (!Number.isFinite(val) || val <= 0 || val > 500) {
          showToast('Enter a valid body weight');
          return;
        }
        const ci = getOrCreateCheckin(dk);
        ci.bodyweight = Math.round(val * 10) / 10;
        ci.bodyweightUnit = settings.unit;
        saveCheckins();
        bwLogInput.value = '';
        renderBodyweightProgressView();
        showToast(`Saved ${formatWeight(ci.bodyweight)} ${settings.unit} (${formatDisplayDate(dk)})`);
      });
    }

    if (bwTargetBtn) {
      bwTargetBtn.addEventListener('click', () => {
        const cur = settings.targetWeight !== null ? String(settings.targetWeight) : '';
        const ans = window.prompt(
          `Target body weight (${settings.unit}) — leave blank to clear:`,
          cur
        );
        if (ans === null) return;
        const trimmed = ans.trim();
        if (trimmed === '') {
          settings.targetWeight = null;
          saveSettings();
          renderBodyweightProgressView();
          showToast('Target weight cleared');
          return;
        }
        const num = parseFloat(trimmed);
        if (!Number.isFinite(num) || num <= 0 || num > 500) {
          showToast('Enter a valid target weight');
          return;
        }
        settings.targetWeight = Math.round(num * 10) / 10;
        saveSettings();
        renderBodyweightProgressView();
        showToast(`Target set to ${formatWeight(settings.targetWeight)} ${settings.unit}`);
      });
    }

    if (bwRangePills) {
      bwRangePills.addEventListener('click', (e) => {
        const btn = e.target.closest('.bw-range-btn');
        if (!btn) return;
        bwChartRange = btn.dataset.range;
        renderBodyweightProgressView();
      });
    }

    if (reminderWeekdayTime) {
      reminderWeekdayTime.addEventListener('change', () => {
        if (/^\d{2}:\d{2}$/.test(reminderWeekdayTime.value)) {
          settings.reminderWeekday = reminderWeekdayTime.value;
          saveSettings();
          renderBodyweightProgressView();
          showToast(`Mon–Fri reminder set to ${settings.reminderWeekday}`);
        }
      });
    }
    if (reminderWeekendTime) {
      reminderWeekendTime.addEventListener('change', () => {
        if (/^\d{2}:\d{2}$/.test(reminderWeekendTime.value)) {
          settings.reminderWeekend = reminderWeekendTime.value;
          saveSettings();
          renderBodyweightProgressView();
          showToast(`Sat–Sun reminder set to ${settings.reminderWeekend}`);
        }
      });
    }
    if (exportReminderIcsBtn) {
      exportReminderIcsBtn.addEventListener('click', exportWeighinReminderIcs);
    }

    if (bwHistoryList) {
      bwHistoryList.addEventListener('click', (e) => {
        const delBtn = e.target.closest('[data-bw-delete-date]');
        if (delBtn) {
          e.stopPropagation();
          const dk = delBtn.dataset.bwDeleteDate;
          if (!window.confirm(`Remove morning weight for ${formatDisplayDate(dk)}?`)) return;
          if (checkins[dk]) {
            checkins[dk].bodyweight = null;
            saveCheckins();
          }
          renderBodyweightProgressView();
          showToast('Weigh-in removed');
          return;
        }
        const row = e.target.closest('[data-bw-edit-date]');
        if (row) {
          bwLogDate.value = row.dataset.bwEditDate;
          bwLogInput.value = row.dataset.bwEditVal;
          bwLogInput.focus();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    calPrevMonthBtn.addEventListener('click', () => {
      calendarMonth--;
      if (calendarMonth < 0) {
        calendarMonth = 11;
        calendarYear--;
      }
      renderTrainingCalendar();
    });

    calNextMonthBtn.addEventListener('click', () => {
      calendarMonth++;
      if (calendarMonth > 11) {
        calendarMonth = 0;
        calendarYear++;
      }
      renderTrainingCalendar();
    });

    calGrid.addEventListener('click', (e) => {
      const cell = e.target.closest('[data-cal-date]');
      if (!cell) return;
      selectedCalendarDate = cell.dataset.calDate;
      renderTrainingCalendar();
    });

    progressWorkoutSelect.addEventListener('change', renderProgressView);
    if (progressMergeBtn) {
      progressMergeBtn.addEventListener('click', () =>
        openMergeExerciseModal(progressWorkoutSelect.value)
      );
    }

    // Rename / Merge Exercise Modal
    if (openMergeExerciseBtn) {
      openMergeExerciseBtn.addEventListener('click', () => openMergeExerciseModal());
    }
    if (mergeCloseBtn) {
      mergeCloseBtn.addEventListener('click', closeMergeExerciseModal);
    }
    if (mergeExerciseModal) {
      mergeExerciseModal.addEventListener('click', (e) => {
        if (e.target === mergeExerciseModal) closeMergeExerciseModal();
      });
    }
    if (mergeFromSelect) {
      mergeFromSelect.addEventListener('change', renderMergeTargetSuggestions);
    }
    if (mergeToInput) {
      mergeToInput.addEventListener('input', renderMergeTargetSuggestions);
    }
    if (mergeTargetChips) {
      mergeTargetChips.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-merge-target]');
        if (!chip) return;
        mergeToInput.value = chip.dataset.mergeTarget;
        renderMergeTargetSuggestions();
      });
    }
    if (mergeExerciseForm) {
      mergeExerciseForm.addEventListener('submit', handleMergeExerciseSubmit);
    }

    // Review / Check-in events
    reviewScopeControl.addEventListener('click', (e) => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      reviewScope = btn.dataset.scope === 'week' ? 'week' : 'day';
      updateHeader();
      renderReviewView();
    });

    reviewPrevDayBtn.addEventListener('click', () => {
      reviewDateKey = shiftDateKey(reviewDateKey, -1);
      renderReviewView();
    });

    reviewNextDayBtn.addEventListener('click', () => {
      const todayKey = getTodayKey();
      if (reviewDateKey < todayKey) {
        reviewDateKey = shiftDateKey(reviewDateKey, 1);
        renderReviewView();
      }
    });

    reviewPrevWeekBtn.addEventListener('click', () => {
      reviewWeekStartKey = shiftDateKey(reviewWeekStartKey, -7);
      renderReviewView();
    });

    reviewNextWeekBtn.addEventListener('click', () => {
      const currentWeekMonday = getMondayOfDateKey(getTodayKey());
      if (reviewWeekStartKey < currentWeekMonday) {
        reviewWeekStartKey = shiftDateKey(reviewWeekStartKey, 7);
        renderReviewView();
      }
    });

    if (weeklyMfpCsvInput) {
      weeklyMfpCsvInput.addEventListener('change', (e) =>
        handleMfpCsvImport(e.target.files?.[0], weeklyMfpCsvInput)
      );
    }

    reviewWeeklyCard.addEventListener('click', (e) => {
      const optBtn = e.target.closest('[data-weekly-field] .opt-pill');
      if (!optBtn) return;
      const field = optBtn.closest('[data-weekly-field]').dataset.weeklyField;
      const val = optBtn.dataset.val;
      const wci = getOrCreateWeeklyCheckin(reviewWeekStartKey);
      wci[field] = wci[field] === val ? '' : val;
      saveWeeklyCheckins();
      renderReviewView();
    });

    weeklySundayNoteInput.addEventListener('input', () => {
      const wci = getOrCreateWeeklyCheckin(reviewWeekStartKey);
      wci.note = weeklySundayNoteInput.value;
      saveWeeklyCheckins();
      geminiPromptPreview.textContent = buildWeeklyPrompt(reviewWeekStartKey);
    });

    reviewGoalPills.addEventListener('click', (e) => {
      const btn = e.target.closest('.opt-pill');
      if (!btn) return;
      settings.goal = btn.dataset.goal;
      saveSettings();
      renderReviewView();
    });

    if (reviewBwEditBtn) {
      reviewBwEditBtn.addEventListener('click', () => {
        progressMode = 'bodyweight';
        if (bwLogDate) bwLogDate.value = reviewDateKey;
        const ci = checkins[reviewDateKey];
        if (bwLogInput) {
          bwLogInput.value =
            ci && ci.bodyweight !== null && ci.bodyweight !== undefined && ci.bodyweight !== ''
              ? String(ci.bodyweight)
              : '';
        }
        switchTab('progress');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(() => bwLogInput && bwLogInput.focus(), 80);
      });
    }

    if (checkinDayTypeControl) {
      checkinDayTypeControl.addEventListener('click', (e) => {
        const btn = e.target.closest('.seg-btn');
        if (!btn) return;
        const ci = getOrCreateCheckin(reviewDateKey);
        ci.isRestDay = btn.dataset.dayType === 'rest';
        saveCheckins();
        renderReviewView();
      });
    }

    if (settingsMfpCsvInput) {
      settingsMfpCsvInput.addEventListener('change', (e) =>
        handleMfpCsvImport(e.target.files?.[0], settingsMfpCsvInput)
      );
    }

    reviewCheckinCard.addEventListener('click', (e) => {
      const jointBtn = e.target.closest('[data-joint]');
      if (jointBtn) {
        const j = jointBtn.dataset.joint;
        const ci = getOrCreateCheckin(reviewDateKey);
        if (!Array.isArray(ci.joints)) ci.joints = [];
        if (j === 'None') {
          ci.joints = ci.joints.includes('None') ? [] : ['None'];
        } else {
          ci.joints = ci.joints.filter((x) => x !== 'None');
          if (ci.joints.includes(j)) {
            ci.joints = ci.joints.filter((x) => x !== j);
          } else {
            ci.joints.push(j);
          }
        }
        saveCheckins();
        renderReviewView();
        return;
      }

      const optBtn = e.target.closest('[data-checkin-field] .opt-pill');
      if (optBtn) {
        const field = optBtn.closest('[data-checkin-field]').dataset.checkinField;
        const val = optBtn.dataset.val;
        const ci = getOrCreateCheckin(reviewDateKey);
        ci[field] = ci[field] === val ? '' : val;
        saveCheckins();
        renderReviewView();
      }
    });

    checkinNoteInput.addEventListener('input', () => {
      const ci = getOrCreateCheckin(reviewDateKey);
      ci.note = checkinNoteInput.value;
      saveCheckins();
      geminiPromptPreview.textContent = buildSingleDayPrompt(reviewDateKey);
    });

    promptLangBtn.addEventListener('click', () => {
      settings.promptLang = settings.promptLang === 'zh' ? 'en' : 'zh';
      saveSettings();
      renderReviewView();
    });

    copyGeminiBtn.addEventListener('click', () => handleCopyForGemini(false));
    copyOpenGeminiBtn.addEventListener('click', () => handleCopyForGemini(true));

    // Edit Modal
    editForm.addEventListener('submit', handleEditSubmit);
    editCloseBtn.addEventListener('click', closeEditModal);
    editDeleteBtn.addEventListener('click', handleDeleteSet);
    editModal.addEventListener('click', (e) => {
      if (e.target === editModal) closeEditModal();
    });

    // Backup Modal
    backupOpenBtn.addEventListener('click', () => backupModal.classList.remove('hidden'));
    backupCloseBtn.addEventListener('click', () => backupModal.classList.add('hidden'));
    backupModal.addEventListener('click', (e) => {
      if (e.target === backupModal) backupModal.classList.add('hidden');
    });
    exportBtn.addEventListener('click', handleExport);
    importInput.addEventListener('change', handleImport);
    clearAllBtn.addEventListener('click', handleClearAll);
    if (checkUpdateBtn) {
      checkUpdateBtn.addEventListener('click', () => checkForUpdates(true));
    }

    // Cloud Auto-Backup Modal & Network Retry Listeners
    if (cloudHeaderBtn) {
      cloudHeaderBtn.addEventListener('click', openCloudModal);
    }
    if (openCloudModalBtn) {
      openCloudModalBtn.addEventListener('click', openCloudModal);
    }
    if (cloudCloseBtn) {
      cloudCloseBtn.addEventListener('click', closeCloudModal);
    }
    if (cloudModal) {
      cloudModal.addEventListener('click', (e) => {
        if (e.target === cloudModal) closeCloudModal();
      });
    }
    if (cloudForm) {
      cloudForm.addEventListener('submit', handleCloudFormSubmit);
    }
    if (cloudCopyLinkBtn) {
      cloudCopyLinkBtn.addEventListener('click', copyDeviceSyncLink);
    }
    if (cloudRestoreBtn) {
      cloudRestoreBtn.addEventListener('click', restoreBackupFromGitHub);
    }
    if (cloudDisconnectBtn) {
      cloudDisconnectBtn.addEventListener('click', handleCloudDisconnect);
    }
    window.addEventListener('online', () => {
      if (isCloudConfigured() && (cloudConfig.autoSync || cloudConfig.pending)) {
        clearCloudRetryTimer(true);
        syncWithGitHub({ manual: false });
      }
    });
    window.addEventListener('focus', () => {
      if (
        isCloudConfigured() &&
        cloudConfig.autoSync &&
        navigator.onLine &&
        Date.now() - lastCloudCheckAt >= 8000
      ) {
        syncWithGitHub({ manual: false });
      }
    });
  }

  // --- Auto-Update & Service Worker Registration ---
  function waitMs(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function showUpdateOverlay(title, status) {
    if (!updateOverlay) return;
    if (updateOverlayTitle) updateOverlayTitle.textContent = title;
    if (updateOverlayStatus) updateOverlayStatus.textContent = status;
    updateOverlay.classList.remove('hidden');
  }

  async function applyAppUpdate(nextVersionLabel) {
    if (isReloadingForUpdate) return;
    isReloadingForUpdate = true;

    // Close settings modal if open
    backupModal.classList.add('hidden');

    const title = nextVersionLabel
      ? `Updating to ${nextVersionLabel}...`
      : 'Updating IronLog...';
    showUpdateOverlay(title, 'Clearing old cache (your gym logs stay safe)');

    // 1. Unregister all old Service Workers so iOS Safari cannot serve stale cached pages
    try {
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
    } catch {
      // Proceed even if unregister fails
    }

    // 2. Delete all Cache Storage buckets (does NOT touch localStorage!)
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // Safe to ignore
    }

    // 3. Prime fresh index.html from network & give iOS a moment to flush SW state
    showUpdateOverlay(title, 'Downloading latest version...');
    try {
      await fetch(`./index.html?t=${Date.now()}`, { cache: 'reload' });
    } catch {
      // Ignore if transient
    }

    showUpdateOverlay(title, 'Restarting app in 2 seconds...');
    await waitMs(1200);
    showUpdateOverlay(title, 'Restarting app in 1 second...');
    await waitMs(1000);

    // 4. Hard-navigate with unique query string to bypass iOS standalone PWA memory cache
    const stamp = Date.now();
    const verParam = encodeURIComponent(nextVersionLabel || 'latest');
    window.location.replace(`${window.location.pathname}?updated=${verParam}&t=${stamp}`);
  }

  async function checkForUpdates(manual = false) {
    if (!navigator.onLine) {
      if (manual) showToast("You're offline");
      return;
    }

    const now = Date.now();
    if (!manual && now - lastUpdateCheckAt < 30000) return;
    lastUpdateCheckAt = now;

    if (manual && checkUpdateBtn) {
      checkUpdateBtn.disabled = true;
      checkUpdateBtn.textContent = 'Checking...';
    }

    try {
      const res = await fetch(`./version.json?t=${Date.now()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data && typeof data.version === 'string' && data.version !== APP_VERSION) {
          await applyAppUpdate(data.version);
          return;
        }
      }

      if (swRegistration) {
        await swRegistration.update();
        if (swRegistration.waiting) {
          await applyAppUpdate();
          return;
        }
      }

      if (manual) {
        showToast(`Up to date (${APP_VERSION})`);
      }
    } catch {
      if (manual) {
        showToast('Could not check updates');
      }
    } finally {
      if (manual && checkUpdateBtn) {
        checkUpdateBtn.disabled = false;
        checkUpdateBtn.textContent = 'Check Now';
      }
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      const hadController = Boolean(navigator.serviceWorker.controller);

      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController && !isReloadingForUpdate) {
          applyAppUpdate();
        }
      });

      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('./sw.js', { updateViaCache: 'none' })
          .then((reg) => {
            swRegistration = reg;
            if (reg.waiting) {
              reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            }
            reg.addEventListener('updatefound', () => {
              const installing = reg.installing;
              if (!installing) return;
              installing.addEventListener('statechange', () => {
                if (installing.state === 'installed' && navigator.serviceWorker.controller) {
                  installing.postMessage({ type: 'SKIP_WAITING' });
                }
              });
            });
          })
          .catch(() => {
            // Safe to ignore if opened via file:// or unsupported context
          });

        // Silent version check on load
        checkForUpdates(false);
      });
    } else {
      window.addEventListener('load', () => checkForUpdates(false));
    }

    // Re-check when returning to the iPhone PWA or PC browser tab from background
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        checkForUpdates(false);
        maybePromptDailyWeighin();
        if (
          isCloudConfigured() &&
          (cloudConfig.autoSync || cloudConfig.pending) &&
          navigator.onLine &&
          Date.now() - lastCloudCheckAt >= 8000
        ) {
          syncWithGitHub({ manual: false });
        }
      }
    });
  }

  // --- Init ---
  function init() {
    if (appVersionBadge) appVersionBadge.textContent = APP_VERSION;
    if (settingsVersionText) settingsVersionText.textContent = APP_VERSION;
    if (settingsVersionInline) settingsVersionInline.textContent = APP_VERSION;
    applyUnitUI();
    bindEvents();
    updateHeader();
    renderLogView();
    const pairedFromHash = applyHashDeviceSync();
    applyUrlSyncParams();
    updateCloudStatusUI();
    if (pairedFromHash && navigator.onLine) {
      syncWithGitHub({ manual: true });
    } else if (isCloudConfigured() && (cloudConfig.autoSync || cloudConfig.pending) && navigator.onLine) {
      syncWithGitHub({ manual: false });
    }
    registerServiceWorker();
    setTimeout(() => maybePromptDailyWeighin(), 350);
  }

  init();
})();
