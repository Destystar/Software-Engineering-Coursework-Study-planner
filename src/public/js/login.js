/* Animations */
const registerButton = document.getElementById("register");
const loginButton = document.getElementById("login");
const container = document.getElementById("container");

if (registerButton) {
  registerButton.type = "button";
  registerButton.addEventListener("click", () => {
    container.classList.add("right-panel-active");
  });
}

if (loginButton) {
  loginButton.type = "button";
  loginButton.addEventListener("click", () => {
    container.classList.remove("right-panel-active");
  });
}

/* Auth Logic */
const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;

function isValidEmail(email) {
  return emailRegex.test(email);
}

function showError(input, message) {
  const formControl = input.parentElement;
  const small = formControl.querySelector("small");
  small.textContent = message;
  small.classList.add("show");
}

function showSuccess(input) {
  const formControl = input.parentElement;
  const small = formControl.querySelector("small");
  small.textContent = "";
  small.classList.remove("show");
}

function registrationPasswordError(password) {
  if (typeof password !== "string" || password.length === 0) {
    return "*Password is required.";
  }
  if (password.length < 10) {
    return "*Password must be at least 10 characters.";
  }
  if (password.length > 72) {
    return "*Password must be at most 72 characters.";
  }
  if (!/[A-Z]/.test(password)) {
    return "*Password must include an uppercase letter.";
  }
  if (!/[a-z]/.test(password)) {
    return "*Password must include a lowercase letter.";
  }
  if (!/[0-9]/.test(password)) {
    return "*Password must include a number.";
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    return "*Password must include a special character.";
  }
  return null;
}

/* Register Validation and Submission */
const registerForm = document.getElementById("register-form");
const regUsername = document.getElementById("username");
const regEmail = document.getElementById("email");
const regPassword = document.getElementById("password");
const regPasswordConfirm = document.getElementById("password-confirm");

if (
  registerForm &&
  regUsername &&
  regEmail &&
  regPassword &&
  regPasswordConfirm
) {
  regUsername.addEventListener("input", function () {
    if (regUsername.value.length < 4) {
      showError(regUsername, "*Username must be at least 4 characters.");
    } else if (regUsername.value.length > 20) {
      showError(regUsername, "*Username must be at most 20 characters.");
    } else {
      showSuccess(regUsername);
    }
  });

  regEmail.addEventListener("input", function () {
    if (!isValidEmail(regEmail.value)) {
      showError(regEmail, "*Email is not valid.");
    } else if (regEmail.value.trim().length > 32) {
      showError(regEmail, "*Email must be 32 characters or fewer.");
    } else {
      showSuccess(regEmail);
    }
  });

  regPassword.addEventListener("input", function () {
    const err = registrationPasswordError(regPassword.value);
    if (err) {
      showError(regPassword, err);
    } else {
      showSuccess(regPassword);
    }
  });

  regPasswordConfirm.addEventListener("input", function () {
    if (regPasswordConfirm.value !== regPassword.value) {
      showError(regPasswordConfirm, "*Passwords do not match.");
    } else if (regPasswordConfirm.value.length > 0) {
      showSuccess(regPasswordConfirm);
    }
  });

  registerForm.addEventListener("submit", function (e) {
    e.preventDefault();
    handleRegister();
  });
}

async function handleRegister() {
  if (
    !registerForm ||
    !regUsername ||
    !regEmail ||
    !regPassword ||
    !regPasswordConfirm
  ) {
    return;
  }
  let hasError = false;

  const fields = [regUsername, regEmail, regPassword, regPasswordConfirm];
  fields.forEach((field) => {
    if (field.value.trim() === "") {
      showError(field, `*${field.placeholder || "Field"} is required.`);
      hasError = true;
    }
  });

  if (hasError) return;

  const pwdErr = registrationPasswordError(regPassword.value);
  if (pwdErr) {
    showError(regPassword, pwdErr);
    return;
  }

  if (regPassword.value !== regPasswordConfirm.value) {
    showError(regPasswordConfirm, "*Passwords do not match.");
    return;
  }

  if (!isValidEmail(regEmail.value) || regEmail.value.trim().length > 32) {
    showError(regEmail, "*Enter a valid email (max 32 characters).");
    return;
  }

  const emailKey = regEmail.value.trim().toLowerCase();

  try {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: regUsername.value.trim(),
        email: regEmail.value.trim(),
        password: regPassword.value,
      }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      showError(regEmail, "*" + (data.error || "Registration failed."));
      return;
    }

    const users = JSON.parse(localStorage.getItem("sp_users") || "{}");
    users[emailKey] = {
      username: regUsername.value.trim(),
      email: emailKey,
      createdAt: new Date().toISOString(),
    };
    localStorage.setItem("sp_users", JSON.stringify(users));
    localStorage.setItem("sp_currentUser", emailKey);

    window.location.href = "/";
  } catch (err) {
    console.error(err);
    showError(regEmail, "*Could not reach server. Try again.");
  }
}

/* Login Validation and Submission */
const loginForm = document.getElementById("login-form");
const loginEmail = document.querySelector(".email-2");
const loginPassword = document.querySelector(".password-2");

if (loginForm && loginEmail && loginPassword) {
  loginEmail.addEventListener("input", function () {
    if (!isValidEmail(loginEmail.value)) {
      showError(loginEmail, "*Email is not valid.");
    } else if (loginEmail.value.trim().length > 32) {
      showError(loginEmail, "*Email must be 32 characters or fewer.");
    } else {
      showSuccess(loginEmail);
    }
  });

  loginPassword.addEventListener("input", function () {
    if (loginPassword.value.trim() === "") {
      showError(loginPassword, "*Password is required.");
    } else {
      showSuccess(loginPassword);
    }
  });

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    handleLogin();
  });
}

async function handleLogin() {
  if (!loginEmail || !loginPassword) return;
  let hasError = false;

  if (loginEmail.value.trim() === "") {
    showError(loginEmail, "*Email is required.");
    hasError = true;
  }

  if (loginPassword.value.trim() === "") {
    showError(loginPassword, "*Password is required.");
    hasError = true;
  }

  if (hasError) return;

  const emailKey = loginEmail.value.trim().toLowerCase();

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: loginEmail.value.trim(),
        password: loginPassword.value,
      }),
    });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      showError(loginEmail, "*" + (data.error || "Invalid email or password."));
      return;
    }

    const users = JSON.parse(localStorage.getItem("sp_users") || "{}");
    if (!users[emailKey]) {
      users[emailKey] = {
        email: emailKey,
        username: loginEmail.value.trim().split("@")[0] || "user",
      };
    }
    localStorage.setItem("sp_users", JSON.stringify(users));
    localStorage.setItem("sp_currentUser", emailKey);

    window.location.href = "/";
  } catch (err) {
    console.error(err);
    showError(loginEmail, "*Could not reach server. Try again.");
  }
}
