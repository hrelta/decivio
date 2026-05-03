/* ================================================
   DECIVIO — script.js (FINAL v2)
   Decision logic, toggle system, localStorage
   + extractChoices: pilih antara dua opsi eksplisit
   ================================================ */

/* ===== STATE ===== */
const state = {
  theme: localStorage.getItem('decivio_theme') || 'light',
  mode:  localStorage.getItem('decivio_mode')  || 'gentle',
};

/* ===== INIT ===== */
document.addEventListener('DOMContentLoaded', () => {
  applyTheme(state.theme);
  updateToggles();
  updateModeBadge();

  // Character counter (index.html only)
  const input = document.getElementById('questionInput');
  if (input) {
    input.addEventListener('input', () => {
      const count = input.value.length;
      document.getElementById('charCount').textContent = count;
      if (count > 0) hideError();
    });
  }

  // Result page
  if (document.getElementById('resultText')) {
    loadResult();
  }
});

/* ================================================
   THEME
   ================================================ */
function setTheme(value) {
  state.theme = value;
  localStorage.setItem('decivio_theme', value);
  applyTheme(value);
  updateToggles();
}

function applyTheme(value) {
  document.documentElement.setAttribute('data-theme', value);
}

/* ================================================
   MODE
   ================================================ */
function setMode(value) {
  state.mode = value;
  localStorage.setItem('decivio_mode', value);
  updateToggles();
  updateModeBadge();
}

function updateModeBadge() {
  const badge = document.getElementById('modeBadge');
  if (!badge) return;
  if (state.mode === 'brutal') {
    badge.textContent = '🔥 Brutal Mode';
    badge.classList.add('brutal');
  } else {
    badge.textContent = '🌸 Gentle Mode';
    badge.classList.remove('brutal');
  }
}

/* ================================================
   TOGGLE UI
   ================================================ */
function updateToggles() {
  document.querySelectorAll('#themeToggle .toggle-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.value === state.theme);
  });
  document.querySelectorAll('#modeToggle .toggle-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.value === state.mode);
  });
}

/* ================================================
   INPUT HELPERS
   ================================================ */
function fillQuestion(text) {
  const input = document.getElementById('questionInput');
  if (!input) return;
  input.value = text;
  document.getElementById('charCount').textContent = text.length;
  hideError();
  input.focus();
}

function showError() {
  const err = document.getElementById('errorMsg');
  if (err) {
    err.classList.add('visible');
    setTimeout(() => err.classList.remove('visible'), 3000);
  }
}

function hideError() {
  const err = document.getElementById('errorMsg');
  if (err) err.classList.remove('visible');
}

/* ================================================
   SUBMIT
   ================================================ */
function submitDecision(type) {
  const input = document.getElementById('questionInput');
  if (!input) return;

  const question = input.value.trim();
  if (!question) {
    showError();
    input.focus();
    return;
  }

  localStorage.setItem('decivio_question', question);
  localStorage.setItem('decivio_type', type);
  localStorage.setItem('decivio_mode', state.mode);
  localStorage.setItem('decivio_theme', state.theme);

  const card = document.querySelector('.card');
  if (card) {
    card.classList.add('fade-out');
    setTimeout(() => { window.location.href = 'result.html'; }, 280);
  } else {
    window.location.href = 'result.html';
  }
}

/* ================================================
   EXTRACT CHOICES
   Deteksi dua pilihan eksplisit dari kalimat
   Contoh: "noodles or pizza", "study atau rest"
   ================================================ */
function extractChoices(question) {
  const q = question.trim();

  // Pola: "better X or Y", "should I X or Y", "X or Y", "X atau Y"
  const patterns = [
    /(?:better|should i|antara)?\s*(.+?)\s+or\s+(.+?)(?:\?|$)/i,
    /(?:better|should i|antara)?\s*(.+?)\s+atau\s+(.+?)(?:\?|$)/i,
  ];

  for (const pattern of patterns) {
    const match = q.match(pattern);
    if (match) {
      const a = match[1].replace(/^(i eat|i drink|i buy|i get|i have|eat|drink|buy|get)\s+/i, '').trim();
      const b = match[2].replace(/^(i eat|i drink|i buy|i get|i have|eat|drink|buy|get)\s+/i, '').trim();
      if (a && b && a.length < 40 && b.length < 40) {
        return { a, b };
      }
    }
  }
  return null;
}

/* ================================================
   DECISION ENGINE
   ================================================ */
const keywords = {
  text:    ['text', 'message', 'call', 'reply', 'dm', 'chat', 'reach out'],
  go:      ['go out', 'leave', 'outside', 'hangout', 'meet', 'event', 'party', 'plan'],
  study:   ['study', 'work', 'productive', 'focus', 'grind', 'homework', 'revision'],
  rest:    ['rest', 'sleep', 'nap', 'relax', 'chill', 'lazy', 'tired'],
  food:    ['eat', 'food', 'cook', 'order', 'restaurant', 'meal', 'hungry', 'noodle', 'bread', 'rice', 'drink', 'pizza', 'burger', 'coffee', 'tea'],
  buy:     ['buy', 'purchase', 'spend', 'invest', 'shop', 'afford'],
  quit:    ['quit', 'resign', 'stop', 'end', 'give up', 'leave job'],
};

function detectKeyword(question) {
  const q = question.toLowerCase();
  for (const [key, words] of Object.entries(keywords)) {
    if (words.some(w => q.includes(w))) return key;
  }
  return 'general';
}

const responses = {

  /* ---- GENTLE + HELP ---- */
  gentle_help: {
    text: [
      { icon: '💌', text: "Reach out. A message takes seconds, but it might mean the world to them. You've been thinking about it — that's reason enough." },
      { icon: '🌸', text: "Send the message. The fact that you're hesitating means it matters to you. Don't let that feeling go unanswered." },
    ],
    go: [
      { icon: '🌤️', text: "Go. Fresh air and a change of scene can shift your whole mood. You can always come back home — but you can't get this moment back." },
      { icon: '✨', text: "Step outside. Even a short outing can do wonders. Your future self will probably thank you." },
    ],
    study: [
      { icon: '📖', text: "Start with just 20 minutes of studying. Often the hardest part is beginning — and once you start, you'll find your rhythm." },
      { icon: '🌿', text: "A little focused study now means more peace later. You've got this — one small step at a time." },
    ],
    rest: [
      { icon: '🛌', text: "Rest. Your body and mind are asking for it. Taking care of yourself isn't laziness — it's wisdom." },
      { icon: '🌙', text: "Give yourself permission to rest. You can't pour from an empty cup. Recharge and come back stronger." },
    ],
    food: [
      { icon: '🍜', text: "Eat something nourishing. Even a simple meal can help you think more clearly and feel more grounded." },
      { icon: '🥗', text: "Go ahead and eat. Taking care of your body is never the wrong choice." },
    ],
    buy: [
      { icon: '💛', text: "If it's been on your mind for a while and it fits your budget, it might be worth it. Trust your instincts on this one." },
      { icon: '🛍️', text: "Consider what it means to you. If it adds real value to your life, go ahead — just be intentional about it." },
    ],
    quit: [
      { icon: '🌱', text: "If something no longer serves your growth or happiness, it's okay to let it go. Change can be the beginning of something better." },
      { icon: '🕊️', text: "Listen to what your heart has been telling you. Leaving isn't always giving up — sometimes it's choosing yourself." },
    ],
    general: [
      { icon: '✨', text: "Go with the option that feels most aligned with who you want to be. Your intuition knows more than you think." },
      { icon: '🌸', text: "Take a breath. The right choice is usually the one that sits more comfortably in your chest. Trust that feeling." },
      { icon: '💫', text: "You already have a sense of what to do — you just need a little permission. So here it is: go ahead." },
    ],
  },

  /* ---- GENTLE + CANT ---- */
  gentle_cant: {
    text: [
      { icon: '💌', text: "You've been thinking about reaching out for a reason. That reason is enough. Go ahead — gently, kindly." },
      { icon: '🌸', text: "If they've been on your mind, maybe they should know. A simple, honest message never goes wrong." },
    ],
    go: [
      { icon: '🌤️', text: "The fact that you considered going at all is a sign. Give it a try — even a short outing might surprise you." },
      { icon: '🚶', text: "Go. Sometimes we need to just move our body to clear our mind. You'll feel better for it." },
    ],
    study: [
      { icon: '📚', text: "Since you're already thinking about it, try studying first — even just for a bit. Rest will feel more earned and peaceful after." },
      { icon: '☕', text: "Start small. Five minutes. Then decide again. Usually, that's all it takes to get going." },
    ],
    rest: [
      { icon: '🌙', text: "You deserve rest. You don't need to earn it. Close your eyes for a while — the work will still be there." },
      { icon: '🛏️', text: "Rest now, without guilt. A rested mind makes better decisions and does better work." },
    ],
    food: [
      { icon: '🍵', text: "Eat something warm and comforting. You deserve a moment to slow down and nourish yourself." },
      { icon: '🥘', text: "Go ahead and eat. Taking care of your body is always the right call." },
    ],
    buy: [
      { icon: '💛', text: "If you keep coming back to it, that's telling you something. Just make sure it's within your means — then decide with peace." },
      { icon: '🛍️', text: "Sleep on it one more night. If you still want it in the morning, that's your answer." },
    ],
    quit: [
      { icon: '🌱', text: "It's okay to feel uncertain about this. Take your time — but know that choosing yourself is always valid." },
      { icon: '🕊️', text: "If you've been feeling this way for a while, it might be time to trust that feeling. You deserve to feel at peace." },
    ],
    general: [
      { icon: '💫', text: "When in doubt, go with the option that makes your future self proud. That's usually the right one." },
      { icon: '🌿', text: "I can feel you overthinking this. Take a deep breath — the answer is already in you." },
      { icon: '✨', text: "Whatever you choose, do it with full heart. Commitment is more powerful than the 'perfect' decision." },
    ],
  },

  /* ---- BRUTAL + HELP ---- */
  brutal_help: {
    text: [
      { icon: '📱', text: "Just text them. The worst that happens is they don't reply — and you'll survive that. Stop overthinking it." },
      { icon: '🔥', text: "Send the message. You're not asking for a marriage proposal. It's a text. Do it." },
    ],
    go: [
      { icon: '👟', text: "Get up and go. Sitting there wondering about it is more exhausting than just going. Move." },
      { icon: '🔥', text: "Go out. Your couch will still be there when you get back. The moment won't." },
    ],
    study: [
      { icon: '📖', text: "Study. You know you'll feel guilty if you don't. Stop delaying the inevitable and open the book." },
      { icon: '⚡', text: "Pick studying. Rest feels empty when you know you have unfinished work. Get it done first." },
    ],
    rest: [
      { icon: '😴', text: "Rest, but make it intentional. Set a timer, lie down, and actually recover — don't just doom-scroll for an hour." },
      { icon: '🔋', text: "Rest is fine — but only if you actually rest. No guilt, no half-measures. Sleep or work. Pick one." },
    ],
    food: [
      { icon: '🍱', text: "Eat. A hungry brain is a useless brain. Stop overthinking the menu and just pick something." },
      { icon: '⚡', text: "Order or cook — just eat. You're not functioning at full capacity right now and that's why this feels hard." },
    ],
    buy: [
      { icon: '💳', text: "Can you actually afford it without stress? Yes? Buy it. No? Don't. That's the whole decision." },
      { icon: '🔥', text: "Stop romanticizing the purchase. Ask yourself: will I still care about this in 30 days? Answer honestly." },
    ],
    quit: [
      { icon: '🚪', text: "If you're at the point of asking, you already have your answer. What's actually stopping you?" },
      { icon: '⚡', text: "Quitting isn't weakness. Staying in something that drains you for no good reason is. Make the call." },
    ],
    general: [
      { icon: '⚡', text: "Pick one and commit. Indecision is its own choice — and it's usually the worst one." },
      { icon: '🔥', text: "Stop waiting for a sign. You're looking for permission. Here it is: just decide and move." },
      { icon: '🎯', text: "Every second you spend overthinking is a second you're not living. Pick something. Go." },
    ],
  },

  /* ---- BRUTAL + CANT ---- */
  brutal_cant: {
    text: [
      { icon: '📱', text: "Text them. The longer you wait, the more awkward it gets. Rip the bandaid." },
      { icon: '🔥', text: "Just do it. They're not going to know you spent 45 minutes debating whether to say hi." },
    ],
    go: [
      { icon: '👟', text: "Go. You're not going to suddenly feel motivated sitting at home. Movement creates motivation, not the other way around." },
      { icon: '⚡', text: "Get out. You've been indoors too long — that's why everything feels harder than it is." },
    ],
    study: [
      { icon: '📖', text: "Study now. You'll rest much better after — without that thing hanging over your head all day." },
      { icon: '🎯', text: "Productive first, rest second. That's the order that actually works. You know this." },
    ],
    rest: [
      { icon: '😴', text: "Fine, rest — but for real. Not 'rest' where you lie down and stress. Actual recovery. Then get back to it." },
      { icon: '🔋', text: "You're clearly exhausted or you wouldn't be asking this. Rest. No negotiation." },
    ],
    food: [
      { icon: '🍱', text: "Eat. Right now. You can't make good decisions when you're running on empty." },
      { icon: '⚡', text: "Stop waiting until you're starving. Eat something. Anything. Now." },
    ],
    buy: [
      { icon: '💳', text: "Look at your bank account. Look at the price. The answer is right there. Stop romanticizing it." },
      { icon: '🔥', text: "Can you afford the regret either way? Answer that and you have your decision." },
    ],
    quit: [
      { icon: '🚪', text: "You clearly already want to quit. The only reason you're still here is fear. Face it or accept it. Choose." },
      { icon: '⚡', text: "Don't quit impulsively, but don't stay out of habit either. Get clear on your actual reason and act on it." },
    ],
    general: [
      { icon: '🎯', text: "Flip a coin. Not to let chance decide — but to see how you feel when it lands. That feeling IS your answer." },
      { icon: '🔥', text: "You've been going back and forth for too long. Pick something, do it, and adjust as you go. Done." },
      { icon: '⚡', text: "Neither option is catastrophic. So just pick one and stop wasting time." },
    ],
  },
};

const confidenceNotes = {
  gentle: [
    "Based on how you're feeling right now.",
    "Your instincts led me here.",
    "This feels right for where you are.",
    "Calculated with care and compassion.",
    "Sometimes a gentle nudge is all you need.",
  ],
  brutal: [
    "No sugarcoating. This is the move.",
    "Logic and clarity. That's it.",
    "The numbers don't lie. Neither do I.",
    "Decisive. Firm. Final.",
    "Stop second-guessing. This is it.",
  ],
};

/* ================================================
   GENERATE DECISION
   ================================================ */
function generateDecision() {
  const question = localStorage.getItem('decivio_question') || '';
  const type     = localStorage.getItem('decivio_type')     || 'help';
  const mode     = localStorage.getItem('decivio_mode')     || 'gentle';

  const confidence = Math.floor(Math.random() * 51) + 50;
  const notes      = confidenceNotes[mode];
  const note       = notes[Math.floor(Math.random() * notes.length)];

  // Cek dulu apakah ada dua pilihan eksplisit (X or Y)
  const choices = extractChoices(question);
  if (choices) {
    const picked    = Math.random() < 0.5 ? choices.a : choices.b;
    const pickedCap = picked.charAt(0).toUpperCase() + picked.slice(1);

    let icon, text;
    if (mode === 'gentle') {
      icon = '🌸';
      text = `Go with ${picked}. Sometimes the simplest choice is the right one — and your gut already knew it.`;
    } else {
      icon = '🔥';
      text = `${pickedCap}. Done. Stop overthinking it and just go.`;
    }
    return { response: { icon, text }, confidence, note };
  }

  // Fallback ke keyword detection
  const keyword  = detectKeyword(question);
  const poolKey  = `${mode}_${type}`;
  const pool     = responses[poolKey] || responses['gentle_help'];
  const category = pool[keyword] || pool['general'];
  const response = category[Math.floor(Math.random() * category.length)];

  return { response, confidence, note };
}

/* ================================================
   RESULT PAGE
   ================================================ */
function loadResult() {
  const question = localStorage.getItem('decivio_question');

  // Guard: kalau ga ada data, balik ke index
  if (!question) {
    window.location.href = 'index.html';
    return;
  }

  const qDisplay = document.getElementById('questionDisplay');
  if (qDisplay) qDisplay.textContent = `"${question}"`;

  const { response, confidence, note } = generateDecision();

  const resultIcon = document.getElementById('resultIcon');
  const resultText = document.getElementById('resultText');
  if (resultIcon) resultIcon.textContent = response.icon;
  if (resultText) resultText.textContent = response.text;

  setTimeout(() => {
    const bar    = document.getElementById('confidenceBar');
    const value  = document.getElementById('confidenceValue');
    const noteEl = document.getElementById('confidenceNote');

    if (bar)    bar.style.width = `${confidence}%`;
    if (value)  animateCount(value, 0, confidence, 900);
    if (noteEl) noteEl.textContent = note;
  }, 400);
}

function animateCount(el, from, to, duration) {
  const start = performance.now();
  function update(time) {
    const elapsed  = time - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(from + (to - from) * eased) + '%';
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

/* ================================================
   RESULT ACTIONS
   ================================================ */
function tryAgain() {
  const resultBox = document.getElementById('resultBox');
  if (resultBox) {
    resultBox.classList.remove('result-animate');
    void resultBox.offsetWidth;
    resultBox.classList.add('result-animate');
  }

  const bar   = document.getElementById('confidenceBar');
  const value = document.getElementById('confidenceValue');
  if (bar)   bar.style.width = '0%';
  if (value) value.textContent = '0%';

  setTimeout(() => loadResult(), 100);
}

function acceptResult() {
  localStorage.removeItem('decivio_question');
  localStorage.removeItem('decivio_type');

  const card = document.querySelector('.card');
  if (card) {
    card.classList.add('fade-out');
    setTimeout(() => { window.location.href = 'index.html'; }, 280);
  } else {
    window.location.href = 'index.html';
  }
}