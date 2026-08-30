document.addEventListener("DOMContentLoaded", () => {
  const startButton = document.querySelector(".primary-btn");
  const trainingSection = document.getElementById("training");
  const moduleCards = Array.from(document.querySelectorAll(".module-card"));
  const progressValue = document.querySelector(".panel-card strong");
  const progressText = document.querySelector(".panel-card small");

  const modules = [
    {
      title: "What is Phishing?",
      short: "Understand the definition, goals, and impact of phishing attacks.",
      content:
        "Phishing is a cyber attack where criminals impersonate trusted people or organizations to steal sensitive information. Common methods include fake emails, malicious links, and urgent requests for action.",
      tips: [
        "Look for urgency and pressure tactics.",
        "Verify the sender before opening any links.",
        "Never share passwords or personal details by request."
      ]
    },
    {
      title: "Spot Phishing Emails",
      short: "Learn how to recognize suspicious email patterns and red flags.",
      content:
        "Phishing emails often create fear, urgency, or curiosity. They may use unusual formatting, misspellings, odd links, or requests for immediate action.",
      tips: [
        "Check the sender address carefully.",
        "Hover over links before clicking.",
        "Be cautious with attachments from unknown sources."
      ]
    },
    {
      title: "Detect Fake Websites",
      short: "Identify fraudulent websites designed to imitate trusted brands.",
      content:
        "Fake websites often copy legitimate pages to steal login credentials or payment details. Always inspect the URL, padlock, and page design before entering information.",
      tips: [
        "Check whether the domain name matches the official website.",
        "Look for HTTPS and a valid certificate.",
        "Search independently instead of trusting a link."
      ]
    },
    {
      title: "Social Engineering",
      short: "Recognize manipulation tactics used to exploit trust and emotion.",
      content:
        "Social engineering tricks people into revealing information or taking risky actions. Attackers often rely on trust, fear, authority, or curiosity to manipulate behavior.",
      tips: [
        "Stop and think before responding to unusual requests.",
        "Verify the identity of anyone asking for sensitive information.",
        "Use your organization’s reporting process when suspicious."
      ]
    },
    {
      title: "Safety Best Practices",
      short: "Build strong habits to reduce risk and improve digital awareness.",
      content:
        "Strong cybersecurity habits include using strong passwords, updating software, verifying requests, and reporting suspicious messages quickly.",
      tips: [
        "Use unique, strong passwords for each account.",
        "Keep devices and apps updated.",
        "Report suspicious activity instead of ignoring it."
      ]
    },
    {
      title: "Interactive Quiz",
      short: "Test your knowledge with a quick phishing awareness challenge.",
      content:
        "Challenge yourself with a short quiz to check whether you can spot phishing attempts, suspicious links, and unsafe habits in realistic scenarios.",
      tips: [
        "Pause before clicking links or downloading files.",
        "Trust your instincts when a message feels urgent or strange.",
        "Look for clues before acting on a request."
      ]
    }
  ];

  const STORAGE_KEYS = {
    completed: "phishshield_completed_modules",
    quizScore: "phishshield_latest_quiz_score",
    badges: "phishshield_badges"
  };

  const BADGES = [
    {
      id: "email-detective",
      name: "Email Detective",
      targetModules: [1]
    },
    {
      id: "url-guardian",
      name: "URL Guardian",
      targetModules: [2]
    },
    {
      id: "social-engineering-expert",
      name: "Social Engineering Expert",
      targetModules: [3]
    },
    {
      id: "phishing-defender",
      name: "Phishing Defender",
      targetModules: []
    }
  ];

  const state = {
    completed: new Set(getStoredCompletedModules()),
    activeIndex: null,
    badges: getStoredBadges()
  };

  function getStoredCompletedModules() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.completed) || "[]");
      return Array.isArray(saved) ? saved.map(Number).filter((value) => Number.isInteger(value)) : [];
    } catch (error) {
      return [];
    }
  }

  function getStoredBadges() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.badges) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch (error) {
      return [];
    }
  }

  function saveCompletedModules() {
    localStorage.setItem(STORAGE_KEYS.completed, JSON.stringify([...state.completed].sort((a, b) => a - b)));
  }

  function saveBadges() {
    localStorage.setItem(STORAGE_KEYS.badges, JSON.stringify(state.badges));
  }

  function computeUnlockedBadges() {
    const badges = new Set(state.badges);

    BADGES.forEach((badge) => {
      if (badge.targetModules.length) {
        const unlocked = badge.targetModules.some((moduleIndex) => state.completed.has(moduleIndex));
        if (unlocked) {
          badges.add(badge.id);
        } else {
          badges.delete(badge.id);
        }
      }
    });

    const latestQuizScore = Number(JSON.parse(localStorage.getItem(STORAGE_KEYS.quizScore) || "0"));
    if (latestQuizScore >= 90) {
      badges.add("phishing-defender");
    } else {
      badges.delete("phishing-defender");
    }

    state.badges = [...badges];
    saveBadges();
    return state.badges;
  }

  function renderBadges() {
    const panel = document.querySelector(".panel-card");
    if (!panel) return;

    let badgeList = panel.querySelector(".badge-list");
    if (!badgeList) {
      badgeList = document.createElement("div");
      badgeList.className = "badge-list";
      badgeList.style.marginTop = "18px";
      badgeList.style.display = "grid";
      badgeList.style.gap = "8px";
      panel.appendChild(badgeList);
    }

    const resetButton = panel.querySelector(".reset-progress-btn");
    if (!resetButton) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "reset-progress-btn";
      button.textContent = "Reset Progress";
      button.style.marginTop = "16px";
      button.style.width = "100%";
      button.style.padding = "12px 14px";
      button.style.border = "1px solid rgba(148, 163, 184, 0.2)";
      button.style.borderRadius = "999px";
      button.style.background = "rgba(239, 68, 68, 0.08)";
      button.style.color = "#ffd7d7";
      button.style.fontWeight = "700";
      button.style.cursor = "pointer";
      button.addEventListener("click", resetProgress);
      panel.appendChild(button);
    }

    const latestQuiz = Number(JSON.parse(localStorage.getItem(STORAGE_KEYS.quizScore) || "0"));
    const quizResultText = document.createElement("div");
    quizResultText.style.marginTop = "8px";
    quizResultText.style.fontSize = "0.75rem";
    quizResultText.style.color = "#dfe8ff";
    quizResultText.style.lineHeight = "1.5";
    quizResultText.textContent = latestQuiz ? `Latest quiz score: ${latestQuiz}%` : "Latest quiz score: not attempted yet";

    const existingQuizText = panel.querySelector(".latest-quiz-result");
    if (existingQuizText) {
      existingQuizText.remove();
    }
    quizResultText.className = "latest-quiz-result";
    panel.appendChild(quizResultText);

    const unlockedSet = new Set(computeUnlockedBadges());
    badgeList.innerHTML = "";

    BADGES.forEach((badge) => {
      const badgeRow = document.createElement("div");
      const earned = unlockedSet.has(badge.id);
      badgeRow.style.display = "flex";
      badgeRow.style.alignItems = "center";
      badgeRow.style.justifyContent = "space-between";
      badgeRow.style.gap = "12px";
      badgeRow.style.padding = "9px 10px";
      badgeRow.style.borderRadius = "12px";
      badgeRow.style.background = earned ? "rgba(34, 197, 94, 0.1)" : "rgba(148, 163, 184, 0.08)";
      badgeRow.style.border = earned ? "1px solid rgba(34, 197, 94, 0.28)" : "1px solid rgba(148, 163, 184, 0.18)";
      badgeRow.style.color = earned ? "#dbfff0" : "#a7b7d6";
      badgeRow.innerHTML = `
        <span>${badge.name}</span>
        <span>${earned ? "Unlocked" : "Locked"}</span>
      `;
      badgeList.appendChild(badgeRow);
    });
  }

  function resetProgress() {
    state.completed.clear();
    state.badges = [];
    localStorage.removeItem(STORAGE_KEYS.completed);
    localStorage.removeItem(STORAGE_KEYS.badges);
    localStorage.removeItem(STORAGE_KEYS.quizScore);

    moduleCards.forEach((card) => {
      card.style.borderColor = "rgba(148, 163, 184, 0.2)";
      card.style.transform = "translateY(0)";
      card.style.boxShadow = "0 8px 18px rgba(20, 33, 61, 0.04)";
    });

    const detailPanel = document.getElementById("module-detail");
    if (detailPanel) {
      detailPanel.style.display = "none";
    }

    updateProgress();
    renderBadges();
  }

  function updateProgress() {
    const total = modules.length;
    const percentage = Math.round((state.completed.size / total) * 100);

    if (progressValue) {
      progressValue.textContent = `${percentage}%`;
    }

    if (progressText) {
      progressText.textContent = `${state.completed.size} of ${total} modules completed`;
    }

    saveCompletedModules();
    computeUnlockedBadges();
    renderBadges();
  }

  function createDetailPanel() {
    let detailPanel = document.getElementById("module-detail");

    if (!detailPanel) {
      detailPanel = document.createElement("section");
      detailPanel.id = "module-detail";
      detailPanel.style.display = "none";
      detailPanel.style.marginTop = "24px";
      detailPanel.style.padding = "28px";
      detailPanel.style.borderRadius = "22px";
      detailPanel.style.background = "rgba(17, 24, 39, 0.75)";
      detailPanel.style.border = "1px solid rgba(148, 163, 184, 0.2)";
      detailPanel.style.boxShadow = "0 20px 45px rgba(15, 23, 42, 0.52)";
      detailPanel.style.backdropFilter = "blur(14px)";

      detailPanel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; margin-bottom:20px;">
          <h3 class="module-detail-title" style="margin:0; font-size:1.8rem; color:#fff;">Module</h3>
          <button type="button" class="module-back-btn" style="padding:10px 18px; border:none; border-radius:999px; background:linear-gradient(135deg, #5b8cff, #8b5cf6); color:#fff; font-weight:700; cursor:pointer;">Back to Dashboard</button>
        </div>
        <p class="module-detail-content" style="margin:0 0 18px; color:#a7b7d6; line-height:1.7;"></p>
        <ul class="module-detail-tips" style="margin:0 0 22px; padding-left:18px; color:#dfe8ff; line-height:1.8;"></ul>
        <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;">
          <div style="flex:1; min-width:180px; height:12px; background:rgba(255,255,255,0.08); border-radius:999px; overflow:hidden;">
            <div class="module-progress-bar" style="height:100%; width:0; background:linear-gradient(90deg, #5b8cff, #4fd1c5); border-radius:999px; transition:width 0.3s ease;"></div>
          </div>
          <button type="button" class="module-complete-btn" style="padding:12px 18px; border:1px solid rgba(91,140,255,0.35); border-radius:999px; background:rgba(91,140,255,0.12); color:#e5edff; font-weight:700; cursor:pointer;">Mark as Complete</button>
        </div>
      `;

      const trainingContainer = trainingSection.querySelector(".container");
      trainingContainer.appendChild(detailPanel);

      detailPanel.querySelector(".module-back-btn").addEventListener("click", () => {
        detailPanel.style.display = "none";
        const overviewSection = document.getElementById("overview");
        if (overviewSection) {
          overviewSection.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });

      detailPanel.querySelector(".module-complete-btn").addEventListener("click", () => {
        if (state.activeIndex !== null) {
          state.completed.add(state.activeIndex);
          updateProgress();
          detailPanel.querySelector(".module-complete-btn").textContent = "Completed";
          detailPanel.querySelector(".module-complete-btn").disabled = true;
          detailPanel.querySelector(".module-complete-btn").style.opacity = "0.7";
          detailPanel.querySelector(".module-complete-btn").style.cursor = "default";
        }
      });
    }

    return detailPanel;
  }

  function openModule(index) {
    const detailPanel = createDetailPanel();
    const module = modules[index];
    state.activeIndex = index;

    const title = detailPanel.querySelector(".module-detail-title");
    const content = detailPanel.querySelector(".module-detail-content");
    const tipsList = detailPanel.querySelector(".module-detail-tips");
    const completeButton = detailPanel.querySelector(".module-complete-btn");
    const progressBar = detailPanel.querySelector(".module-progress-bar");

    title.textContent = module.title;
    content.textContent = module.content;
    tipsList.innerHTML = module.tips.map((tip) => `<li>${tip}</li>`).join("");

    const percentage = Math.round((state.completed.size / modules.length) * 100);
    progressBar.style.width = `${percentage}%`;

    if (state.completed.has(index)) {
      completeButton.textContent = "Completed";
      completeButton.disabled = true;
      completeButton.style.opacity = "0.7";
      completeButton.style.cursor = "default";
    } else {
      completeButton.textContent = "Mark as Complete";
      completeButton.disabled = false;
      completeButton.style.opacity = "1";
      completeButton.style.cursor = "pointer";
    }

    detailPanel.style.display = "block";
    detailPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });

    moduleCards.forEach((card, cardIndex) => {
      const isActive = cardIndex === index;
      card.style.borderColor = isActive ? "rgba(91, 140, 255, 0.7)" : "rgba(148, 163, 184, 0.2)";
      card.style.transform = isActive ? "translateY(-4px)" : "translateY(0)";
      card.style.boxShadow = isActive
        ? "0 18px 38px rgba(91, 140, 255, 0.2)"
        : "0 8px 18px rgba(20, 33, 61, 0.04)";
    });
  }

  const simulationState = {
    emailScore: 0,
    websiteScore: 0
  };

  function addSimulationSection() {
    const main = document.querySelector("main");
    if (!main) return;

    const section = document.createElement("section");
    section.className = "simulations";
    section.innerHTML = `
      <style>
        .simulation-section {
          padding: 10px 0 80px;
        }

        .simulation-wrap {
          max-width: 1120px;
          margin: 0 auto;
          width: min(1120px, calc(100% - 32px));
        }

        .simulation-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 24px;
          margin-top: 24px;
        }

        .sim-card {
          background: rgba(15, 23, 42, 0.75);
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 22px;
          padding: 22px;
          box-shadow: 0 18px 40px rgba(15, 23, 42, 0.45);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        .sim-card h3 {
          margin: 0 0 18px;
          font-size: 1.6rem;
          color: #fff;
        }

        .score-box {
          display: inline-block;
          margin-left: 10px;
          background: rgba(91, 140, 255, 0.12);
          color: #dfe8ff;
          border: 1px solid rgba(91, 140, 255, 0.25);
          border-radius: 999px;
          padding: 6px 12px;
          font-size: 0.8rem;
          font-weight: 700;
        }

        .email-example {
          margin-bottom: 18px;
          padding: 18px;
          border-radius: 16px;
          background: rgba(17, 24, 39, 0.8);
          border: 1px solid rgba(148, 163, 184, 0.18);
        }

        .email-example h4 {
          margin: 0 0 12px;
          color: #dfe8ff;
          font-size: 1.1rem;
        }

        .email-meta {
          margin: 0 0 10px;
          color: var(--muted, #a7b7d6);
        }

        .flag-item {
          display: inline-block;
          margin: 2px 4px;
          padding: 3px 8px;
          border-radius: 8px;
          border: 1px dashed rgba(255, 130, 130, 0.7);
          background: rgba(255, 130, 130, 0.08);
          color: #ffd7d7;
          cursor: pointer;
          transition: all 0.2s ease;
          font: inherit;
        }

        .flag-item:hover {
          background: rgba(255, 130, 130, 0.18);
          transform: translateY(-1px);
        }

        .flag-result {
          margin-top: 10px;
          padding: 10px 12px;
          border-radius: 10px;
          background: rgba(79, 209, 197, 0.08);
          border: 1px solid rgba(79, 209, 197, 0.2);
          color: #d9fff9;
          line-height: 1.5;
          display: none;
        }

        .site-card {
          margin-bottom: 18px;
          padding: 18px;
          border-radius: 16px;
          background: rgba(17, 24, 39, 0.8);
          border: 1px solid rgba(148, 163, 184, 0.18);
        }

        .site-card h4 {
          margin: 0 0 8px;
          font-size: 1.1rem;
          color: #fff;
        }

        .site-url {
          margin: 0 0 16px;
          color: #a7b7d6;
          word-break: break-all;
        }

        .site-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .site-btn {
          padding: 10px 16px;
          border-radius: 999px;
          border: 1px solid rgba(148, 163, 184, 0.25);
          background: rgba(91, 140, 255, 0.1);
          color: #e5edff;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .site-btn:hover {
          transform: translateY(-1px);
          border-color: rgba(91, 140, 255, 0.4);
        }

        .site-result {
          margin-top: 12px;
          border-radius: 10px;
          padding: 12px;
          background: rgba(91, 140, 255, 0.08);
          border: 1px solid rgba(91, 140, 255, 0.22);
          color: #dfe8ff;
          line-height: 1.6;
          display: none;
        }

        @media (max-width: 820px) {
          .simulation-grid {
            grid-template-columns: 1fr;
          }
        }
      </style>

      <div class="simulation-section">
        <div class="simulation-wrap">
          <div class="section-heading">
            <p class="eyebrow">Interactive Simulations</p>
            <h2>Practice spotting scams safely</h2>
          </div>

          <div class="simulation-grid">
            <div class="sim-card">
              <h3>Phishing Email Simulator <span class="score-box" id="email-score">0 pts</span></h3>
              <div id="email-simulator"></div>
            </div>

            <div class="sim-card">
              <h3>Fake Website Simulator <span class="score-box" id="website-score">0 pts</span></h3>
              <div id="website-simulator"></div>
            </div>
          </div>
        </div>
      </div>
    `;

    main.appendChild(section);

    const emailSimulator = document.getElementById("email-simulator");
    const websiteSimulator = document.getElementById("website-simulator");

    const emailExamples = [
      {
        title: "Fake bank alert",
        sender: "alerts@secure-bank-update.net",
        subject: "Urgent: Verify your account before 6:00 PM",
        message: "Dear customer, your account access has been temporarily restricted. Please confirm your details immediately using the secure portal to avoid service interruption.",
        suspiciousItems: [
          {
            label: "alerts@secure-bank-update.net",
            reason: "The sender address is not from the official bank domain and uses a lookalike address."
          },
          {
            label: "Verify your account before 6:00 PM",
            reason: "The subject creates urgency to push a quick action without verification."
          },
          {
            label: "secure portal",
            reason: "The wording suggests a fake link or login form designed to steal credentials."
          }
        ]
      },
      {
        title: "Fake parcel delivery",
        sender: "support@trackdeliveries-now.com",
        subject: "Your parcel is waiting for delivery confirmation",
        message: "We could not complete delivery because the address could not be verified. Please review the updated delivery instructions and confirm the address before 11:59 PM.",
        suspiciousItems: [
          {
            label: "support@trackdeliveries-now.com",
            reason: "The sender address is not tied to a verified shipping company and uses a suspicious domain."
          },
          {
            label: "confirm the address before 11:59 PM",
            reason: "The message uses urgency and pressure to make you act before checking the source."
          },
          {
            label: "review the updated delivery instructions",
            reason: "It tries to direct you to a fake page under the guise of a parcel update."
          }
        ]
      },
      {
        title: "Fake college account warning",
        sender: "student-help@campusnetwork-update.org",
        subject: "Action required: Campus account access suspended",
        message: "Your campus account is scheduled for suspension unless you verify your login details today. Please use the account recovery link to keep access active.",
        suspiciousItems: [
          {
            label: "student-help@campusnetwork-update.org",
            reason: "The sender is a generic, unfamiliar account and does not match the official college service."
          },
          {
            label: "scheduled for suspension unless you verify your login details today",
            reason: "The email uses fear and urgency to pressure the recipient into revealing login information."
          },
          {
            label: "account recovery link",
            reason: "A recovery link is a common method for phishing pages that steal credentials."
          }
        ]
      }
    ];

    const websiteExamples = [
      {
        name: "Northview Learning Portal",
        url: "https://student.northviewcollege.edu",
        isSafe: true,
        explanation: "This is a fictional but legitimate-looking official portal with a consistent university domain and standard login pattern. There are no unusual redirects or misspellings."
      },
      {
        name: "MetroSecure Access",
        url: "https://secure-metrobank-help-login.xyz",
        isSafe: false,
        explanation: "The domain uses an unusual extension and a misleading brand name. It is designed to imitate a trusted service and may lead to a fake login page."
      },
      {
        name: "CampusCare Renewal",
        url: "https://campuscare-student-services.co",
        isSafe: false,
        explanation: "The domain looks suspicious because it is not the official college domain and uses a generic service name. Fake pages often use this pattern to deceive users."
      }
    ];

    emailExamples.forEach((example) => {
      const card = document.createElement("div");
      card.className = "email-example";
      card.innerHTML = `
        <h4>${example.title}</h4>
        <p class="email-meta"><strong>From:</strong> <button type="button" class="flag-item" data-reason="${example.suspiciousItems[0].reason}">${example.sender}</button></p>
        <p class="email-meta"><strong>Subject:</strong> <button type="button" class="flag-item" data-reason="${example.suspiciousItems[1].reason}">${example.subject}</button></p>
        <p class="email-meta"><strong>Message:</strong> ${example.message.replace(example.suspiciousItems[2].label, `<button type="button" class="flag-item" data-reason="${example.suspiciousItems[2].reason}">${example.suspiciousItems[2].label}</button>`)}</p>
        <div class="flag-result"></div>
      `;

      const flags = card.querySelectorAll(".flag-item");
      flags.forEach((flag) => {
        flag.addEventListener("click", () => {
          const result = card.querySelector(".flag-result");
          if (result.style.display === "block") {
            return;
          }

          result.textContent = `Warning sign: ${flag.dataset.reason}`;
          result.style.display = "block";
          simulationState.emailScore += 1;
          document.getElementById("email-score").textContent = `${simulationState.emailScore} pts`;
          flag.disabled = true;
          flag.style.opacity = "0.7";
          flag.style.cursor = "default";
        });
      });

      emailSimulator.appendChild(card);
    });

    websiteExamples.forEach((site) => {
      const card = document.createElement("div");
      card.className = "site-card";
      card.innerHTML = `
        <h4>${site.name}</h4>
        <p class="site-url">${site.url}</p>
        <p>Is this website Safe or Suspicious?</p>
        <div class="site-actions">
          <button type="button" class="site-btn" data-choice="safe">Safe</button>
          <button type="button" class="site-btn" data-choice="suspicious">Suspicious</button>
        </div>
        <div class="site-result"></div>
      `;

      const buttons = card.querySelectorAll(".site-btn");
      const resultBox = card.querySelector(".site-result");

      buttons.forEach((button) => {
        button.addEventListener("click", () => {
          const selectedChoice = button.dataset.choice;
          const correctChoice = site.isSafe ? "safe" : "suspicious";
          const isCorrect = selectedChoice === correctChoice;

          if (isCorrect) {
            simulationState.websiteScore += 1;
            document.getElementById("website-score").textContent = `${simulationState.websiteScore} pts`;
          }

          resultBox.innerHTML = `
            <strong>${site.isSafe ? "Correct: Safe" : "Correct: Suspicious"}</strong><br>
            ${site.explanation}
          `;
          resultBox.style.display = "block";

          buttons.forEach((btn) => {
            btn.disabled = true;
            btn.style.opacity = "0.7";
            btn.style.cursor = "default";
          });
        });
      });

      websiteSimulator.appendChild(card);
    });
  }

  const quizQuestions = [
    {
      question: "Which sign is the strongest warning that an email may be phishing?",
      options: [
        "It arrives during normal business hours",
        "It creates urgency and asks for immediate action",
        "It includes a company logo",
        "It is sent to a group email list"
      ],
      correct: 1,
      explanation: "Urgency and pressure are common phishing tactics used to make people act before thinking."
    },
    {
      question: "What should you do before clicking a link in an unexpected email?",
      options: [
        "Click it immediately to check if it works",
        "Open it in a new browser tab without checking",
        "Hover over the link and verify the destination",
        "Share your password first to confirm access"
      ],
      correct: 2,
      explanation: "Checking where a link leads helps you spot fake websites and impersonation attempts."
    },
    {
      question: "Which website is most likely suspicious?",
      options: [
        "https://student.college.edu/login",
        "https://college-help-login.xyz",
        "https://college.edu/students",
        "https://portal.college.edu/security"
      ],
      correct: 1,
      explanation: "A suspicious domain with unusual characters or an unexpected extension is often a sign of a fake site."
    },
    {
      question: "A message says your account will be deleted unless you act today. What is the best response?",
      options: [
        "Click the link immediately",
        "Ignore it because all urgent messages are fake",
        "Open the official website directly and verify the request",
        "Reply with your login details to confirm identity"
      ],
      correct: 2,
      explanation: "Always verify the claim through the official website or official support channel instead of acting from the message itself."
    },
    {
      question: "Which behavior is a common social engineering tactic?",
      options: [
        "Using a strong password",
        "Asking for help with a trusted-looking urgent request",
        "Updating software regularly",
        "Running antivirus scans"
      ],
      correct: 1,
      explanation: "Social engineering often uses trust, urgency, or authority to manipulate someone into revealing information or taking risky action."
    },
    {
      question: "What is the safest way to handle an unexpected attachment?",
      options: [
        "Download it to review it quickly",
        "Open it if the sender name looks familiar",
        "Verify the sender and scan it only if it is expected",
        "Forward it to all coworkers"
      ],
      correct: 2,
      explanation: "Unexpected attachments are a common delivery method for malware or phishing scams. Verify before interacting with them."
    },
    {
      question: "Which of the following is a valid phishing warning sign?",
      options: [
        "A message uses your exact name correctly",
        "The sender domain matches the official organization",
        "The message asks for OTP, password, or payment details unexpectedly",
        "The email contains a normal greeting"
      ],
      correct: 2,
      explanation: "Requests for passwords, OTPs, or payment details are a major red flag, especially when unexpected."
    },
    {
      question: "What is the best practice when you receive a suspicious text or call?",
      options: [
        "Share confirmation details to prove you are not a victim",
        "Do not provide information and verify through official contact methods",
        "Call the number in the message immediately",
        "Click the link they provide to confirm it is safe"
      ],
      correct: 1,
      explanation: "The safest approach is to stop, verify independently, and avoid interacting with the suspicious contact channel."
    },
    {
      question: "Why is a fake login page dangerous?",
      options: [
        "It looks the same as the real page and can steal credentials",
        "It automatically updates your browser",
        "It only collects harmless analytics",
        "It is always blocked by security systems"
      ],
      correct: 0,
      explanation: "Fake login pages are designed to capture usernames and passwords or other sensitive information."
    },
    {
      question: "If you identify a phishing attempt, what should you do next?",
      options: [
        "Reply to the sender and ask questions",
        "Delete it and report it using the proper security process",
        "Click the attachment to confirm it is harmless",
        "Forward it to friends to warn them"
      ],
      correct: 1,
      explanation: "Reporting suspicious messages helps prevent others from becoming victims and supports a safer environment."
    }
  ];

  const quizState = {
    currentIndex: 0,
    score: 0,
    answered: false
  };

  function getResultLabel(percentage) {
    if (percentage >= 90) return "Phishing Defender";
    if (percentage >= 70) return "Good – Keep Practicing";
    if (percentage >= 50) return "Needs Improvement";
    return "High Risk – Complete Training Again";
  }

  function createQuizSection() {
    const main = document.querySelector("main");
    if (!main) return;

    if (document.getElementById("quiz-section")) {
      return;
    }

    const section = document.createElement("section");
    section.id = "quiz-section";
    section.className = "quiz-section";
    section.innerHTML = `
      <style>
        .quiz-section {
          padding: 10px 0 80px;
        }

        .quiz-wrap {
          max-width: 1120px;
          margin: 0 auto;
          width: min(1120px, calc(100% - 32px));
        }

        .quiz-card {
          background: rgba(15, 23, 42, 0.76);
          border: 1px solid rgba(148, 163, 184, 0.2);
          border-radius: 22px;
          padding: 28px;
          box-shadow: 0 18px 40px rgba(15, 23, 42, 0.44);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }

        .quiz-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .quiz-top h3 {
          margin: 0;
          font-size: 1.8rem;
          color: #fff;
        }

        .quiz-progress {
          color: #b9d0ff;
          font-weight: 700;
        }

        .quiz-question {
          margin: 18px 0;
          font-size: 1.2rem;
          line-height: 1.6;
          color: #edf3ff;
        }

        .quiz-options {
          display: grid;
          gap: 12px;
          margin-bottom: 18px;
        }

        .quiz-option {
          width: 100%;
          padding: 14px 16px;
          border-radius: 14px;
          text-align: left;
          background: rgba(17, 24, 39, 0.8);
          border: 1px solid rgba(148, 163, 184, 0.18);
          color: #e5edff;
          cursor: pointer;
          transition: all 0.2s ease;
          font: inherit;
        }

        .quiz-option:hover:not(:disabled) {
          border-color: rgba(91, 140, 255, 0.45);
          transform: translateY(-1px);
        }

        .quiz-option.correct {
          background: rgba(34, 197, 94, 0.12);
          border-color: rgba(34, 197, 94, 0.35);
        }

        .quiz-option.incorrect {
          background: rgba(239, 68, 68, 0.1);
          border-color: rgba(239, 68, 68, 0.35);
        }

        .quiz-option:disabled {
          cursor: default;
          opacity: 0.95;
        }

        .quiz-feedback {
          display: none;
          margin: 10px 0 20px;
          padding: 12px 14px;
          border-radius: 12px;
          background: rgba(91, 140, 255, 0.08);
          border: 1px solid rgba(91, 140, 255, 0.2);
          color: #dfe8ff;
          line-height: 1.6;
        }

        .quiz-feedback.show {
          display: block;
        }

        .quiz-feedback.correct {
          background: rgba(34, 197, 94, 0.08);
          border-color: rgba(34, 197, 94, 0.25);
          color: #dbfff0;
        }

        .quiz-feedback.incorrect {
          background: rgba(239, 68, 68, 0.08);
          border-color: rgba(239, 68, 68, 0.25);
          color: #ffd8d8;
        }

        .quiz-actions {
          display: flex;
          justify-content: flex-end;
        }

        .quiz-next-btn,
        .quiz-restart-btn {
          border: none;
          border-radius: 999px;
          padding: 12px 20px;
          background: linear-gradient(135deg, #5b8cff, #8b5cf6);
          color: #fff;
          font-weight: 700;
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .quiz-next-btn:hover:not(:disabled),
        .quiz-restart-btn:hover {
          transform: translateY(-1px);
          box-shadow: 0 16px 30px rgba(91, 140, 255, 0.28);
        }

        .quiz-next-btn:disabled {
          opacity: 0.55;
          cursor: default;
        }

        .quiz-results {
          display: none;
        }

        .quiz-results.show {
          display: block;
        }

        .quiz-results h3 {
          margin: 0 0 16px;
          color: #fff;
          font-size: 1.8rem;
        }

        .result-summary {
          display: grid;
          gap: 10px;
          margin-bottom: 18px;
          color: #e5edff;
        }

        .result-summary strong {
          color: #fff;
        }

        @media (max-width: 820px) {
          .quiz-top {
            flex-direction: column;
            align-items: flex-start;
          }
        }
      </style>

      <div class="quiz-wrap">
        <div class="quiz-card">
          <div class="quiz-question-panel">
            <div class="quiz-top">
              <p class="eyebrow">Phishing Quiz</p>
              <div class="quiz-progress">1/10</div>
            </div>
            <h3>Knowledge Check</h3>
            <div class="quiz-question"></div>
            <div class="quiz-options"></div>
            <div class="quiz-feedback"></div>
            <div class="quiz-actions">
              <button type="button" class="quiz-next-btn" disabled>Next</button>
            </div>
          </div>

          <div class="quiz-results">
            <h3 id="quiz-result-title">Result</h3>
            <div class="result-summary">
              <div><strong>Correct answers:</strong> <span id="quiz-correct">0</span></div>
              <div><strong>Incorrect answers:</strong> <span id="quiz-incorrect">0</span></div>
              <div><strong>Final percentage:</strong> <span id="quiz-percentage">0%</span></div>
            </div>
            <div class="quiz-actions">
              <button type="button" class="quiz-restart-btn">Restart Quiz</button>
            </div>
          </div>
        </div>
      </div>
    `;

    main.appendChild(section);

    const questionPanel = section.querySelector(".quiz-question-panel");
    const resultsPanel = section.querySelector(".quiz-results");
    const progressEl = section.querySelector(".quiz-progress");
    const questionEl = section.querySelector(".quiz-question");
    const optionsEl = section.querySelector(".quiz-options");
    const feedbackEl = section.querySelector(".quiz-feedback");
    const nextButton = section.querySelector(".quiz-next-btn");
    const restartButton = section.querySelector(".quiz-restart-btn");

    function renderQuestion() {
      const question = quizQuestions[quizState.currentIndex];
      const currentNumber = quizState.currentIndex + 1;

      progressEl.textContent = `${currentNumber}/${quizQuestions.length}`;
      questionEl.textContent = question.question;
      optionsEl.innerHTML = "";
      feedbackEl.className = "quiz-feedback";
      feedbackEl.textContent = "";
      nextButton.disabled = true;
      quizState.answered = false;

      question.options.forEach((option, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "quiz-option";
        button.textContent = option;
        button.addEventListener("click", () => {
          if (quizState.answered) return;

          const isCorrect = index === question.correct;
          quizState.answered = true;

          Array.from(optionsEl.children).forEach((optionButton) => {
            optionButton.disabled = true;
            if (Number(optionButton.dataset.index) === question.correct) {
              optionButton.classList.add("correct");
            }
            if (Number(optionButton.dataset.index) === index && !isCorrect) {
              optionButton.classList.add("incorrect");
            }
          });

          if (isCorrect) {
            quizState.score += 1;
            feedbackEl.className = "quiz-feedback show correct";
            feedbackEl.textContent = `Correct! ${question.explanation}`;
          } else {
            feedbackEl.className = "quiz-feedback show incorrect";
            feedbackEl.textContent = `Incorrect. ${question.explanation}`;
          }

          nextButton.disabled = false;
        });
        button.dataset.index = String(index);
        optionsEl.appendChild(button);
      });
    }

    function showResults() {
      const percentage = Math.round((quizState.score / quizQuestions.length) * 100);
      const correct = quizState.score;
      const incorrect = quizQuestions.length - quizState.score;
        const resultTitle = document.getElementById("quiz-result-title");
      const correctEl = document.getElementById("quiz-correct");
      const incorrectEl = document.getElementById("quiz-incorrect");
      const percentageEl = document.getElementById("quiz-percentage");

      localStorage.setItem(STORAGE_KEYS.quizScore, JSON.stringify(percentage));
      if (percentage >= 90) {
        state.badges = Array.from(new Set([...state.badges, "phishing-defender"]));
        saveBadges();
      }
      renderBadges();

      questionPanel.style.display = "none";
      resultsPanel.classList.add("show");
      resultTitle.textContent = getResultLabel(percentage);
      correctEl.textContent = String(correct);
      incorrectEl.textContent = String(incorrect);
      percentageEl.textContent = `${percentage}%`;
    }

    nextButton.addEventListener("click", () => {
      if (!quizState.answered) return;

      if (quizState.currentIndex < quizQuestions.length - 1) {
        quizState.currentIndex += 1;
        renderQuestion();
        return;
      }

      showResults();
    });

    restartButton.addEventListener("click", () => {
      quizState.currentIndex = 0;
      quizState.score = 0;
      quizState.answered = false;
      questionPanel.style.display = "block";
      resultsPanel.classList.remove("show");
      renderQuestion();
    });

    renderQuestion();
  }

  startButton.addEventListener("click", () => {
    if (trainingSection) {
      trainingSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  });

  moduleCards.forEach((card, index) => {
    const title = card.querySelector("h3");
    const description = card.querySelector("p");

    if (title) {
      title.textContent = modules[index].title;
    }

    if (description) {
      description.textContent = modules[index].short;
    }

    card.setAttribute("role", "button");
    card.setAttribute("tabindex", "0");
    card.setAttribute("aria-label", `Open ${modules[index].title} module`);

    card.addEventListener("click", () => openModule(index));

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openModule(index);
      }
    });
  });

  addSimulationSection();
  createQuizSection();
  updateProgress();
  renderBadges();
});
