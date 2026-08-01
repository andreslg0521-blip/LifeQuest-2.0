let userData = {
  name: "Usuario",
  email: "usuario@correo.com",
  level: 2,
  xp: 0,
  maxXp: 1000,
  coins: 50,
  mascot: "Loro",
  mascotEmoji: "",
  onboardingCompleted: false,
};

const missions = [
  {
    id: 1,
    name: "Hacer ejercicio 30 min",
    reward: "+50 XP",
    completed: false,
    icon: "fa-dumbbell",
  },
  {
    id: 2,
    name: "Leer 20 páginas",
    reward: "+30 XP",
    completed: true,
    icon: "fa-book",
  },
  {
    id: 3,
    name: "Beber 2L de agua",
    reward: "+20 XP",
    completed: false,
    icon: "fa-tint",
  },
];

const storeItems = [
  { id: 1, name: "Panda", icon: "", price: 100, type: "mascot" },
  { id: 2, name: "Camaleón", icon: "", price: 150, type: "mascot" },
  { id: 3, name: "Sombrero", icon: "", price: 50, type: "ropa" },
  { id: 4, name: "Gafas", icon: "", price: 30, type: "accesorio" },
];

const evidences = [
  {
    id: 1,
    name: "Ejercicio completado",
    date: "2026-08-01",
    status: "approved",
  },
  { id: 2, name: "Lectura de libro", date: "2026-07-30", status: "pending" },
];

// ==========================================
// INICIALIZACIÓN
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  loadUserData();
  updateUI();
  renderMissions();
  renderStore();
  renderEvidences();

  // Animación inicial del header
  animateHeaderOnLoad();
});

function animateHeaderOnLoad() {
  // Animar la barra de XP al cargar
  setTimeout(() => {
    const xpFill = document.getElementById("xp-fill");
    const percentage = (userData.xp / userData.maxXp) * 100;
    xpFill.style.width = `${percentage}%`;
  }, 500);
}

function loadUserData() {
  const storedData = localStorage.getItem("lifequest_user");
  if (storedData) {
    userData = { ...userData, ...JSON.parse(storedData) };
  }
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

  // Animar barra de XP
  setTimeout(() => {
    const xpPercentage = (userData.xp / userData.maxXp) * 100;
    document.getElementById("xp-fill").style.width = `${xpPercentage}%`;
  }, 300);

  const messages = [
    `¡Vamos ${userData.name}, hoy es un gran día!`,
    `¡Tú puedes con todo!`,
    `Recuerda: la constancia es la clave.`,
    `¡A por esas misiones!`,
  ];
  document.getElementById("mascot-message").textContent =
    messages[Math.floor(Math.random() * messages.length)];
}

// ==========================================
// NAVEGACIÓN
// ==========================================
function switchTab(tabName) {
  document.querySelectorAll(".content-section").forEach((section) => {
    section.classList.remove("active");
  });
  document.getElementById(`section-${tabName}`).classList.add("active");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.remove("active");
  });

  const tabs = ["inicio", "misiones", "stats", "tienda", "perfil"];
  const index = tabs.indexOf(tabName);
  if (index !== -1) {
    document.querySelectorAll(".nav-btn")[index].classList.add("active");
  }
}

// ==========================================
// MISIONES
// ==========================================
function renderMissions(filter = "activas") {
  const homeList = document.getElementById("home-mission-list");
  const allList = document.getElementById("all-mission-list");

  homeList.innerHTML = "";
  allList.innerHTML = "";

  missions.forEach((mission) => {
    if (filter === "activas" && mission.completed) return;
    if (filter === "completadas" && !mission.completed) return;

    const html = `
            <div class="mission-item ${mission.completed ? "completed" : ""}" onclick="toggleMission(${mission.id})">
                <div class="mission-checkbox">
                    ${mission.completed ? '<i class="fas fa-check"></i>' : ""}
                </div>
                <div class="mission-info">
                    <div class="mission-name">${mission.name}</div>
                    <div class="mission-reward">${mission.reward}</div>
                </div>
            </div>
        `;

    allList.innerHTML += html;
    if (!mission.completed && homeList.children.length < 2) {
      homeList.innerHTML += html;
    }
  });
}

function toggleMission(id) {
  const mission = missions.find((m) => m.id === id);
  if (mission) {
    mission.completed = !mission.completed;
    if (mission.completed) {
      userData.xp += 50;
      userData.coins += 10;
      animateXPChange(50);
      animateCoinsChange(10);
      alert(`¡Misión completada! +50 XP`);
    } else {
      userData.xp -= 50;
      userData.coins -= 10;
      animateXPChange(-50);
      animateCoinsChange(-10);
    }
    localStorage.setItem("lifequest_user", JSON.stringify(userData));
    updateUI();
    renderMissions(
      document.querySelector(".tab-btn.active").textContent.toLowerCase(),
    );
  }
}

function animateXPChange(amount) {
  const xpElement = document.getElementById("current-xp");
  const currentXP = parseInt(xpElement.textContent);
  const newXP = currentXP + amount;

  // Animación de conteo
  const duration = 1000;
  const steps = 20;
  const increment = (newXP - currentXP) / steps;
  let step = 0;

  const counter = setInterval(() => {
    step++;
    xpElement.textContent = Math.floor(currentXP + increment * step);
    if (step >= steps) {
      clearInterval(counter);
      xpElement.textContent = newXP;
    }
  }, duration / steps);
}

function animateCoinsChange(amount) {
  const coinsElement = document.getElementById("user-coins");
  const currentCoins = parseInt(coinsElement.textContent);
  const newCoins = currentCoins + amount;

  coinsElement.style.transform = "scale(1.3)";
  coinsElement.style.color = amount > 0 ? "#4CAF50" : "#f44336";

  setTimeout(() => {
    coinsElement.textContent = newCoins;
    coinsElement.style.transform = "scale(1)";
    coinsElement.style.color = "";
  }, 300);
}

function filterMissions(type) {
  document
    .querySelectorAll(".tab-btn")
    .forEach((btn) => btn.classList.remove("active"));
  event.target.classList.add("active");
  renderMissions(type);
}

function completeSelectedMission() {
  alert("Selecciona una misión para completarla");
}

// ==========================================
// TIENDA
// ==========================================
function renderStore() {
  const storeGrid = document.getElementById("store-items");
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
    animateCoinsChange(-item.price);
    alert(`¡Compraste ${item.name}!`);
  } else {
    alert("No tienes suficientes monedas");
  }
}

// ==========================================
// EVIDENCIAS
// ==========================================
function renderEvidences() {
  const evidenceList = document.getElementById("evidence-list");
  evidenceList.innerHTML = "";

  evidences.forEach((evidence) => {
    evidenceList.innerHTML += `
            <div class="evidence-card">
                <div class="evidence-icon"><i class="fas fa-image"></i></div>
                <div class="evidence-info">
                    <div class="evidence-name">${evidence.name}</div>
                    <div class="evidence-date">${evidence.date}</div>
                </div>
                <div class="evidence-status ${evidence.status}">
                    ${evidence.status === "approved" ? "Aprobada" : "Pendiente"}
                </div>
            </div>
        `;
  });
}

function openEvidenceModal() {
  document.getElementById("evidence-modal").classList.add("active");
}

function closeEvidenceModal() {
  document.getElementById("evidence-modal").classList.remove("active");
}

// ==========================================
// CERRAR SESIÓN
// ==========================================
function logout() {
  if (confirm("¿Seguro que quieres cerrar sesión?")) {
    localStorage.removeItem("lifequest_user");
    window.location.href = "index.html";
  }
}
