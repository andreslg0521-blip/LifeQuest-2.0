document.addEventListener("DOMContentLoaded", () => {
  console.log("✅ LifeQuest cargado correctamente");

  // 1. Navegación entre pestañas (Login / Registro / Olvidé contraseña)
  initNavigation();

  // 2. Validaciones en tiempo real (Email, Contraseña, Coincidencia)
  initValidations();

  // 3. Lógica para el código de 6 dígitos
  initCodeInputs();

  // 4. Envío de formularios y Redirección
  initFormSubmissions();
});

// ==========================================
// 1. NAVEGACIÓN ENTRE FORMULARIOS
// ==========================================
function initNavigation() {
  const radios = document.querySelectorAll('input[name="auth-view"]');
  const forms = document.querySelectorAll(".auth-form");

  radios.forEach((radio) => {
    radio.addEventListener("change", (e) => {
      forms.forEach((form) => (form.style.display = "none"));
      const targetForm = document.querySelector(
        `.form-${e.target.id.replace("view-", "")}`,
      );
      if (targetForm) {
        targetForm.style.display = "block";
      }
      clearAllErrors();
    });
  });
}

// ==========================================
// 2. VALIDACIONES (ESTRICTAS)
// ==========================================
function initValidations() {
  const inputs = document.querySelectorAll(".input-group input");

  inputs.forEach((input) => {
    // Limpiar error al hacer clic
    input.addEventListener("focus", () => clearError(input));

    // Validar al salir del campo
    input.addEventListener("blur", () => {
      if (input.value.trim() !== "") {
        validateSingleField(input);
      }
    });
  });
}

function validateSingleField(input) {
  const value = input.value.trim();
  const type = input.type;
  const placeholder = input.placeholder.toLowerCase();

  // 1. Campo vacío
  if (value === "") {
    showError(input, "Este campo es obligatorio.");
    return false;
  }

  // 2. Formato de correo (debe tener @ y .)
  if (type === "email") {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      showError(input, "El correo no es válido (falta @ o .).");
      return false;
    }
  }

  // 3. Longitud de contraseña (mínimo 8 caracteres)
  if (type === "password") {
    if (value.length < 8) {
      showError(input, "La contraseña debe tener al menos 8 caracteres.");
      return false;
    }
  }

  // 4. Confirmar contraseña (deben coincidir)
  if (placeholder.includes("confirmar")) {
    const form = input.closest("form");
    const passInput = form.querySelector(
      'input[type="password"]:not([placeholder*="Confirmar"])',
    );
    if (passInput && value !== passInput.value) {
      showError(input, "Las contraseñas no coinciden.");
      return false;
    }
  }

  // Si todo está bien, marcar en verde
  clearError(input);
  input.closest(".input-group").classList.add("valid");
  return true;
}

function showError(input, message) {
  const group = input.closest(".input-group");
  group.classList.remove("valid");
  group.classList.add("invalid"); // Activa el borde rojo y temblor en CSS

  let errorSpan = group.querySelector(".error-message");
  if (!errorSpan) {
    errorSpan = document.createElement("span");
    errorSpan.className = "error-message";
    group.appendChild(errorSpan);
  }
  errorSpan.textContent = message;
}

function clearError(input) {
  const group = input.closest(".input-group");
  group.classList.remove("invalid");
  const errorSpan = group.querySelector(".error-message");
  if (errorSpan) errorSpan.remove();
}

function clearAllErrors() {
  document.querySelectorAll(".input-group").forEach((group) => {
    group.classList.remove("invalid", "valid");
    const errorSpan = group.querySelector(".error-message");
    if (errorSpan) errorSpan.remove();
  });
}

// ==========================================
// 3. INPUTS DE CÓDIGO (6 DÍGITOS)
// ==========================================
function initCodeInputs() {
  const codeInputs = document.querySelectorAll(".code-digit");
  if (codeInputs.length === 0) return;

  codeInputs.forEach((input, index) => {
    input.addEventListener("input", (e) => {
      if (!/^\d$/.test(e.target.value)) {
        e.target.value = "";
        return;
      }
      if (e.target.value && index < codeInputs.length - 1) {
        codeInputs[index + 1].focus();
      }
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Backspace" && !e.target.value && index > 0) {
        codeInputs[index - 1].focus();
      }
    });
  });
}

// ==========================================
// 4. ENVÍO DE FORMULARIOS Y REDIRECCIÓN
// ==========================================
function initFormSubmissions() {
  const forms = document.querySelectorAll(".auth-form");

  forms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault(); // Evita recargar la página

      const inputs = form.querySelectorAll("input[required]");
      let isValid = true;

      // Validar TODOS los campos antes de enviar
      inputs.forEach((input) => {
        if (!validateSingleField(input)) {
          isValid = false;
        }
      });

      // SI HAY ERRORES, SE DETIENE Y NO REDIRIGE
      if (!isValid) {
        showNotification("❌ Por favor corrige los errores en rojo.", "error");
        return;
      }

      // SI TODO ESTÁ BIEN, MUESTRA CARGANDO Y REDIRIGE
      const btn = form.querySelector(".btn-primary");
      const originalText = btn.innerHTML;
      btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Procesando...';
      btn.disabled = true;

      setTimeout(() => {
        btn.innerHTML = originalText;
        btn.disabled = false;

        const formClass = form.classList[1];

        // Redirección para Login y Registro
        if (formClass === "form-login" || formClass === "form-register") {
          showNotification("✅ ¡Datos correctos! Entrando...", "success");
          setTimeout(() => {
            window.location.href = "onboarding.html";
          }, 1000);
        }
        // Navegación visual para recuperar contraseña
        else if (formClass === "form-forgot") {
          showNotification("📧 Código enviado (simulado)", "success");
          setTimeout(() => {
            document.getElementById("view-code").checked = true;
          }, 1000);
        } else if (formClass === "form-code") {
          showNotification("✅ Código verificado", "success");
          setTimeout(() => {
            document.getElementById("view-newpass").checked = true;
          }, 1000);
        } else if (formClass === "form-newpass") {
          showNotification("🔐 Contraseña actualizada", "success");
          setTimeout(() => {
            document.getElementById("view-login").checked = true;
          }, 1000);
        }
      }, 1000);
    });
  });
}

// ==========================================
// 5. NOTIFICACIONES (TOAST)
// ==========================================
function showNotification(message, type = "info") {
  if (document.querySelector(".custom-notification")) return;

  const notification = document.createElement("div");
  notification.className = "custom-notification";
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
    fontFamily: "Segoe UI, sans-serif",
    fontSize: "14px",
    fontWeight: "600",
    animation: "slideIn 0.3s ease",
  });

  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transition = "opacity 0.3s ease";
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

if (!document.getElementById("notif-style")) {
  const style = document.createElement("style");
  style.id = "notif-style";
  style.innerHTML = `
    @keyframes slideIn { 
      from { transform: translateX(100%); opacity: 0; } 
      to { transform: translateX(0); opacity: 1; } 
    }
  `;
  document.head.appendChild(style);
}
