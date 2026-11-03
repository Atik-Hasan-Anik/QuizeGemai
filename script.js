// --- QuizGem AI application controller ---

// Supported Gemini models; keep in sync with the selects in index.html.
const DEFAULT_MODEL = 'gemini-3.8-flash';
const VALIDATION_MODEL = 'gemini-3.5-flash-lite';
const SUPPORTED_MODELS = [
  'gemini-3.8-flash',
  'gemini-3.6-flash',
  'gemini-3.5-flash-lite',
  'gemini-3.1-flash-lite'
];
const SUPPORTED_QUESTION_COUNTS = ['5', '10', '15', '20', '25', '50'];

// Default Application State
const state = {
  apiKey: null,
  currentPage: 'dashboard',
  theme: 'light',
  history: [],
  activeQuiz: null,
  settings: {
    defaultModel: DEFAULT_MODEL,
    defaultCount: '5'
  },
  sidebarOpen: false
};

let activeQuizTimer = null;

// Suggestions Array for Topic Input
const topicSuggestions = [
  "Advanced JavaScript Async/Await",
  "Quantum Physics Basics",
  "World War II Milestones",
  "Human Anatomy Systems",
  "Artificial Intelligence Ethics",
  "Ancient Roman Architecture",
  "Python Algorithms and Data Structures",
  "Marine Biology Ecosystems"
];

// In-Flight Copywriting Checklist for Generator Loading Overlay
const loadingCopyPhrases = [
  "Analyzing target topic parameters...",
  "Drafting conceptual question matrices...",
  "Synthesizing multiple choice distractors...",
  "Structuring strict JSON answer objects...",
  "Calibrating educational content explanations...",
  "Validating schema format integrity..."
];

// --- DOM Nodes Cache ---
let DOM = {};

function cacheDOM() {
  DOM = {
    // Navigation & Layout
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    menuToggleBtn: document.getElementById('menuToggleBtn'),
    logoLink: document.getElementById('logoLink'),
    navLinks: document.querySelectorAll('.nav-link'),
    pageSections: document.querySelectorAll('.page'),
    pageTitle: document.getElementById('pageTitle'),
    pageSubtitle: document.getElementById('pageSubtitle'),
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    sunIcon: document.getElementById('sunIcon'),
    moonIcon: document.getElementById('moonIcon'),

    // Status
    sidebarApiBadge: document.getElementById('sidebarApiBadge'),
    sidebarApiStatusText: document.getElementById('sidebarApiStatusText'),

    // Dashboard Page
    statQuizzesGenerated: document.getElementById('statQuizzesGenerated'),
    statTotalQuestions: document.getElementById('statTotalQuestions'),
    statFavoriteTopic: document.getElementById('statFavoriteTopic'),
    statQuizzesCompleted: document.getElementById('statQuizzesCompleted'),
    statAvgAccuracy: document.getElementById('statAvgAccuracy'),
    dashboardActivityList: document.getElementById('dashboardActivityList'),
    dashboardGenerateCta: document.getElementById('dashboardGenerateCta'),
    dashboardMotivationText: document.getElementById('dashboardMotivationText'),
    dashboardRankBadge: document.getElementById('dashboardRankBadge'),
    dashboardRankLabel: document.getElementById('dashboardRankLabel'),

    // Generator Page Form
    quizGeneratorForm: document.getElementById('quizGeneratorForm'),
    quizTopicInput: document.getElementById('quizTopic'),
    suggestionChipsContainer: document.getElementById('suggestionChipsContainer'),
    quizDifficulty: document.getElementById('quizDifficulty'),
    quizModel: document.getElementById('quizModel'),
    quizCount: document.getElementById('quizCount'),
    typeMultipleChoice: document.getElementById('typeMultipleChoice'),
    typeTrueFalse: document.getElementById('typeTrueFalse'),
    typeFillBlank: document.getElementById('typeFillBlank'),
    generateSubmitBtn: document.getElementById('generateSubmitBtn'),

    // Generator Page Output Canvas
    quizResultWrapper: document.getElementById('quizResultWrapper'),
    quizPlaceholder: document.getElementById('quizPlaceholder'),
    quizActiveContainer: document.getElementById('quizActiveContainer'),
    renderedQuizTitle: document.getElementById('renderedQuizTitle'),
    renderedQuizTopic: document.getElementById('renderedQuizTopic'),
    renderedQuizDifficulty: document.getElementById('renderedQuizDifficulty'),
    questionsContainer: document.getElementById('questionsContainer'),

    // Luxury Quiz Player Page
    quizPlayerTitle: document.getElementById('quizPlayerTitle'),
    quizPlayerTopic: document.getElementById('quizPlayerTopic'),
    quizPlayerDifficulty: document.getElementById('quizPlayerDifficulty'),
    quizPlayerProgressText: document.getElementById('quizPlayerProgressText'),
    quizPlayerProgressBar: document.getElementById('quizPlayerProgressBar'),
    quizPlayerQuestionsList: document.getElementById('quizPlayerQuestionsList'),
    quizPlayerScoreCard: document.getElementById('quizPlayerScoreCard'),
    scoreCirclePath: document.getElementById('scoreCirclePath'),
    scorePercentageText: document.getElementById('scorePercentageText'),
    scorePointsText: document.getElementById('scorePointsText'),
    scorePerformanceTag: document.getElementById('scorePerformanceTag'),
    scorePlayerBackBtn: document.getElementById('scorePlayerBackBtn'),
    scorePlayerRetryBtn: document.getElementById('scorePlayerRetryBtn'),
    quizPlayerBackBtn: document.getElementById('quizPlayerBackBtn'),
    quizPlayerTimerText: document.getElementById('quizPlayerTimerText'),
    quizPlayerTimerWidget: document.getElementById('quizPlayerTimerWidget'),
    dashboardTrophyGrid: document.getElementById('dashboardTrophyGrid'),

    // Export Toolbar Buttons
    exportCopyBtn: document.getElementById('exportCopyBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    exportTxtBtn: document.getElementById('exportTxtBtn'),
    exportPrintBtn: document.getElementById('exportPrintBtn'),

    // History Page
    historySearchInput: document.getElementById('historySearchInput'),
    historyGridContainer: document.getElementById('historyGridContainer'),

    // Settings Page
    settingDefaultModel: document.getElementById('settingDefaultModel'),
    settingDefaultCount: document.getElementById('settingDefaultCount'),
    settingsApiKeyInput: document.getElementById('settingsApiKeyInput'),
    settingsKeyToggleBtn: document.getElementById('settingsKeyToggleBtn'),
    settingsClearKeyBtn: document.getElementById('settingsClearKeyBtn'),
    settingsChangeKeyBtn: document.getElementById('settingsChangeKeyBtn'),
    nuclearResetBtn: document.getElementById('nuclearResetBtn'),

    // Overlays & Notifications
    authGateway: document.getElementById('authGateway'),
    gatewayAuthForm: document.getElementById('gatewayAuthForm'),
    gatewayApiKey: document.getElementById('gatewayApiKey'),
    gatewayKeyToggleBtn: document.getElementById('gatewayKeyToggleBtn'),
    gatewaySaveBtn: document.getElementById('gatewaySaveBtn'),
    gatewayEyeOpenIcon: document.getElementById('gatewayEyeOpenIcon'),
    gatewayEyeClosedIcon: document.getElementById('gatewayEyeClosedIcon'),
    loadingOverlay: document.getElementById('loadingOverlay'),
    loadingCopyText: document.getElementById('loadingCopyText'),
    toastContainer: document.getElementById('toastContainer')
  };
}

// --- App Initialization ---
window.addEventListener('DOMContentLoaded', () => {
  cacheDOM();
  loadLocalStorage();
  setupEventListeners();
  applyInitialState();
});

// --- Theme Management ---
function setTheme(theme) {
  state.theme = theme;
  localStorage.setItem('quizgem_theme', theme);
  document.documentElement.setAttribute('data-theme', theme);

  if (theme === 'dark') {
    DOM.sunIcon.style.display = 'none';
    DOM.moonIcon.style.display = 'block';
  } else {
    DOM.sunIcon.style.display = 'block';
    DOM.moonIcon.style.display = 'none';
  }
}

function toggleTheme() {
  setTheme(state.theme === 'light' ? 'dark' : 'light');
  showToast(`Switched to ${state.theme} mode`, 'info');
}

// --- LocalStorage Integration ---
function loadLocalStorage() {
  // Theme load
  const savedTheme = localStorage.getItem('quizgem_theme');
  if (savedTheme) {
    state.theme = savedTheme;
  } else {
    // OS preference fallback
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    state.theme = prefersDark ? 'dark' : 'light';
  }

  // API Key load
  state.apiKey = localStorage.getItem('quizgem_api_key');

  // History load
  const savedHistory = localStorage.getItem('quizgem_history');
  if (savedHistory) {
    try {
      state.history = JSON.parse(savedHistory);
    } catch (e) {
      state.history = [];
      localStorage.setItem('quizgem_history', JSON.stringify([]));
    }
  }

  // Settings load
  const savedSettings = localStorage.getItem('quizgem_settings');
  if (savedSettings) {
    try {
      state.settings = JSON.parse(savedSettings);
    } catch (e) {
      // Keep state defaults
    }
  }

  // Normalize settings saved before the model/count lineup changed.
  if (!state.settings || typeof state.settings !== 'object') {
    state.settings = { defaultModel: DEFAULT_MODEL, defaultCount: '5' };
  }
  if (!SUPPORTED_MODELS.includes(state.settings.defaultModel)) {
    state.settings.defaultModel = DEFAULT_MODEL;
  }
  if (!SUPPORTED_QUESTION_COUNTS.includes(String(state.settings.defaultCount))) {
    state.settings.defaultCount = '5';
  }
}

function saveHistory() {
  localStorage.setItem('quizgem_history', JSON.stringify(state.history));
  updateDashboardStats();
}

function saveSettings() {
  localStorage.setItem('quizgem_settings', JSON.stringify(state.settings));
}

// --- Navigation & Routing SPA ---
function applyInitialState() {
  // Sync Theme
  setTheme(state.theme);

  // Sync API badge and gateways
  updateApiStatus(state.apiKey ? 'connected' : 'offline');
  if (!state.apiKey) {
    DOM.authGateway.style.display = 'flex';
  } else {
    DOM.authGateway.style.display = 'none';
  }

  // Sync Settings Inputs
  DOM.settingDefaultModel.value = state.settings.defaultModel;
  DOM.settingDefaultCount.value = state.settings.defaultCount;
  syncSettingsApiKeyDisplay();

  // Sync Form Defaults
  DOM.quizModel.value = state.settings.defaultModel;
  DOM.quizCount.value = state.settings.defaultCount;

  // Render Stats & dashboard
  updateDashboardStats();
  renderDashboardActivity();

  // Set default chips topics dynamically
  renderSuggestionChips();

  // Navigate to dashboard initially
  navigateToPage(state.currentPage);
}

function navigateToPage(pageId) {
  state.currentPage = pageId;

  if (activeQuizTimer) {
    clearInterval(activeQuizTimer);
    activeQuizTimer = null;
  }

  // Deactivate all nav links and page views
  DOM.navLinks.forEach(link => {
    if (link.getAttribute('data-target') === pageId) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  DOM.pageSections.forEach(section => {
    if (section.id === `page-${pageId}`) {
      section.classList.add('active');
    } else {
      section.classList.remove('active');
    }
  });

  // Header updates depending on page
  let title = "Dashboard";
  let subtitle = "Overview of your generated quizzes and metrics";

  switch (pageId) {
    case 'dashboard':
      title = "Dashboard";
      subtitle = "Overview of your generated quizzes and metrics";
      updateDashboardStats();
      renderDashboardActivity();
      break;
    case 'generate':
      title = "Generate Quiz";
      subtitle = "Construct customizable assessments using Gemini AI models";
      break;
    case 'history':
      title = "Quiz History";
      subtitle = "Browse, filter, and reload your previously generated tests";
      renderHistoryList();
      break;
    case 'settings':
      title = "System Settings";
      subtitle = "Configure application parameters and local data stores";
      break;
    case 'quiz':
      title = "Quiz Player";
      subtitle = "Luxury interactive assessment experience";
      break;
  }

  DOM.pageTitle.textContent = title;
  DOM.pageSubtitle.textContent = subtitle;

  // Close sidebar drawer on mobile
  closeSidebar();
}

function toggleSidebar() {
  state.sidebarOpen = !state.sidebarOpen;
  if (state.sidebarOpen) {
    DOM.sidebar.classList.add('active');
    DOM.sidebarBackdrop.classList.add('active');
  } else {
    closeSidebar();
  }
}

function closeSidebar() {
  state.sidebarOpen = false;
  DOM.sidebar.classList.remove('active');
  DOM.sidebarBackdrop.classList.remove('active');
}

// --- API Status Badge ---
function updateApiStatus(status) {
  if (status === 'connected') {
    DOM.sidebarApiBadge.classList.add('connected');
    DOM.sidebarApiStatusText.textContent = "API Connected";
  } else {
    DOM.sidebarApiBadge.classList.remove('connected');
    DOM.sidebarApiStatusText.textContent = "API Key Missing";
  }
}

// --- Toast Notifications ---
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;

  // Icon definition
  let iconSvg = '';
  switch (type) {
    case 'success':
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
      break;
    case 'error':
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`;
      break;
    case 'warning':
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
      break;
    default:
      iconSvg = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`;
  }

  toast.innerHTML = `
    <div class="toast-icon">${iconSvg}</div>
    <div class="toast-message">${message}</div>
  `;

  DOM.toastContainer.appendChild(toast);

  // Trigger browser paint to start transition
  setTimeout(() => {
    toast.classList.add('show');
  }, 10);

  // Auto clean up
  setTimeout(() => {
    toast.classList.remove('show');
    // Wait for transition before deleting node
    setTimeout(() => {
      toast.remove();
    }, 400);
  }, 4000);
}

// --- API Key Gateway Validation ---
async function validateApiKey(key) {
  // Validation query uses the cheapest current model.
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${VALIDATION_MODEL}:generateContent?key=${key}`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: "Hello"
          }
        ]
      }
    ],
    generationConfig: {
      maxOutputTokens: 5
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    const message = errData.error?.message || `HTTP error ${response.status}`;
    throw new Error(message);
  }

  return true;
}

// --- Quiz Generation API Pipeline ---
async function fetchQuizFromAI(topic, difficulty, model, count, types) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${state.apiKey}`;

  // Convert friendly names to standard schema formats
  const typeLabels = types.map(t => {
    if (t === 'multiple_choice') return "Multiple Choice (4 options)";
    if (t === 'true_false') return "True/False (exactly two options: 'True' or 'False')";
    if (t === 'fill_in_the_blank') return "Fill in the Blank (empty options array, exact correct text string)";
    return t;
  });

  const promptText = `Generate a quiz about the topic '${topic}' at difficulty level '${difficulty}'.
The quiz must contain exactly ${count} questions of these formats: ${typeLabels.join(', ')}.
Distribute the question formats evenly if multiple formats are requested.
Ensure questions are high quality and answers are detailed.`;

  const payload = {
    contents: [
      {
        parts: [
          {
            text: promptText
          }
        ]
      }
    ],
    systemInstruction: {
      parts: [
        {
          text: `You are an expert quiz creator. You must output only a valid JSON object matching the requested schema.
For multiple_choice, options must contain exactly 4 text values, and correctAnswer must match one of the options exactly.
For true_false, options must be exactly ["True", "False"], and correctAnswer must be either "True" or "False".
For fill_in_the_blank, options must be an empty array [], and correctAnswer must be the exact short-answer word or phrase that completes the sentence.
Do not format with Markdown formatting like \`\`\`json. Return pure JSON only.`
        }
      ]
    },
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: {
          quizTitle: { "type": "STRING" },
          topic: { "type": "STRING" },
          difficulty: { "type": "STRING" },
          questions: {
            "type": "ARRAY",
            "items": {
              "type": "OBJECT",
              "properties": {
                "id": { "type": "INTEGER" },
                "type": { "type": "STRING", "description": "Must be exactly 'multiple_choice', 'true_false', or 'fill_in_the_blank'" },
                "questionText": { "type": "STRING" },
                "options": {
                  "type": "ARRAY",
                  "items": { "type": "STRING" },
                  "description": "Array of choices. Keep empty for fill_in_the_blank."
                },
                "correctAnswer": { "type": "STRING", "description": "The correct answer value matching the option or blank text." },
                "explanation": { "type": "STRING", "description": "Detailed educational explanation of why this answer is correct." }
              },
              "required": ["id", "type", "questionText", "options", "correctAnswer", "explanation"]
            }
          }
        },
        "required": ["quizTitle", "topic", "difficulty", "questions"]
      }
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    const message = errorBody.error?.message || `HTTP ${response.status}`;
    throw new Error(message);
  }

  const result = await response.json();

  if (!result.candidates?.[0]?.content?.parts?.[0]?.text) {
    throw new Error("Invalid structure returned from Gemini models. No content parts found.");
  }

  let textResponse = result.candidates[0].content.parts[0].text.trim();

  // Sanity strip markdown backticks just in case
  if (textResponse.startsWith('```')) {
    textResponse = textResponse.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
  }

  try {
    return JSON.parse(textResponse);
  } catch (parseError) {
    console.error("Raw response parsing error. Payload was: ", textResponse);
    throw new Error("Unable to parse generated text as JSON. Format error.");
  }
}

// --- Async Loading UI Carousel ---
let loadingIntervalId = null;
function startLoadingSpinner() {
  DOM.loadingOverlay.classList.add('active');
  let counter = 0;
  DOM.loadingCopyText.textContent = loadingCopyPhrases[0];

  loadingIntervalId = setInterval(() => {
    counter = (counter + 1) % loadingCopyPhrases.length;
    DOM.loadingCopyText.textContent = loadingCopyPhrases[counter];
  }, 2200);
}

function stopLoadingSpinner() {
  DOM.loadingOverlay.classList.remove('active');
  if (loadingIntervalId) {
    clearInterval(loadingIntervalId);
    loadingIntervalId = null;
  }
}

// --- Suggestion Chips Renderer ---
function renderSuggestionChips() {
  DOM.suggestionChipsContainer.innerHTML = '';
  // Pick 4 random suggestions
  const shuffled = [...topicSuggestions].sort(() => 0.5 - Math.random()).slice(0, 4);
  shuffled.forEach(topic => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'suggestion-chip';
    btn.textContent = topic.length > 20 ? topic.substring(0, 18) + '...' : topic;
    btn.setAttribute('data-val', topic);
    btn.addEventListener('click', () => {
      DOM.quizTopicInput.value = topic;
      DOM.quizTopicInput.focus();
      // Visual feedback blink
      DOM.quizTopicInput.style.borderColor = 'var(--accent)';
      setTimeout(() => {
        DOM.quizTopicInput.style.borderColor = '';
      }, 500);
    });
    DOM.suggestionChipsContainer.appendChild(btn);
  });
}

// --- Quiz Output Dynamic Renderer ---
function renderActiveQuiz(quiz) {
  // Store quiz title / meta info
  DOM.renderedQuizTitle.textContent = quiz.quizTitle || "Untitled Assessment";
  DOM.renderedQuizTopic.textContent = quiz.topic || "General Topic";
  DOM.renderedQuizDifficulty.textContent = quiz.difficulty || "Medium";

  DOM.questionsContainer.innerHTML = '';

  quiz.questions.forEach((q, idx) => {
    const qIndex = idx + 1;
    const card = document.createElement('div');
    card.className = 'glass-card question-card';
    card.setAttribute('data-id', q.id);

    // Formatted type tag
    let typeName = 'Multiple Choice';
    if (q.type === 'true_false') typeName = 'True / False';
    if (q.type === 'fill_in_the_blank') typeName = 'Fill in the Blank';

    // Header Structure
    const header = document.createElement('div');
    header.className = 'question-card-header';
    header.innerHTML = `
      <span class="question-number-badge">Question ${qIndex}</span>
      <span class="question-type-badge">${typeName}</span>
    `;
    card.appendChild(header);

    // Question Text
    const textNode = document.createElement('div');
    textNode.className = 'question-text';
    textNode.textContent = q.questionText;
    card.appendChild(textNode);

    // Interaction Body
    const actionArea = document.createElement('div');
    actionArea.className = 'question-action-area';

    if (q.type === 'multiple_choice' || q.type === 'true_false') {
      const optionsUl = document.createElement('ul');
      optionsUl.className = 'options-list';

      q.options.forEach((opt, oIdx) => {
        const letter = String.fromCharCode(65 + oIdx); // A, B, C, D
        const li = document.createElement('li');
        li.className = 'option-item';
        li.setAttribute('tabindex', '0');
        li.setAttribute('role', 'button');
        li.innerHTML = `
          <span><span class="option-letter">${letter}.</span><span class="option-text">${opt}</span></span>
        `;

        // Option selection listener
        const handleSelection = () => {
          // Prevent double clicking
          if (li.classList.contains('disabled')) return;

          const allOptions = optionsUl.querySelectorAll('.option-item');
          allOptions.forEach(item => item.classList.add('disabled'));

          const isCorrect = (opt.trim() === q.correctAnswer.trim());
          if (isCorrect) {
            li.classList.add('selected-correct');
            showToast("Correct Answer!", "success");
          } else {
            li.classList.add('selected-incorrect');
            showToast("Incorrect Answer", "error");

            // Reveal the correct option
            allOptions.forEach(item => {
              const itemTextNode = item.querySelector('.option-text');
              if (itemTextNode && itemTextNode.textContent.trim() === q.correctAnswer.trim()) {
                item.classList.add('reveal-correct');
              }
            });
          }

          // Expand Accordion Explanation
          const accordionContent = card.querySelector('.explanation-content');
          const accordionToggle = card.querySelector('.explanation-toggle');
          if (accordionContent && accordionToggle) {
            accordionToggle.classList.add('active');
            accordionContent.classList.add('expanded');
            accordionContent.style.maxHeight = accordionContent.scrollHeight + "px";
          }
        };

        li.addEventListener('click', handleSelection);
        li.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleSelection();
          }
        });

        optionsUl.appendChild(li);
      });
      actionArea.appendChild(optionsUl);
    }
    else if (q.type === 'fill_in_the_blank') {
      const inputWrapper = document.createElement('div');
      inputWrapper.className = 'blank-input-wrapper';

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'form-control blank-input';
      input.placeholder = 'Type your short answer here...';

      const submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.className = 'btn btn-secondary blank-submit-btn';
      submitBtn.textContent = 'Submit';

      const gradeBlankAnswer = () => {
        const value = input.value.trim();
        if (!value) {
          showToast("Please enter an answer first.", "warning");
          return;
        }

        input.disabled = true;
        submitBtn.disabled = true;

        // Perform case insensitive trim match
        const match = (value.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim());
        if (match) {
          input.classList.add('selected-correct');
          input.style.borderColor = 'var(--color-success)';
          showToast("Correct Answer!", "success");
        } else {
          input.classList.add('selected-incorrect');
          input.style.borderColor = 'var(--color-error)';
          showToast(`Incorrect. Correct answer is: ${q.correctAnswer}`, "error");
        }

        // Expand Accordion Explanation
        const accordionContent = card.querySelector('.explanation-content');
        const accordionToggle = card.querySelector('.explanation-toggle');
        if (accordionContent && accordionToggle) {
          accordionToggle.classList.add('active');
          accordionContent.classList.add('expanded');
          accordionContent.style.maxHeight = accordionContent.scrollHeight + "px";
        }
      };

      submitBtn.addEventListener('click', gradeBlankAnswer);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          gradeBlankAnswer();
        }
      });

      inputWrapper.appendChild(input);
      inputWrapper.appendChild(submitBtn);
      actionArea.appendChild(inputWrapper);
    }

    card.appendChild(actionArea);

    // Accordion Explanation block
    const accordion = document.createElement('div');
    accordion.className = 'explanation-accordion';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'explanation-toggle';
    toggleBtn.innerHTML = `
      <span>Educational Explanation</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    `;

    const contentPanel = document.createElement('div');
    contentPanel.className = 'explanation-content';
    contentPanel.innerHTML = `
      <div class="explanation-card">
        <strong style="display:block; margin-bottom:0.25rem; color:var(--text-main)">Correct Answer:</strong>
        <span style="display:block; margin-bottom:0.5rem; font-weight:600">${q.correctAnswer}</span>
        ${q.explanation}
      </div>
    `;

    toggleBtn.addEventListener('click', () => {
      toggleBtn.classList.toggle('active');
      contentPanel.classList.toggle('expanded');

      if (contentPanel.classList.contains('expanded')) {
        contentPanel.style.maxHeight = contentPanel.scrollHeight + "px";
      } else {
        contentPanel.style.maxHeight = "0";
      }
    });

    accordion.appendChild(toggleBtn);
    accordion.appendChild(contentPanel);
    card.appendChild(accordion);

    DOM.questionsContainer.appendChild(card);
  });
}

function renderLuxuryQuizPlayer(quiz) {
  if (activeQuizTimer) {
    clearInterval(activeQuizTimer);
    activeQuizTimer = null;
  }

  DOM.quizPlayerTitle.textContent = quiz.quizTitle || "Untitled Assessment";
  DOM.quizPlayerTopic.textContent = quiz.topic || "General Topic";
  DOM.quizPlayerDifficulty.textContent = quiz.difficulty || "Medium";

  DOM.quizPlayerQuestionsList.innerHTML = '';
  DOM.quizPlayerQuestionsList.style.display = 'flex';
  DOM.quizPlayerScoreCard.style.display = 'none';
  DOM.quizPlayerTimerWidget.style.display = 'flex';

  const total = quiz.questions.length;
  const userAnswers = {};
  let currentQuestionIndex = 0;
  let secondsLeft = 60;
  let questionStartTime = 0;

  const startTimer = () => {
    if (activeQuizTimer) clearInterval(activeQuizTimer);
    secondsLeft = 60;
    DOM.quizPlayerTimerText.textContent = "60s";
    DOM.quizPlayerTimerWidget.classList.remove('warning');
    questionStartTime = Date.now();

    activeQuizTimer = setInterval(() => {
      secondsLeft--;
      DOM.quizPlayerTimerText.textContent = `${secondsLeft}s`;

      if (secondsLeft <= 10) {
        DOM.quizPlayerTimerWidget.classList.add('warning');
      }

      if (secondsLeft <= 0) {
        clearInterval(activeQuizTimer);
        activeQuizTimer = null;
        handleTimeout();
      }
    }, 1000);
  };

  const handleTimeout = () => {
    showToast("Time's Up!", "warning");
    const q = quiz.questions[currentQuestionIndex];
    userAnswers[q.id] = { answer: "[Time Expired]", isCorrect: false, timeTaken: 60 };

    const activeCard = DOM.quizPlayerQuestionsList.querySelector(`.question-card[data-id="${q.id}"]`);
    if (activeCard) {
      if (q.type === 'multiple_choice' || q.type === 'true_false') {
        const options = activeCard.querySelectorAll('.option-item');
        options.forEach(opt => {
          opt.classList.add('disabled');
          const optText = opt.querySelector('.option-text')?.textContent.trim();
          if (optText === q.correctAnswer.trim()) {
            opt.classList.add('reveal-correct');
          }
        });
      } else if (q.type === 'fill_in_the_blank') {
        const input = activeCard.querySelector('.blank-input');
        const submitBtn = activeCard.querySelector('.blank-submit-btn');
        if (input) {
          input.disabled = true;
          input.classList.add('selected-incorrect');
          input.style.borderColor = 'var(--color-error)';
        }
        if (submitBtn) submitBtn.disabled = true;
      }

      const accordionContent = activeCard.querySelector('.explanation-content');
      const accordionToggle = activeCard.querySelector('.explanation-toggle');
      if (accordionContent && accordionToggle) {
        accordionToggle.classList.add('active');
        accordionContent.classList.add('expanded');
        accordionContent.style.maxHeight = accordionContent.scrollHeight + "px";
      }

      const nextBtn = activeCard.querySelector('.btn-next-question');
      if (nextBtn) nextBtn.style.display = 'inline-flex';
    }

    updateQuizProgress(false);
  };

  const updateQuizProgress = (shouldProceed = true) => {
    const answered = Object.keys(userAnswers).length;
    DOM.quizPlayerProgressText.textContent = `${answered} of ${total} Completed`;
    DOM.quizPlayerProgressBar.style.width = `${(answered / total) * 100}%`;

    if (answered === total && shouldProceed) {
      if (activeQuizTimer) {
        clearInterval(activeQuizTimer);
        activeQuizTimer = null;
      }
      DOM.quizPlayerTimerWidget.style.display = 'none';

      let correctCount = 0;
      let hasSpeedAnswer = false;
      quiz.questions.forEach(q => {
        const ans = userAnswers[q.id];
        if (ans?.isCorrect) {
          correctCount++;
          if (ans.timeTaken <= 10) {
            hasSpeedAnswer = true;
          }
        }
      });

      const percentage = Math.round((correctCount / total) * 100);

      quiz.completed = true;
      quiz.score = correctCount;
      quiz.scorePercentage = percentage;
      quiz.hasSpeedAnswer = hasSpeedAnswer;
      saveHistory();

      setTimeout(() => {
        DOM.quizPlayerQuestionsList.style.display = 'none';
        DOM.quizPlayerScoreCard.style.display = 'flex';

        DOM.scoreCirclePath.setAttribute('stroke-dasharray', `${percentage}, 100`);
        DOM.scorePercentageText.textContent = `${percentage}%`;
        DOM.scorePointsText.textContent = `You got ${correctCount} out of ${total} questions correct.`;

        let performance = "Keep Learning!";
        if (percentage === 100) performance = "Perfect Score! Exemplary";
        else if (percentage >= 80) performance = "Outstanding Work!";
        else if (percentage >= 60) performance = "Great Effort!";
        DOM.scorePerformanceTag.textContent = performance;

        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 1500);
    }
  };

  const renderQuestion = (index) => {
    DOM.quizPlayerQuestionsList.innerHTML = '';
    const q = quiz.questions[index];
    const qIndex = index + 1;

    const card = document.createElement('div');
    card.className = 'glass-card question-card';
    card.setAttribute('data-id', q.id);
    card.style.animation = 'fadeIn 0.5s ease-out forwards';

    let typeName = 'Multiple Choice';
    if (q.type === 'true_false') typeName = 'True / False';
    if (q.type === 'fill_in_the_blank') typeName = 'Fill in the Blank';

    const header = document.createElement('div');
    header.className = 'question-card-header';
    header.innerHTML = `
      <span class="question-number-badge">Question ${qIndex} of ${total}</span>
      <span class="question-type-badge">${typeName}</span>
    `;
    card.appendChild(header);

    const textNode = document.createElement('div');
    textNode.className = 'question-text';
    textNode.textContent = q.questionText;
    card.appendChild(textNode);

    const actionArea = document.createElement('div');
    actionArea.className = 'question-action-area';

    if (q.type === 'multiple_choice' || q.type === 'true_false') {
      const optionsUl = document.createElement('ul');
      optionsUl.className = 'options-list';

      q.options.forEach((opt, oIdx) => {
        const letter = String.fromCharCode(65 + oIdx);
        const li = document.createElement('li');
        li.className = 'option-item';
        li.setAttribute('tabindex', '0');
        li.setAttribute('role', 'button');
        li.innerHTML = `
          <span><span class="option-letter">${letter}.</span><span class="option-text">${opt}</span></span>
        `;

        const handleSelection = () => {
          if (li.classList.contains('disabled') || userAnswers[q.id]) return;
          if (activeQuizTimer) {
            clearInterval(activeQuizTimer);
            activeQuizTimer = null;
          }

          const allOptions = optionsUl.querySelectorAll('.option-item');
          allOptions.forEach(item => item.classList.add('disabled'));

          const timeTaken = Math.round((Date.now() - questionStartTime) / 1000);
          const isCorrect = (opt.trim() === q.correctAnswer.trim());
          userAnswers[q.id] = { answer: opt, isCorrect, timeTaken };

          if (isCorrect) {
            li.classList.add('selected-correct');
            showToast("Correct Answer!", "success");
          } else {
            li.classList.add('selected-incorrect');
            showToast("Incorrect Answer", "error");

            allOptions.forEach(item => {
              const itemTextNode = item.querySelector('.option-text');
              if (itemTextNode && itemTextNode.textContent.trim() === q.correctAnswer.trim()) {
                item.classList.add('reveal-correct');
              }
            });
          }

          const accordionContent = card.querySelector('.explanation-content');
          const accordionToggle = card.querySelector('.explanation-toggle');
          if (accordionContent && accordionToggle) {
            accordionToggle.classList.add('active');
            accordionContent.classList.add('expanded');
            accordionContent.style.maxHeight = accordionContent.scrollHeight + "px";
          }

          nextBtn.style.display = 'inline-flex';
          updateQuizProgress(false);
        };

        li.addEventListener('click', handleSelection);
        li.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleSelection();
          }
        });

        optionsUl.appendChild(li);
      });
      actionArea.appendChild(optionsUl);
    }
    else if (q.type === 'fill_in_the_blank') {
      const inputWrapper = document.createElement('div');
      inputWrapper.className = 'blank-input-wrapper';

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'form-control blank-input';
      input.placeholder = 'Type your short answer here...';

      const submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.className = 'btn btn-secondary blank-submit-btn';
      submitBtn.textContent = 'Submit';

      const gradeBlankAnswer = () => {
        const value = input.value.trim();
        if (!value) {
          showToast("Please enter an answer first.", "warning");
          return;
        }
        if (activeQuizTimer) {
          clearInterval(activeQuizTimer);
          activeQuizTimer = null;
        }

        input.disabled = true;
        submitBtn.disabled = true;

        const timeTaken = Math.round((Date.now() - questionStartTime) / 1000);
        const match = (value.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim());
        userAnswers[q.id] = { answer: value, isCorrect: match, timeTaken };

        if (match) {
          input.classList.add('selected-correct');
          input.style.borderColor = 'var(--color-success)';
          showToast("Correct Answer!", "success");
        } else {
          input.classList.add('selected-incorrect');
          input.style.borderColor = 'var(--color-error)';
          showToast(`Incorrect. Correct answer is: ${q.correctAnswer}`, "error");
        }

        const accordionContent = card.querySelector('.explanation-content');
        const accordionToggle = card.querySelector('.explanation-toggle');
        if (accordionContent && accordionToggle) {
          accordionToggle.classList.add('active');
          accordionContent.classList.add('expanded');
          accordionContent.style.maxHeight = accordionContent.scrollHeight + "px";
        }

        nextBtn.style.display = 'inline-flex';
        updateQuizProgress(false);
      };

      submitBtn.addEventListener('click', gradeBlankAnswer);
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          gradeBlankAnswer();
        }
      });

      inputWrapper.appendChild(input);
      inputWrapper.appendChild(submitBtn);
      actionArea.appendChild(inputWrapper);
    }

    card.appendChild(actionArea);

    const accordion = document.createElement('div');
    accordion.className = 'explanation-accordion';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'explanation-toggle';
    toggleBtn.innerHTML = `
      <span>Educational Explanation</span>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="6 9 12 15 18 9"></polyline>
      </svg>
    `;

    const contentPanel = document.createElement('div');
    contentPanel.className = 'explanation-content';
    contentPanel.innerHTML = `
      <div class="explanation-card">
        <strong style="display:block; margin-bottom:0.25rem; color:var(--text-main)">Correct Answer:</strong>
        <span style="display:block; margin-bottom:0.5rem; font-weight:600">${q.correctAnswer}</span>
        ${q.explanation}
      </div>
    `;

    toggleBtn.addEventListener('click', () => {
      toggleBtn.classList.toggle('active');
      contentPanel.classList.toggle('expanded');

      if (contentPanel.classList.contains('expanded')) {
        contentPanel.style.maxHeight = contentPanel.scrollHeight + "px";
      } else {
        contentPanel.style.maxHeight = "0";
      }
    });

    accordion.appendChild(toggleBtn);
    accordion.appendChild(contentPanel);
    card.appendChild(accordion);

    const nextBtn = document.createElement('button');
    nextBtn.className = 'btn btn-primary btn-next-question';
    nextBtn.style.cssText = 'margin-top: 1.5rem; display: none; align-self: flex-end;';
    nextBtn.innerHTML = index + 1 === total ? 'Finish Quiz 🏁' : 'Next Question ➡️';
    nextBtn.addEventListener('click', () => {
      if (index + 1 < total) {
        currentQuestionIndex++;
        renderQuestion(currentQuestionIndex);
      } else {
        updateQuizProgress(true);
      }
    });
    card.appendChild(nextBtn);

    DOM.quizPlayerQuestionsList.appendChild(card);
    startTimer();
  };

  DOM.quizPlayerProgressText.textContent = `0 of ${total} Completed`;
  DOM.quizPlayerProgressBar.style.width = `0%`;

  renderQuestion(0);
}

// --- Export Toolbar Handlers ---
function formatQuizAsPlainString(quiz) {
  let output = `========================================\n`;
  output += `QUIZ: ${quiz.quizTitle || "AI Generated Quiz"}\n`;
  output += `Topic: ${quiz.topic}\n`;
  output += `Difficulty: ${quiz.difficulty}\n`;
  output += `========================================\n\n`;

  quiz.questions.forEach((q, idx) => {
    output += `Question ${idx + 1} (${q.type === 'multiple_choice' ? 'Multiple Choice' : q.type === 'true_false' ? 'True/False' : 'Fill Blank'}):\n`;
    output += `${q.questionText}\n`;

    if (q.type === 'multiple_choice' || q.type === 'true_false') {
      q.options.forEach((opt, oIdx) => {
        const letter = String.fromCharCode(65 + oIdx);
        output += `  [ ] ${letter}) ${opt}\n`;
      });
    } else {
      output += `  [ Answer: _______________________ ]\n`;
    }

    output += `\n`;
  });

  output += `========================================\n`;
  output += `ANSWER KEY & EXPLANATIONS\n`;
  output += `========================================\n\n`;

  quiz.questions.forEach((q, idx) => {
    output += `Q${idx + 1}: ${q.correctAnswer}\n`;
    output += `Explanation: ${q.explanation}\n\n`;
  });

  return output;
}

function handleCopyQuiz() {
  if (!state.activeQuiz) return;
  const rawText = formatQuizAsPlainString(state.activeQuiz);
  navigator.clipboard.writeText(rawText)
    .then(() => {
      showToast("Quiz copied to clipboard!", "success");
    })
    .catch(err => {
      showToast("Failed to copy quiz. Access denied.", "error");
    });
}

function handleDownloadJson() {
  if (!state.activeQuiz) return;
  const jsonString = JSON.stringify(state.activeQuiz, null, 2);
  const blob = new Blob([jsonString], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `${state.activeQuiz.topic.toLowerCase().replace(/[^a-z0-9]/g, '_')}_quiz.json`;
  document.body.appendChild(a);
  a.click();

  // Cleanup
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);

  showToast("JSON downloaded successfully!", "success");
}

function handleDownloadTxt() {
  if (!state.activeQuiz) return;
  const rawText = formatQuizAsPlainString(state.activeQuiz);
  const blob = new Blob([rawText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = `${state.activeQuiz.topic.toLowerCase().replace(/[^a-z0-9]/g, '_')}_quiz.txt`;
  document.body.appendChild(a);
  a.click();

  // Cleanup
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);

  showToast("TXT downloaded successfully!", "success");
}

function handlePrintQuiz() {
  if (!state.activeQuiz) return;

  // Automatically expand all explanations for full printed answer keys
  const allAccordions = DOM.questionsContainer.querySelectorAll('.explanation-content');
  const allToggles = DOM.questionsContainer.querySelectorAll('.explanation-toggle');
  allAccordions.forEach(acc => {
    acc.classList.add('expanded');
    acc.style.maxHeight = 'none';
  });
  allToggles.forEach(tog => {
    tog.classList.add('active');
  });

  window.print();
}

// --- Dashboard Statistics and Feed ---
const achievementTrophies = [
  { id: 'first_steps', title: 'First Conquest', desc: 'Successfully complete 1 quiz.', icon: '🎯', check: (stats) => stats.completed >= 1 },
  { id: 'perfect_mind', title: 'Perfect Mind', desc: 'Get 100% accuracy on any quiz.', icon: '🧠', check: (stats) => stats.hasPerfectScore },
  { id: 'scholar', title: 'Dedicated Scholar', desc: 'Complete 5 or more quizzes.', icon: '📚', check: (stats) => stats.completed >= 5 },
  { id: 'sage', title: 'Sage Master', desc: 'Complete 10 or more quizzes.', icon: '🔮', check: (stats) => stats.completed >= 10 },
  { id: 'speedy', title: 'Speed Demon', desc: 'Correctly answer a question in 10s.', icon: '⚡', check: (stats) => stats.hasSpeedAnswer }
];

function renderTrophyShowcase(completedCount, hasPerfectScore, hasSpeedAnswer) {
  if (!DOM.dashboardTrophyGrid) return;
  DOM.dashboardTrophyGrid.innerHTML = '';

  const stats = {
    completed: completedCount,
    hasPerfectScore: hasPerfectScore,
    hasSpeedAnswer: hasSpeedAnswer
  };

  achievementTrophies.forEach(trophy => {
    const isUnlocked = trophy.check(stats);
    const card = document.createElement('div');
    card.className = `trophy-card ${isUnlocked ? 'unlocked' : ''}`;
    card.innerHTML = `
      <div class="trophy-icon">${trophy.icon}</div>
      <div class="trophy-title">${trophy.title}</div>
      <div class="trophy-desc">${trophy.desc}</div>
    `;
    DOM.dashboardTrophyGrid.appendChild(card);
  });
}

function updateDashboardStats() {
  DOM.statQuizzesGenerated.textContent = state.history.length;

  let totalQuestions = 0;
  let completedCount = 0;
  let totalAccuracy = 0;
  const topicCounts = {};

  state.history.forEach(quiz => {
    if (quiz.questions) {
      totalQuestions += quiz.questions.length;
    }
    if (quiz.topic) {
      topicCounts[quiz.topic] = (topicCounts[quiz.topic] || 0) + 1;
    }
    if (quiz.completed) {
      completedCount++;
      totalAccuracy += (quiz.scorePercentage || 0);
    }
  });

  DOM.statTotalQuestions.textContent = totalQuestions;
  DOM.statQuizzesCompleted.textContent = completedCount;

  // Average Score Accuracy
  const avgAccuracy = completedCount > 0 ? Math.round(totalAccuracy / completedCount) : 0;
  DOM.statAvgAccuracy.textContent = `${avgAccuracy}%`;

  // Determine Rank Badge and Motivational Text
  let rank = "Novice";
  let tier = "Scholar Tier";
  let motivation = "You haven't completed any quizzes yet. Take your first quiz to begin your learning growth journey!";

  if (completedCount > 0) {
    if (completedCount >= 10) {
      rank = "Grandmaster";
      tier = "Sage Tier";
      motivation = `Incredible dedication! You've conquered ${completedCount} quizzes with a stellar average of ${avgAccuracy}% accuracy. Keep pushing your cognitive boundaries!`;
    } else if (completedCount >= 5) {
      rank = "Expert";
      tier = "Adept Tier";
      motivation = `Superb progress! With ${completedCount} quizzes completed and a solid ${avgAccuracy}% average accuracy, you are rapidly ascending the cognitive ladder.`;
    } else {
      rank = "Initiate";
      tier = "Apprentice Tier";
      motivation = `Great start! You have successfully completed ${completedCount} quizzes with an average score of ${avgAccuracy}%. Keep testing your mind to level up your score.`;
    }
  }

  if (DOM.dashboardRankBadge) DOM.dashboardRankBadge.textContent = rank;
  if (DOM.dashboardRankLabel) DOM.dashboardRankLabel.textContent = tier;
  if (DOM.dashboardMotivationText) DOM.dashboardMotivationText.textContent = motivation;

  // Render trophies
  const hasPerfectScore = state.history.some(q => q.completed && q.scorePercentage === 100);
  const hasSpeedAnswer = state.history.some(q => q.completed && q.hasSpeedAnswer);
  renderTrophyShowcase(completedCount, hasPerfectScore, hasSpeedAnswer);

  // Determine Favorite Topic
  let fav = "None";
  let maxCount = 0;
  for (const [topic, count] of Object.entries(topicCounts)) {
    if (count > maxCount) {
      maxCount = count;
      fav = topic;
    }
  }

  DOM.statFavoriteTopic.textContent = fav;
  DOM.statFavoriteTopic.title = fav; // Tooltip in case it overflows
}

function renderDashboardActivity() {
  DOM.dashboardActivityList.innerHTML = '';

  if (state.history.length === 0) {
    DOM.dashboardActivityList.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: var(--text-muted); font-size: 0.9rem;">
        No recent activity. Generate a quiz to populate logs!
      </div>
    `;
    return;
  }

  // Load last 3 items
  const recent = [...state.history].reverse().slice(0, 3);
  recent.forEach(quiz => {
    const item = document.createElement('div');
    item.className = 'activity-item';

    // Format timestamp
    const date = quiz.timestamp ? new Date(quiz.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Unknown Date';

    item.innerHTML = `
      <div>
        <div class="activity-title">${quiz.quizTitle || quiz.topic}</div>
        <div class="activity-meta">${quiz.topic} • ${quiz.questions?.length || 0} Questions</div>
      </div>
      <div style="display: flex; gap: 0.5rem; align-items: center;">
        <span class="activity-meta" style="margin-right: 0.5rem;">${date}</span>
        <button class="btn btn-secondary" style="padding: 0.4rem 0.8rem; font-size: 0.75rem;">View</button>
      </div>
    `;

    // Connect View button
    item.querySelector('.btn').addEventListener('click', () => {
      loadQuizToGenerateCanvas(quiz);
    });

    DOM.dashboardActivityList.appendChild(item);
  });
}

// --- History List View & Filters ---
function renderHistoryList(filterQuery = "") {
  DOM.historyGridContainer.innerHTML = '';

  const filtered = state.history.filter(quiz => {
    const term = filterQuery.toLowerCase().trim();
    if (!term) return true;

    const titleMatch = (quiz.quizTitle || "").toLowerCase().includes(term);
    const topicMatch = (quiz.topic || "").toLowerCase().includes(term);
    return titleMatch || topicMatch;
  });

  if (filtered.length === 0) {
    DOM.historyGridContainer.innerHTML = `
      <div class="history-empty-state">
        <svg viewBox="0 0 24 24">
          <circle cx="11" cy="11" r="8"></circle>
          <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
        </svg>
        <h3>No Quizzes Found</h3>
        <p>${filterQuery ? 'Adjust your search queries' : 'Quizzes you generate will list here'}.</p>
      </div>
    `;
    return;
  }

  // Sort descending by timestamp
  const sorted = [...filtered].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  sorted.forEach(quiz => {
    const card = document.createElement('div');
    card.className = 'glass-card history-card';

    const date = quiz.timestamp ? new Date(quiz.timestamp).toLocaleDateString(undefined, {
      year: 'numeric', month: 'short', day: 'numeric'
    }) : 'Unknown Date';

    card.innerHTML = `
      <div class="history-card-header">
        <span class="history-card-date">${date}</span>
        <h4 class="history-card-title">${quiz.quizTitle || "Quiz Assessment"}</h4>
        <div class="history-card-meta">
          <span class="meta-badge badge-topic">${quiz.topic}</span>
          <span class="meta-badge badge-difficulty">${quiz.difficulty}</span>
        </div>
        <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.5rem;">
          Contains <strong>${quiz.questions?.length || 0}</strong> questions
        </div>
      </div>
      <div class="history-card-actions">
        <button class="btn btn-secondary btn-view">View Quiz</button>
        <button class="btn btn-danger btn-delete" title="Purge Record" aria-label="Delete quiz">Delete</button>
      </div>
    `;

    // Hook views
    card.querySelector('.btn-view').addEventListener('click', () => {
      loadQuizToGenerateCanvas(quiz);
    });

    // Hook deletes
    card.querySelector('.btn-delete').addEventListener('click', () => {
      if (confirm(`Are you sure you want to delete "${quiz.quizTitle || quiz.topic}"?`)) {
        deleteQuizFromHistory(quiz.id);
      }
    });

    DOM.historyGridContainer.appendChild(card);
  });
}

function loadQuizToGenerateCanvas(quiz) {
  state.activeQuiz = quiz;
  navigateToPage('quiz');
  renderLuxuryQuizPlayer(quiz);
  showToast(`Loaded "${quiz.quizTitle || quiz.topic}"`, "info");
}

function deleteQuizFromHistory(quizId) {
  state.history = state.history.filter(quiz => quiz.id !== quizId);
  saveHistory();

  // If the active quiz matches the deleted one, return results canvas to placeholder state
  if (state.activeQuiz && state.activeQuiz.id === quizId) {
    state.activeQuiz = null;
    DOM.quizActiveContainer.style.display = 'none';
    DOM.quizPlaceholder.style.display = 'flex';
  }

  // Refresh current view if we are in history
  if (state.currentPage === 'history') {
    renderHistoryList(DOM.historySearchInput.value);
  }

  showToast("Quiz deleted from local records.", "success");
}

// --- Key Settings Form Synchronization ---
function syncSettingsApiKeyDisplay() {
  if (state.apiKey) {
    DOM.settingsApiKeyInput.value = "••••••••••••••••••••••••••••••••";
    DOM.settingsClearKeyBtn.disabled = false;
    DOM.settingsChangeKeyBtn.textContent = "Change Key";
  } else {
    DOM.settingsApiKeyInput.value = "";
    DOM.settingsClearKeyBtn.disabled = true;
    DOM.settingsChangeKeyBtn.textContent = "Enter Key";
  }
}

// --- Select Arrow Direction ---
function setupSelectIndicators() {
  const wrappers = document.querySelectorAll('.select-wrapper');

  wrappers.forEach(wrapper => {
    const select = wrapper.querySelector('select');
    if (!select) return;

    const open = () => wrapper.classList.add('is-open');
    const close = () => wrapper.classList.remove('is-open');

    select.addEventListener('pointerdown', open);
    select.addEventListener('keydown', (event) => {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(event.key)) {
        open();
      } else if (event.key === 'Escape' || event.key === 'Tab') {
        close();
      }
    });
    select.addEventListener('change', close);
    select.addEventListener('blur', close);
  });

  // Clicking anywhere outside a select closes its arrow state.
  document.addEventListener('pointerdown', (event) => {
    wrappers.forEach(wrapper => {
      if (!wrapper.contains(event.target)) {
        wrapper.classList.remove('is-open');
      }
    });
  });
}

// --- Setup Event Listeners ---
function setupEventListeners() {
  setupSelectIndicators();

  // Sidebar routing events
  DOM.navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const target = link.getAttribute('data-target');
      navigateToPage(target);
    });
  });

  DOM.logoLink.addEventListener('click', (e) => {
    e.preventDefault();
    navigateToPage('dashboard');
  });

  // Mobile Hamburger toggles
  DOM.menuToggleBtn.addEventListener('click', toggleSidebar);
  DOM.sidebarBackdrop.addEventListener('click', closeSidebar);

  // Theme Toggler
  DOM.themeToggleBtn.addEventListener('click', toggleTheme);

  // Dashboard CTA redirect
  DOM.dashboardGenerateCta.addEventListener('click', () => {
    navigateToPage('generate');
  });

  // Luxury Quiz Player Navigation & Action Listeners
  DOM.quizPlayerBackBtn.addEventListener('click', () => {
    if (confirm("Are you sure you want to exit the current quiz? Your progress will be lost.")) {
      navigateToPage('dashboard');
    }
  });

  DOM.scorePlayerBackBtn.addEventListener('click', () => {
    navigateToPage('dashboard');
  });

  DOM.scorePlayerRetryBtn.addEventListener('click', () => {
    if (state.activeQuiz) {
      renderLuxuryQuizPlayer(state.activeQuiz);
    }
  });

  // Export Toolbar listeners
  DOM.exportCopyBtn.addEventListener('click', handleCopyQuiz);
  DOM.exportJsonBtn.addEventListener('click', handleDownloadJson);
  DOM.exportTxtBtn.addEventListener('click', handleDownloadTxt);
  DOM.exportPrintBtn.addEventListener('click', handlePrintQuiz);

  // Gateway key visibility toggle
  DOM.gatewayKeyToggleBtn.addEventListener('click', () => {
    const isPass = (DOM.gatewayApiKey.type === 'password');
    DOM.gatewayApiKey.type = isPass ? 'text' : 'password';
    DOM.gatewayEyeOpenIcon.style.display = isPass ? 'none' : 'block';
    DOM.gatewayEyeClosedIcon.style.display = isPass ? 'block' : 'none';
  });

  // Gateway form submissions
  DOM.gatewayAuthForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const key = DOM.gatewayApiKey.value.trim();
    if (!key) {
      showToast("Please enter an API Key", "warning");
      return;
    }

    DOM.gatewaySaveBtn.disabled = true;
    DOM.gatewaySaveBtn.textContent = "Connecting...";

    try {
      await validateApiKey(key);

      // Successfully authenticated
      state.apiKey = key;
      localStorage.setItem('quizgem_api_key', key);
      updateApiStatus('connected');

      DOM.authGateway.style.display = 'none';
      DOM.gatewayApiKey.value = ''; // Clean field

      syncSettingsApiKeyDisplay();
      showToast("API Key validated! System online.", "success");
    } catch (err) {
      console.error(err);
      showToast(`Validation Failed: ${err.message}`, "error");
    } finally {
      DOM.gatewaySaveBtn.disabled = false;
      DOM.gatewaySaveBtn.textContent = "Validate & Connect";
    }
  });

  // Generator submit handlers
  DOM.quizGeneratorForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Safety check API key
    if (!state.apiKey) {
      DOM.authGateway.style.display = 'flex';
      showToast("Authentication required to run AI generation.", "warning");
      return;
    }

    const topic = DOM.quizTopicInput.value.trim();
    const difficulty = DOM.quizDifficulty.value;
    const model = DOM.quizModel.value;
    const count = parseInt(DOM.quizCount.value, 10);

    // Checked question types
    const types = [];
    if (DOM.typeMultipleChoice.checked) types.push('multiple_choice');
    if (DOM.typeTrueFalse.checked) types.push('true_false');
    if (DOM.typeFillBlank.checked) types.push('fill_in_the_blank');

    // Validations
    if (!topic) {
      showToast("Please supply a topic / subject query", "warning");
      DOM.quizTopicInput.focus();
      return;
    }

    if (types.length === 0) {
      showToast("You must select at least one question format.", "warning");
      return;
    }

    // Set UI to loading states
    DOM.generateSubmitBtn.disabled = true;
    startLoadingSpinner();

    try {
      const generatedQuiz = await fetchQuizFromAI(topic, difficulty, model, count, types);

      // Stamp metadata parameters
      generatedQuiz.id = "quiz_" + Date.now() + "_" + Math.floor(Math.random() * 1000);
      generatedQuiz.timestamp = Date.now();
      generatedQuiz.model = model;

      // Backfill structure variables if the model missed them
      if (!generatedQuiz.topic) generatedQuiz.topic = topic;
      if (!generatedQuiz.difficulty) generatedQuiz.difficulty = difficulty;

      // Save to database
      state.history.push(generatedQuiz);
      saveHistory();

      // Load results in view state
      state.activeQuiz = generatedQuiz;
      navigateToPage('quiz');
      renderLuxuryQuizPlayer(generatedQuiz);
      showToast("AI Quiz synthetically crafted!", "success");

      // Refresh suggestion chips for freshness
      renderSuggestionChips();
    } catch (err) {
      console.error(err);
      showToast(`Generation Failed: ${err.message}`, "error");
    } finally {
      DOM.generateSubmitBtn.disabled = false;
      stopLoadingSpinner();
    }
  });

  // History search bar filter triggers
  DOM.historySearchInput.addEventListener('input', (e) => {
    renderHistoryList(e.target.value);
  });

  // Settings: Defaults sync
  DOM.settingDefaultModel.addEventListener('change', (e) => {
    state.settings.defaultModel = e.target.value;
    saveSettings();
    showToast("Default model preferences updated.", "success");
  });

  DOM.settingDefaultCount.addEventListener('change', (e) => {
    state.settings.defaultCount = e.target.value;
    saveSettings();
    showToast("Default question counts updated.", "success");
  });

  // Settings: Key display toggler
  DOM.settingsKeyToggleBtn.addEventListener('click', () => {
    if (!state.apiKey) return;
    const isMasked = (DOM.settingsApiKeyInput.type === 'password');
    DOM.settingsApiKeyInput.type = isMasked ? 'text' : 'password';
    if (isMasked) {
      DOM.settingsApiKeyInput.value = state.apiKey;
    } else {
      DOM.settingsApiKeyInput.value = "••••••••••••••••••••••••••••••••";
    }
  });

  // Settings: Key clear trigger
  DOM.settingsClearKeyBtn.addEventListener('click', () => {
    if (!state.apiKey) return;
    if (confirm("Delete your Gemini API Key? AI generation processes will lock until re-linked.")) {
      state.apiKey = null;
      localStorage.removeItem('quizgem_api_key');
      updateApiStatus('offline');
      syncSettingsApiKeyDisplay();

      // Re-trigger Auth gateway
      DOM.authGateway.style.display = 'flex';
      showToast("API Key deleted. System offline.", "warning");
    }
  });

  // Settings: Key change trigger
  DOM.settingsChangeKeyBtn.addEventListener('click', () => {
    // Open authentication portal
    if (state.apiKey) {
      DOM.gatewayApiKey.value = state.apiKey;
    }
    DOM.authGateway.style.display = 'flex';
  });

  // Settings: Nuclear reset database
  DOM.nuclearResetBtn.addEventListener('click', () => {
    const confirmation = confirm("WARNING: This will permanently wipe your saved API key, default configuration presets, and all generated quiz histories. Proceed?");
    if (confirmation) {
      localStorage.clear();

      // Reset state properties to defaults
      state.apiKey = null;
      state.history = [];
      state.activeQuiz = null;
      state.theme = 'light';
      state.settings = {
        defaultModel: DEFAULT_MODEL,
        defaultCount: '5'
      };

      // Reset DOM Canvas layouts
      DOM.quizActiveContainer.style.display = 'none';
      DOM.quizPlaceholder.style.display = 'flex';
      DOM.historySearchInput.value = '';
      DOM.quizTopicInput.value = '';

      // Apply reset parameters
      applyInitialState();

      showToast("System cache wiped. Reloading state gateway.", "warning");
    }
  });
}
