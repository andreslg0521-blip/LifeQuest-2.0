// LIFEQUEST DASHBOARD - LÓGICA COMPLETA

let userData = {
  name: "Usuario",
  email: "usuario@correo.com",
  level: 2,
  xp: 0,
  maxXp: 1000,
  coins: 50,
  mascot: "Loro",
  mascotEmoji: "🦜",
  onboardingCompleted: false,

  inventory: [], // Aquí guardaremos los IDs de los objetos comprados
  equipped: { mascot: null, ropa: null, accesorio: null }, // Qué tiene puesto actualmente
};

let missions = [];
let selectedMissionId = null;

document.addEventListener("DOMContentLoaded", () => {
  loadUserData();
  loadMissions();
  updateUI();
  renderMissions();
  renderStore();
  renderEvidences();
  initMissionForm();
  renderAchievements();
});

function loadUserData() {
  const storedData = localStorage.getItem("lifequest_user");
  if (storedData) {
    userData = { ...userData, ...JSON.parse(storedData) };
  }
}

function loadMissions() {
  const storedMissions = localStorage.getItem("lifequest_missions");
  if (storedMissions) {
    missions = JSON.parse(storedMissions);
  } else {
    missions = [
      {
        id: 1,
        name: "Hacer ejercicio 30 min",
        type: "ejercicio",
        difficulty: "medio",
        xp: 50,
        completed: false,
      },
      {
        id: 2,
        name: "Leer 20 páginas",
        type: "estudio",
        difficulty: "bajo",
        xp: 20,
        completed: true,
      },
    ];
    saveMissions();
  }
}

function saveMissions() {
  localStorage.setItem("lifequest_missions", JSON.stringify(missions));
}

function updateUI() {
  document.getElementById("user-name").textContent = userData.name;
  document.getElementById("profile-name").textContent = userData.name;
  document.getElementById("user-level").textContent = userData.level;
  document.getElementById("profile-level").textContent = userData.level;
  document.getElementById("current-xp").textContent = userData.xp;
  document.getElementById("max-xp").textContent = userData.maxXp;
  document.getElementById("user-coins").textContent = userData.coins;
  document.getElementById("store-coins").textContent = userData.coins;
  document.getElementById("display-mascot").textContent = userData.mascotEmoji;
  // perfil dinamico
  document.getElementById("profile-name").textContent =
    userData.name || "Usuario";
  document.getElementById("profile-level").textContent = userData.level || 1;
  document.getElementById("profile-mascot-name").textContent =
    userData.mascot || "Sin mascota";
  document.getElementById("profile-current-xp").textContent = userData.xp || 0;
  document.getElementById("profile-max-xp").textContent =
    userData.maxXp || 1000;

  const xpPercentage = (userData.xp / userData.maxXp) * 100;
  document.getElementById("xp-fill").style.width = `${xpPercentage}%`;

  const profileXpPercentage =
    ((userData.xp || 0) / (userData.maxXp || 1000)) * 100;
  document.getElementById("profile-xp-fill").style.width =
    `${profileXpPercentage}%`;

  // Cargar biografía si existe
  const savedBio = localStorage.getItem("user_bio");
  if (savedBio) {
    document.getElementById("edit-bio").value = savedBio;
  }
}

function switchTab(tabName) {
  if (tabName === "ranking") {
    renderRanking();
  }
  document
    .querySelectorAll(".content-section")
    .forEach((section) => section.classList.remove("active"));
  document.getElementById(`section-${tabName}`).classList.add("active");

  document
    .querySelectorAll(".nav-btn")
    .forEach((btn) => btn.classList.remove("active"));
  const tabs = ["inicio", "misiones", "stats", "tienda", "perfil"];
  const index = tabs.indexOf(tabName);
  if (index !== -1) {
    document.querySelectorAll(".nav-btn")[index].classList.add("active");
  }
}

function renderMissions(filter = "activas") {
  const allList = document.getElementById("all-mission-list");
  allList.innerHTML = "";

  const filteredMissions = missions.filter((mission) => {
    if (filter === "activas") return !mission.completed;
    if (filter === "completadas") return mission.completed;
    return true;
  });

  if (filteredMissions.length === 0) {
    allList.innerHTML =
      '<p style="text-align: center; color: var(--gray-text); padding: 20px;">No hay misiones</p>';
    return;
  }

  const icons = { estudio: "📚", ejercicio: "💪", sueno: "😴", otro: "🎯" };

  filteredMissions.forEach((mission) => {
    allList.innerHTML += `
      <div class="mission-card ${mission.completed ? "completed" : ""} ${selectedMissionId === mission.id ? "selected" : ""}" onclick="selectMission(${mission.id})">
        <div class="mission-icon ${mission.type}">${icons[mission.type] || "🎯"}</div>
        <div class="mission-details">
          <div class="mission-name">${mission.name}</div>
          <div class="mission-meta">
            <span>${mission.difficulty.charAt(0).toUpperCase() + mission.difficulty.slice(1)}</span>
            <span class="mission-xp">+${mission.xp} XP</span>
          </div>
        </div>
      </div>
    `;
  });
}

function selectMission(id) {
  selectedMissionId = id;
  const activeTab = document.querySelector(".tab-btn.active");
  const filter = activeTab ? activeTab.textContent.toLowerCase() : "activas";
  renderMissions(filter);
}

function completeSelectedMission() {
  if (!selectedMissionId) {
    showNotification("⚠️ Selecciona una misión primero", "error");
    return;
  }

  const mission = missions.find((m) => m.id === selectedMissionId);
  if (mission && !mission.completed) {
    mission.completed = true;
    userData.xp += mission.xp;

    if (userData.xp >= userData.maxXp) {
      userData.level++;
      userData.xp = userData.xp - userData.maxXp;
      userData.maxXp = Math.floor(userData.maxXp * 1.5);
      showNotification(`🎉 ¡Subiste al nivel ${userData.level}!`, "success");
    }

    saveMissions();
    localStorage.setItem("lifequest_user", JSON.stringify(userData));
    showNotification(`✅ ¡Misión completada! +${mission.xp} XP`, "success");
    updateUI();
    renderMissions("activas");
    selectedMissionId = null;
  }
}

function filterMissions(type) {
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");
  renderMissions(type);
}

function openMissionModal() {
  document.getElementById("mission-modal").classList.add("active");
}

function closeMissionModal() {
  document.getElementById("mission-modal").classList.remove("active");
  document.getElementById("mission-form").reset();
}

function initMissionForm() {
  const form = document.getElementById("mission-form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("mission-name").value.trim();
      const type = document.getElementById("mission-type").value;
      const difficulty = document.getElementById("mission-difficulty").value;

      const xpMap = { bajo: 20, medio: 50, alto: 100 };

      missions.push({
        id: Date.now(),
        name: name,
        type: type,
        difficulty: difficulty,
        xp: xpMap[difficulty],
        completed: false,
      });

      saveMissions();
      showNotification("✅ Misión creada", "success");
      closeMissionModal();
      renderMissions("activas");
    });
  }
}

function openEvidenceModal() {
  document.getElementById("evidence-modal").classList.add("active");
}

function closeEvidenceModal() {
  document.getElementById("evidence-modal").classList.remove("active");
}

const storeItems = [
  { id: 1, name: "Panda", icon: "🐼", price: 100, type: "mascot" },
  { id: 2, name: "Camaleón", icon: "🦎", price: 150, type: "mascot" },
  { id: 3, name: "Sombrero", icon: "🎩", price: 50, type: "ropa" },
];

function renderStore() {
  const storeGrid = document.getElementById("store-items");
  if (!storeGrid) return;
  storeGrid.innerHTML = "";
  storeItems.forEach((item) => {
    storeGrid.innerHTML += `
      <div class="store-item">
        <div class="store-item-icon">${item.icon}</div>
        <div class="store-item-name">${item.name}</div>
        <div class="store-item-price"><i class="fas fa-coins"></i> ${item.price}</div>
        <button class="btn-buy" onclick="buyItem(${item.id})">Comprar</button>
      </div>
    `;
  });
}

function buyItem(id) {
  const item = storeItems.find((i) => i.id === id);
  if (item && userData.coins >= item.price) {
    userData.coins -= item.price;
    localStorage.setItem("lifequest_user", JSON.stringify(userData));
    updateUI();
    showNotification(`¡Compraste ${item.name}!`, "success");
  }
}

const evidences = [
  { id: 1, name: "Ejercicio", date: "2026-08-01", status: "approved" },
];

function renderEvidences() {
  const evidenceList = document.getElementById("evidence-list");
  if (!evidenceList) return;
  evidenceList.innerHTML = "";
  evidences.forEach((ev) => {
    evidenceList.innerHTML += `
      <div class="evidence-card">
        <div class="evidence-icon"><i class="fas fa-image"></i></div>
        <div class="evidence-info">
          <div class="evidence-name">${ev.name}</div>
          <div class="evidence-date">${ev.date}</div>
        </div>
        <div class="evidence-status ${ev.status}">${ev.status === "approved" ? "Aprobada" : "Pendiente"}</div>
      </div>
    `;
  });
}

function logout() {
  if (confirm("¿Cerrar sesión?")) {
    localStorage.removeItem("lifequest_user");
    window.location.href = "index.html";
  }
}

function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  const icon = type === "success" ? "check-circle" : "exclamation-circle";
  notification.innerHTML = `<i class="fas fa-${icon}"></i><span>${message}</span>`;
  Object.assign(notification.style, {
    position: "fixed",
    top: "20px",
    right: "20px",
    padding: "15px 20px",
    background: type === "success" ? "#4CAF50" : "#f44336",
    color: "white",
    borderRadius: "10px",
    boxShadow: "0 5px 15px rgba(0,0,0,0.2)",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    zIndex: "10000",
    animation: "slideIn 0.3s ease",
  });
  document.body.appendChild(notification);
  setTimeout(() => {
    notification.style.opacity = "0";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

if (!document.getElementById("notif-style")) {
  const style = document.createElement("style");
  style.id = "notif-style";
  style.innerHTML = `@keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }`;
  document.head.appendChild(style);
}

// ==========================================
// ZONA GAMER  (DETECCIÓN AUTOMÁTICA)
// ==========================================
let gamingTimerInterval = null;
let gamingSeconds = 0;
let isGaming = false;
let currentGame = "";
let stretchingMissionActive = false;

function startGamingSession(gameName) {
  if (isGaming) return;

  isGaming = true;
  currentGame = gameName;
  gamingSeconds = 0;
  stretchingMissionActive = false;

  // Guardar en localStorage para que persista
  localStorage.setItem(
    "gamingSession",
    JSON.stringify({
      game: gameName,
      startTime: Date.now(),
      seconds: 0,
    }),
  );

  // Actualizar UI
  document.getElementById("btn-start-gaming").style.display = "none";
  document.getElementById("btn-stop-gaming").style.display = "flex";
  document.getElementById("gaming-status").textContent =
    `Jugando: ${gameName} - ¡Gana XP cada 15 min!`;

  // Iniciar temporizador
  gamingTimerInterval = setInterval(() => {
    gamingSeconds++;
    updateGamingTimerUI();
    checkGamingMilestones();

    // Actualizar localStorage cada segundo
    localStorage.setItem(
      "gamingSession",
      JSON.stringify({
        game: gameName,
        startTime: Date.now(),
        seconds: gamingSeconds,
      }),
    );
  }, 1000);
}

function checkGamingMilestones() {
  // 15 MINUTOS (900 segundos) - Recompensa automática
  if (gamingSeconds === 900) {
    userData.xp += 20;
    userData.coins += 10;
    localStorage.setItem("lifequest_user", JSON.stringify(userData));
    updateUI();
    showNotification(
      `🎮 ¡15 min de ${currentGame}! +20 XP, +10 monedas`,
      "success",
    );

    // Crear logro si es la primera vez
    unlockAchievement("primeros_15_min");
  }

  // 30 MINUTOS - Recordatorio
  if (gamingSeconds === 1800) {
    showNotification(
      ` Llevas 30 min jugando ${currentGame}. ¡Toma agua!`,
      "info",
    );
  }

  // 1 HORA - Advertencia
  if (gamingSeconds === 3600) {
    showNotification(
      `⚠️ 1 hora de juego. Considera descansar pronto.`,
      "error",
    );
  }

  // 2 HORAS (7200 segundos) - MISIÓN OBLIGATORIA DE ESTIRAMIENTOS
  if (gamingSeconds === 7200 && !stretchingMissionActive) {
    stretchingMissionActive = true;
    createStretchingMission();
  }
}

function createStretchingMission() {
  // Detener el timer automáticamente
  clearInterval(gamingTimerInterval);

  // Crear misión automática en la lista
  const stretchingMission = {
    id: Date.now(),
    name: `🧘 Descanso activo - ${currentGame}`,
    type: "ejercicio",
    difficulty: "bajo",
    xp: 50,
    completed: false,
    isStretching: true,
    requiredEvidence: true,
    description:
      "Haz 10 minutos de estiramientos y sube evidencia para continuar jugando",
  };

  // Agregar a las misiones
  missions.push(stretchingMission);
  saveMissions();

  // Mostrar modal obligatorio
  showStretchingModal();

  showNotification(
    " ¡2 horas de juego! Completa la misión de estiramientos para ganar +50 XP",
    "error",
  );
}

function showStretchingModal() {
  const modal = document.getElementById("evidence-modal");
  const title = modal.querySelector("h3");
  const desc = modal.querySelector(".upload-area p");

  title.textContent = "🧘 Misión de Estiramientos";
  desc.textContent = `Has jugado 2 horas de ${currentGame}. Haz 10 min de estiramientos y sube una foto para ganar +50 XP y continuar.`;

  // Botón de enviar evidencia
  const submitBtn = modal.querySelector(".btn-submit");
  submitBtn.textContent = "Subir Evidencia y Ganar XP";
  submitBtn.onclick = () => submitStretchingEvidence();

  modal.classList.add("active");
}

function submitStretchingEvidence() {
  // Simular subida de evidencia (en producción sería una foto real)
  const evidence = {
    id: Date.now(),
    missionId: missions.find((m) => m.isStretching)?.id,
    type: "stretching",
    date: new Date().toISOString(),
    status: "approved",
  };

  // Guardar evidencia
  if (!window.evidences) window.evidences = [];
  window.evidences.push(evidence);

  // Marcar misión como completada
  const stretchingMission = missions.find((m) => m.isStretching);
  if (stretchingMission) {
    stretchingMission.completed = true;
  }

  // Dar recompensas
  userData.xp += 50;
  userData.coins += 20;
  saveMissions();
  localStorage.setItem("lifequest_user", JSON.stringify(userData));
  updateUI();

  // Cerrar modal
  closeEvidenceModal();

  showNotification(
    "✅ ¡Estiramientos verificados! +50 XP, +20 monedas. ¡Puedes seguir jugando!",
    "success",
  );

  // Resetear para permitir continuar
  stretchingMissionActive = false;
  gamingSeconds = 0; // Resetear contador

  // Restaurar modal
  const modal = document.getElementById("evidence-modal");
  modal.querySelector("h3").textContent = "Subir Evidencia";
  modal.querySelector(".upload-area p").textContent =
    "Arrastra una foto o video aquí";
}

function stopGamingSession() {
  if (!isGaming) return;

  clearInterval(gamingTimerInterval);
  isGaming = false;

  // Calcular tiempo total
  const totalMinutes = Math.floor(gamingSeconds / 60);

  // Guardar estadísticas
  if (!window.gamingStats) window.gamingStats = {};
  if (!window.gamingStats[currentGame]) window.gamingStats[currentGame] = 0;
  window.gamingStats[currentGame] += totalMinutes;

  localStorage.setItem("gamingStats", JSON.stringify(window.gamingStats));

  // Resetear UI
  document.getElementById("btn-start-gaming").style.display = "flex";
  document.getElementById("btn-stop-gaming").style.display = "none";
  document.getElementById("gaming-status").textContent =
    `Sesión finalizada: ${totalMinutes} min jugados`;
  document.getElementById("gaming-timer").textContent = "00:00";

  // Limpiar localStorage
  localStorage.removeItem("gamingSession");

  showNotification(
    `🎮 Sesión de ${currentGame} completada. ¡Total: ${totalMinutes} minutos!`,
    "success",
  );
}

// ==========================================
// RECUPERAR SESIÓN AL CARGAR LA PÁGINA
// ==========================================
function resumeGamingSession() {
  const savedSession = localStorage.getItem("gamingSession");
  if (savedSession) {
    const session = JSON.parse(savedSession);
    currentGame = session.game;
    gamingSeconds = session.seconds;
    isGaming = true;

    // Restaurar UI
    document.getElementById("btn-start-gaming").style.display = "none";
    document.getElementById("btn-stop-gaming").style.display = "flex";
    document.getElementById("gaming-status").textContent =
      `Jugando: ${currentGame}`;
    updateGamingTimerUI();

    // Reiniciar timer
    gamingTimerInterval = setInterval(() => {
      gamingSeconds++;
      updateGamingTimerUI();
      checkGamingMilestones();
      localStorage.setItem(
        "gamingSession",
        JSON.stringify({
          game: currentGame,
          startTime: Date.now(),
          seconds: gamingSeconds,
        }),
      );
    }, 1000);
  }
}

// Llamar al cargar la página
document.addEventListener("DOMContentLoaded", () => {
  resumeGamingSession();
});

// ==========================================
// SISTEMA DE LOGROS (VITRINA)
// ==========================================

// Lista de logros (Simulada)
// Nota: Para probar, puse el primero en 'true' (desbloqueado)
// y los demás en 'false' (bloqueados) para que veas la diferencia visual.
const allAchievements = [
  {
    id: "first_mission",
    name: "Primeros Pasos",
    desc: "Completa tu primera misión",
    icon: "fa-shoe-prints",
    unlocked: true,
  },
  {
    id: "gamer_responsible",
    name: "Gamer Saludable",
    desc: "Completa una misión gamer",
    icon: "fa-gamepad",
    unlocked: false,
  },
  {
    id: "level_5",
    name: "En Ascenso",
    desc: "Alcanza el nivel 5",
    icon: "fa-rocket",
    unlocked: false,
  },
  {
    id: "streak_7",
    name: "Imparable",
    desc: "Mantén una racha de 7 días",
    icon: "fa-fire",
    unlocked: false,
  },
];

// Función que "dibuja" los logros en el HTML
function renderAchievements() {
  const grid = document.getElementById("achievements-grid");
  const unlockedCountEl = document.getElementById("unlocked-count");
  const totalCountEl = document.getElementById("total-count");

  // Si no estamos en la pestaña de perfil, no hacer nada para evitar errores
  if (!grid) return;

  grid.innerHTML = ""; // Limpiar el contenedor
  let unlockedCount = 0;

  // Recorrer cada logro y crear su tarjeta HTML
  allAchievements.forEach((ach) => {
    // Decidir si la tarjeta es "unlocked" o "locked" para el CSS
    const cardClass = ach.unlocked ? "unlocked" : "locked";
    // Si está desbloqueado muestra su icono real, si no, muestra un candado
    const iconClass = ach.unlocked ? ach.icon : "fa-lock";

    const cardHTML = `
            <div class="achievement-card ${cardClass}">
                <i class="fas ${iconClass} ach-icon"></i>
                <div class="ach-name">${ach.name}</div>
                <div class="ach-desc">${ach.desc}</div>
            </div>
        `;
    grid.innerHTML += cardHTML;

    if (ach.unlocked) unlockedCount++;
  });

  // Actualizar el contador de arriba a la derecha (ej: 1 / 4)
  if (unlockedCountEl) unlockedCountEl.textContent = unlockedCount;
  if (totalCountEl) totalCountEl.textContent = allAchievements.length;
}

function verificarLogros() {
  let hayNuevoLogro = false;

  allAchievements.forEach((ach) => {
    // Solo revisamos los que aún están bloqueados
    if (!ach.unlocked) {
      const misionesCompletadas = missions.filter((m) => m.completed).length;

      // Condición para el primer logro
      if (ach.id === "first_mission" && misionesCompletadas >= 1) {
        ach.unlocked = true;
        hayNuevoLogro = true;
        showNotification(`🏆 ¡Logro desbloqueado: ${ach.name}!`, "success");
      }
    }
  });

  // Si se desbloqueó algo, actualizamos la vitrina y guardamos en el navegador
  if (hayNuevoLogro) {
    renderAchievements();
    localStorage.setItem(
      "lifequest_achievements",
      JSON.stringify(allAchievements),
    );
  }
}

// GUARDAR CAMBIOS DE PERFIL

function saveProfileChanges() {
  const bio = document.getElementById("edit-bio").value.trim();

  if (bio.length > 50) {
    showNotification(
      "⚠️ La biografía no puede tener más de 50 caracteres",
      "error",
    );
    return;
  }

  localStorage.setItem("user_bio", bio);
  showNotification("✅ Perfil actualizado correctamente", "success");
}

// ==========================================
// SISTEMA DE RANKING (RF-08)
// ==========================================

const mockUsers = [
  { name: "Kevin_Gamer", level: 8, xp: 4500, emoji: "🎮" },
  { name: "LauraFit", level: 6, xp: 3200, emoji: "🐱" },
  { name: "DannaStudy", level: 5, xp: 2800, emoji: "🦉" },
  { name: "MauroPro", level: 4, xp: 2100, emoji: "" },
  { name: "AlexRun", level: 3, xp: 1500, emoji: "🐰" },
  { name: "SofiaArt", level: 2, xp: 900, emoji: "" },
  { name: "JuanCode", level: 1, xp: 400, emoji: "🐸" },
];

function renderRanking() {
  const rankingList = document.getElementById("ranking-list");
  if (!rankingList) return;

  const currentUserData = {
    name: userData.name + " (Tú)",
    level: userData.level,
    xp: userData.xp,
    emoji: userData.mascotEmoji || "👤",
    isCurrentUser: true,
  };

  let allUsers = [...mockUsers, currentUserData];
  allUsers.sort((a, b) => b.xp - a.xp);

  for (let i = 0; i < 3; i++) {
    if (allUsers[i]) {
      document.getElementById(`podium-${i + 1}-name`).textContent =
        allUsers[i].name;
      document.getElementById(`podium-${i + 1}-xp`).textContent =
        `${allUsers[i].xp} XP`;
    }
  }

  rankingList.innerHTML = "";
  for (let i = 3; i < allUsers.length; i++) {
    const user = allUsers[i];
    const isCurrent = user.isCurrentUser ? "current-user" : "";

    rankingList.innerHTML += `
               <div class="ranking-item ${isCurrent}">
                   <div class="rank-number">#${i + 1}</div>
                   <div class="rank-avatar">${user.emoji}</div>
                   <div class="rank-info">
                       <span class="rank-name">${user.name}</span>
                       <span class="rank-level">Nivel ${user.level}</span>
                   </div>
                   <div class="rank-xp">${user.xp} XP</div>
               </div>
           `;
  }
}
