/* =========================================================
   Ruchira Fashions — Customer Authentication (Supabase Auth)
   Supports:
   1. Sign Up                5. Forgot Password
   2. Login                  6. Password Reset (PASSWORD_RECOVERY)
   3. Email Verification     7. My Account (view/update profile)
   4. Email OTP              8. Logout

   SECURITY:
   - Uses ONLY the existing `window.ruchiraSupabase` client
     (Publishable Key only, never Secret Key).
   - Passwords are handled exclusively by Supabase Auth.
   - Zero passwords are stored in localStorage or public tables.
   ========================================================= */

(function () {
  const modal = document.getElementById("authModal");
  const closeBtn = document.getElementById("authModalClose");
  const openHeaderBtn = document.getElementById("headerAccountBtn");
  const openDrawerBtn = document.getElementById("drawerAccountBtn");
  const headerLabel = document.getElementById("headerAccountLabel");
  const drawerLabel = document.getElementById("drawerAccountLabel");

  const tabsWrap = document.getElementById("authTabs");
  const oauthWrap = document.getElementById("authOauthWrap");
  const googleBtn = document.getElementById("authGoogleBtn");
  const tabBtns = document.querySelectorAll("[data-auth-tab]");
  const viewEls = document.querySelectorAll("[data-auth-view]");
  const switchBtns = document.querySelectorAll("[data-auth-switch]");

  const titleEl = document.getElementById("authModalTitle");
  const subtitleEl = document.getElementById("authModalSubtitle");
  const alertEl = document.getElementById("authAlert");

  // Forms
  const loginForm = document.getElementById("authLoginForm");
  const signupForm = document.getElementById("authSignupForm");
  const verifyForm = document.getElementById("authVerifyForm");
  const otpSendForm = document.getElementById("authOtpSendForm");
  const otpVerifyForm = document.getElementById("authOtpVerifyForm");
  const forgotForm = document.getElementById("authForgotForm");
  const resetForm = document.getElementById("authResetForm");
  const accountForm = document.getElementById("authAccountForm");

  // Dynamic elements
  const verifyEmailText = document.getElementById("authVerifyEmailText");
  const verifyResendBtn = document.getElementById("authVerifyResendBtn");
  const successPrimary = document.getElementById("authSuccessPrimary");
  const successSecondary = document.getElementById("authSuccessSecondary");
  const successEmail = document.getElementById("authSuccessEmail");
  const successContinueBtn = document.getElementById("authSuccessContinueBtn");
  const successContinueLabel = document.getElementById("authSuccessContinueLabel");
  const successVerifyLinks = document.getElementById("authSuccessVerifyLinks");
  const successResendBtn = document.getElementById("authSuccessResendBtn");
  const otpEmailText = document.getElementById("authOtpEmailText");
  const otpResendBtn = document.getElementById("authOtpResendBtn");
  const otpChangeEmailBtn = document.getElementById("authOtpChangeEmailBtn");
  const accountAvatar = document.getElementById("authAccountAvatar");
  const accountName = document.getElementById("authAccountName");
  const accountEmail = document.getElementById("authAccountEmail");
  const accountBadge = document.getElementById("authAccountBadge");
  const accountVerifyBtn = document.getElementById("authAccountVerifyBtn");
  const accountChangePwBtn = document.getElementById("authAccountChangePwBtn");
  const logoutBtn = document.getElementById("authLogoutBtn");

  if (!modal) return;

  let currentUser = null;
  let activeView = "login";
  let pendingEmail = "";
  let isSubmittingSignup = false;
  let signupAutoSignedIn = false;
  let verifyCooldown = 0;
  let verifyTimer = null;
  let otpCooldown = 0;
  let otpTimer = null;

  const VIEW_META = {
    login: {
      title: "Welcome Back",
      subtitle: "Sign in to your Ruchira Fashions account using your email and password.",
      tabs: true,
      tab: "login"
    },
    signup: {
      title: "Create Account",
      subtitle: "Join Ruchira Fashions for a personalized boutique experience.",
      tabs: true,
      tab: "signup"
    },
    otp: {
      title: "Sign In with Email OTP",
      subtitle: "Receive a 6-digit verification code in your inbox — no password needed.",
      tabs: false
    },
    "signup-success": {
      title: "Account Created",
      subtitle: "Welcome to Ruchira Fashions.",
      tabs: false
    },
    "verify-email": {
      title: "Verify Your Email",
      subtitle: "Confirm your email address to activate your Ruchira Fashions account.",
      tabs: false
    },
    forgot: {
      title: "Forgot Password",
      subtitle: "Enter your registered email and we'll send a secure password reset link.",
      tabs: false
    },
    reset: {
      title: "Set New Password",
      subtitle: "Choose a strong new password (at least 8 characters) for your account.",
      tabs: false
    },
    account: {
      title: "My Account",
      subtitle: "Manage your Ruchira Fashions customer profile and sign-in security.",
      tabs: false
    }
  };

  function getClient() {
    return window.ruchiraSupabase || null;
  }

  function getRedirectUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(window.__ruchiraToastTimer);
    window.__ruchiraToastTimer = setTimeout(() => toast.classList.remove("show"), 3200);
  }

  function setAlert(message, type = "info") {
    if (!alertEl) return;
    if (!message) {
      alertEl.textContent = "";
      alertEl.className = "auth-alert";
      return;
    }
    alertEl.textContent = message;
    alertEl.className = `auth-alert show ${type}`;
  }

  function setBusy(form, busy, busyText) {
    const submitBtn = form?.querySelector('button[type="submit"]');
    if (!submitBtn) return;
    if (busy) {
      submitBtn.dataset.origLabel = submitBtn.innerHTML;
      submitBtn.disabled = true;
      submitBtn.textContent = busyText || "Please wait...";
    } else {
      submitBtn.disabled = false;
      if (submitBtn.dataset.origLabel) {
        submitBtn.innerHTML = submitBtn.dataset.origLabel;
      }
    }
  }

  function friendlyAuthError(err) {
    const msg = (err && err.message ? err.message : String(err || "")).trim();
    const lower = msg.toLowerCase();
    if (lower.includes("invalid login credentials")) {
      return "Incorrect email or password. Please check your details or use Forgot Password.";
    }
    if (lower.includes("email not confirmed")) {
      return "Please verify your email address before signing in. You can resend the link or enter your 6-digit code.";
    }
    if (lower.includes("user already registered") || lower.includes("already been registered")) {
      return "An account with this email already exists. Please sign in or reset your password.";
    }
    if (lower.includes("rate limit") || lower.includes("too many requests") || lower.includes("for security purposes")) {
      return "Too many email requests right now. Please wait a moment and try again.";
    }
    if (lower.includes("token has expired") || lower.includes("otp_expired") || lower.includes("invalid otp")) {
      return "That code is invalid or expired. Please request a fresh 6-digit code.";
    }
    if (lower.includes("password should be at least")) {
      return "Password must be at least 8 characters long.";
    }
    if (lower.includes("provider is not enabled") || lower.includes("unsupported provider")) {
      return "Google Sign-In is not enabled yet in Supabase. Enable the Google provider under Authentication → Providers in your Supabase dashboard.";
    }
    if (lower.includes("network") || lower.includes("failed to fetch")) {
      return "Network error. Please check your internet connection and try again.";
    }
    return msg || "Something went wrong. Please try again.";
  }

  function isValidEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  function getDisplayName(user) {
    if (!user) return "";
    const metaName = (user.user_metadata?.full_name || user.user_metadata?.name || "").trim();
    if (metaName) return metaName;
    const email = user.email || "";
    return email.includes("@") ? email.split("@")[0] : "Account";
  }

  function getInitials(user) {
    const name = getDisplayName(user);
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return (name.slice(0, 2) || "RF").toUpperCase();
  }

  function updateHeaderUI(user) {
    currentUser = user || null;
    const signedIn = Boolean(currentUser);
    const firstWord = signedIn ? getDisplayName(currentUser).split(/\s+/)[0] : "Sign Up";

    if (openHeaderBtn) {
      openHeaderBtn.classList.toggle("signed-in", signedIn);
      openHeaderBtn.setAttribute("aria-label", signedIn ? "Open My Account" : "Sign up or sign in");
    }
    if (headerLabel) {
      headerLabel.textContent = signedIn ? firstWord : "Sign Up";
    }
    if (drawerLabel) {
      drawerLabel.textContent = signedIn ? `My Account (${firstWord})` : "Sign In / Register";
    }

    if (signedIn && accountAvatar && accountName && accountEmail && accountBadge) {
      const fullName = (currentUser.user_metadata?.full_name || "").trim() || getDisplayName(currentUser);
      const email = currentUser.email || "";
      const phone = (currentUser.user_metadata?.phone || "").trim();
      const verified = Boolean(currentUser.email_confirmed_at);

      accountAvatar.textContent = getInitials(currentUser);
      accountName.textContent = fullName;
      accountEmail.textContent = email;

      accountBadge.textContent = verified ? "Email Verified" : "Pending Verification";
      accountBadge.className = `auth-verify-pill ${verified ? "verified" : "pending"}`;

      const nameField = document.getElementById("authAccName");
      const phoneField = document.getElementById("authAccPhone");
      const emailField = document.getElementById("authAccEmail");
      if (nameField) nameField.value = currentUser.user_metadata?.full_name || "";
      if (phoneField) phoneField.value = phone;
      if (emailField) emailField.value = email;

      if (accountVerifyBtn) {
        accountVerifyBtn.style.display = verified ? "none" : "inline-flex";
      }
    }
  }

  function setView(viewName, options = {}) {
    const meta = VIEW_META[viewName] || VIEW_META.login;
    activeView = viewName;

    if (!options.keepAlert) setAlert("");
    if (titleEl) titleEl.textContent = meta.title;
    if (subtitleEl) subtitleEl.textContent = meta.subtitle;

    if (tabsWrap) {
      tabsWrap.style.display = meta.tabs ? "grid" : "none";
    }
    if (oauthWrap) {
      oauthWrap.style.display = meta.tabs ? "block" : "none";
    }
    tabBtns.forEach((btn) => {
      const isActive = btn.dataset.authTab === meta.tab;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    viewEls.forEach((el) => {
      el.classList.toggle("active", el.dataset.authView === viewName);
    });

    if (viewName === "verify-email" && verifyEmailText) {
      verifyEmailText.textContent = pendingEmail || currentUser?.email || "your email address";
    }
    if (viewName === "otp") {
      if (pendingEmail) {
        const otpEmailInput = document.getElementById("authOtpEmail");
        if (otpEmailInput && !otpEmailInput.value) otpEmailInput.value = pendingEmail;
      }
    }

    if (!getClient()) {
      setAlert(
        "Supabase authentication is not ready right now. Please check your connection or supabase-config.js.",
        "error"
      );
    }
  }

  function openModal(initialView) {
    const target = initialView || (currentUser ? "account" : "login");
    setView(target);
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    // Focus first visible enabled input for smooth UX
    setTimeout(() => {
      const firstInput = modal.querySelector(
        `.auth-view.active input:not([readonly]):not([type="hidden"])`
      );
      if (firstInput && window.innerWidth > 600) firstInput.focus();
    }, 100);
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function startCooldown(type, seconds) {
    if (type === "verify") {
      clearInterval(verifyTimer);
      verifyCooldown = seconds;
      if (verifyResendBtn) {
        verifyResendBtn.disabled = true;
        verifyResendBtn.textContent = `Resend email (${verifyCooldown}s)`;
      }
      if (successResendBtn) {
        successResendBtn.disabled = true;
        successResendBtn.textContent = `Resend email (${verifyCooldown}s)`;
      }
      verifyTimer = setInterval(() => {
        verifyCooldown -= 1;
        if (verifyCooldown <= 0) {
          clearInterval(verifyTimer);
          if (verifyResendBtn) {
            verifyResendBtn.disabled = false;
            verifyResendBtn.textContent = "Resend verification email";
          }
          if (successResendBtn) {
            successResendBtn.disabled = false;
            successResendBtn.textContent = "Resend email";
          }
        } else {
          if (verifyResendBtn) verifyResendBtn.textContent = `Resend email (${verifyCooldown}s)`;
          if (successResendBtn) successResendBtn.textContent = `Resend email (${verifyCooldown}s)`;
        }
      }, 1000);
    } else if (type === "otp") {
      clearInterval(otpTimer);
      otpCooldown = seconds;
      if (otpResendBtn) {
        otpResendBtn.disabled = true;
        otpResendBtn.textContent = `Resend code (${otpCooldown}s)`;
      }
      otpTimer = setInterval(() => {
        otpCooldown -= 1;
        if (otpCooldown <= 0) {
          clearInterval(otpTimer);
          if (otpResendBtn) {
            otpResendBtn.disabled = false;
            otpResendBtn.textContent = "Resend code";
          }
        } else if (otpResendBtn) {
          otpResendBtn.textContent = `Resend code (${otpCooldown}s)`;
        }
      }, 1000);
    }
  }

  /* ---------------- Open / Close & Navigation ---------------- */
  openHeaderBtn?.addEventListener("click", () => openModal(currentUser ? "account" : "signup"));

  openDrawerBtn?.addEventListener("click", () => {
    const closeMenuBtn = document.getElementById("menuClose");
    closeMenuBtn?.click();
    setTimeout(() => openModal(), 120);
  });

  closeBtn?.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      setView(btn.dataset.authTab);
    });
  });

  switchBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.authSwitch;
      if (target) setView(target);
    });
  });

  // Password visibility toggles
  modal.querySelectorAll("[data-pw-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const input = document.getElementById(btn.dataset.pwToggle);
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
      btn.setAttribute("aria-pressed", String(show));
    });
  });

  // Numeric-only helper for OTP inputs
  modal.querySelectorAll(".auth-otp-input").forEach((input) => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(0, 6);
    });
  });

  /* ---------------- Google OAuth ---------------- */
  googleBtn?.addEventListener("click", async () => {
    const client = getClient();
    if (!client) return setAlert("Authentication service is unavailable right now.", "error");

    const origHtml = googleBtn.innerHTML;
    googleBtn.disabled = true;
    googleBtn.textContent = "Redirecting to Google...";
    setAlert("");

    try {
      const { error } = await client.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: getRedirectUrl(),
          queryParams: {
            prompt: "select_account"
          }
        }
      });
      if (error) throw error;
    } catch (err) {
      googleBtn.disabled = false;
      googleBtn.innerHTML = origHtml;
      setAlert(friendlyAuthError(err), "error");
    }
  });

  /* ---------------- 1. Login ---------------- */
  loginForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const client = getClient();
    if (!client) return setAlert("Authentication service is unavailable right now.", "error");

    const email = (document.getElementById("authLoginEmail")?.value || "").trim().toLowerCase();
    const password = document.getElementById("authLoginPassword")?.value || "";

    if (!isValidEmail(email)) return setAlert("Please enter a valid email address.", "error");
    if (!password) return setAlert("Please enter your password.", "error");

    pendingEmail = email;
    setAlert("");
    setBusy(loginForm, true, "Signing in...");

    try {
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error) {
        if (error.message?.toLowerCase().includes("email not confirmed")) {
          setView("verify-email", { keepAlert: true });
          setAlert("Your email is not verified yet. Check your inbox or resend the verification email below.", "info");
          return;
        }
        throw error;
      }

      updateHeaderUI(data.user);
      loginForm.reset();
      setView("account", { keepAlert: true });
      setAlert(`Welcome back, ${getDisplayName(data.user)}!`, "success");
      showToast("Signed in to Ruchira Fashions");
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    } finally {
      setBusy(loginForm, false);
    }
  });

  /* ---------------- 2. Sign Up ---------------- */
  function showSignupSuccess(email, autoSignedIn) {
    signupAutoSignedIn = Boolean(autoSignedIn);
    if (successPrimary) {
      successPrimary.textContent = "Your Ruchira Fashions account has been created successfully!";
    }
    if (successSecondary) {
      successSecondary.textContent = autoSignedIn
        ? "Your account is active and you are now signed in to Ruchira Fashions."
        : "Please check your email and verify your email address before logging in.";
    }
    if (successEmail) {
      successEmail.textContent = email || "";
    }
    if (successContinueLabel) {
      successContinueLabel.textContent = autoSignedIn ? "Go to My Account" : "Continue to Login";
    }
    if (successVerifyLinks) {
      successVerifyLinks.style.display = autoSignedIn ? "none" : "flex";
    }
    setView("signup-success");
  }

  successContinueBtn?.addEventListener("click", () => {
    if (signupAutoSignedIn && currentUser) {
      setView("account");
    } else {
      const loginEmailInput = document.getElementById("authLoginEmail");
      if (loginEmailInput && pendingEmail) {
        loginEmailInput.value = pendingEmail;
      }
      setView("login");
    }
  });

  successResendBtn?.addEventListener("click", () => {
    verifyResendBtn?.click();
  });

  signupForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (isSubmittingSignup) return;

    const client = getClient();
    if (!client) return setAlert("Authentication service is unavailable right now.", "error");

    const fullName = (document.getElementById("authSignupName")?.value || "").trim();
    const phone = (document.getElementById("authSignupPhone")?.value || "").trim();
    const email = (document.getElementById("authSignupEmail")?.value || "").trim().toLowerCase();
    const password = document.getElementById("authSignupPassword")?.value || "";
    const confirmPassword = document.getElementById("authSignupConfirm")?.value || "";

    if (fullName.length < 2) return setAlert("Please enter your full name.", "error");
    if (!isValidEmail(email)) return setAlert("Please enter a valid email address.", "error");
    if (password.length < 8) return setAlert("Password must be at least 8 characters long.", "error");
    if (password !== confirmPassword) return setAlert("Passwords do not match.", "error");

    isSubmittingSignup = true;
    pendingEmail = email;
    setAlert("");
    setBusy(signupForm, true, "Creating account...");

    try {
      const { data, error } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: getRedirectUrl(),
          data: {
            full_name: fullName,
            phone
          }
        }
      });

      if (error) throw error;

      // Supabase returns empty identities when the email is already registered (anti-enumeration)
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setAlert("An account with this email already exists. Please sign in or reset your password.", "info");
        return;
      }

      signupForm.reset();

      if (data.session && data.user) {
        updateHeaderUI(data.user);
        showSignupSuccess(email, true);
        showToast("Your Ruchira Fashions account has been created!");
      } else {
        showSignupSuccess(email, false);
        showToast("Account created — please verify your email.");
        startCooldown("verify", 60);
      }
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    } finally {
      isSubmittingSignup = false;
      setBusy(signupForm, false);
    }
  });

  /* ---------------- 3. Email Verification ---------------- */
  verifyForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const client = getClient();
    if (!client) return setAlert("Authentication service is unavailable right now.", "error");

    const email = (pendingEmail || currentUser?.email || "").trim().toLowerCase();
    const token = (document.getElementById("authVerifyCode")?.value || "").trim();

    if (!isValidEmail(email)) return setAlert("Please enter your email on the Sign Up or Login screen first.", "error");
    if (!/^\d{6}$/.test(token)) return setAlert("Please enter the 6-digit verification code from your email.", "error");

    setAlert("");
    setBusy(verifyForm, true, "Verifying...");

    try {
      const { data, error } = await client.auth.verifyOtp({
        email,
        token,
        type: "signup"
      });
      if (error) throw error;

      verifyForm.reset();
      updateHeaderUI(data.user);
      setView("account", { keepAlert: true });
      setAlert("Email verified! Welcome to Ruchira Fashions.", "success");
      showToast("Email verified successfully");
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    } finally {
      setBusy(verifyForm, false);
    }
  });

  verifyResendBtn?.addEventListener("click", async () => {
    const client = getClient();
    if (!client || verifyCooldown > 0) return;

    const email = (pendingEmail || currentUser?.email || "").trim().toLowerCase();
    if (!isValidEmail(email)) {
      setAlert("Please sign up or enter your email on the Login tab first.", "error");
      return;
    }

    try {
      const { error } = await client.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: getRedirectUrl() }
      });
      if (error) throw error;
      setAlert("A fresh verification email has been sent. Please check your inbox and spam folder.", "success");
      startCooldown("verify", 60);
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    }
  });

  /* ---------------- 4. Email OTP Verification ---------------- */
  otpSendForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const client = getClient();
    if (!client) return setAlert("Authentication service is unavailable right now.", "error");

    const email = (document.getElementById("authOtpEmail")?.value || "").trim().toLowerCase();
    if (!isValidEmail(email)) return setAlert("Please enter a valid email address.", "error");

    pendingEmail = email;
    setAlert("");
    setBusy(otpSendForm, true, "Sending code...");

    try {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: getRedirectUrl()
        }
      });
      if (error) throw error;

      if (otpEmailText) otpEmailText.textContent = email;
      otpSendForm.classList.add("auth-step-hidden");
      otpVerifyForm?.classList.remove("auth-step-hidden");
      setAlert("We sent a 6-digit code (or sign-in link) to your email. Check your inbox and spam folder.", "success");
      startCooldown("otp", 60);
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    } finally {
      setBusy(otpSendForm, false);
    }
  });

  otpVerifyForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const client = getClient();
    if (!client) return setAlert("Authentication service is unavailable right now.", "error");

    const email = (pendingEmail || document.getElementById("authOtpEmail")?.value || "").trim().toLowerCase();
    const token = (document.getElementById("authOtpCode")?.value || "").trim();

    if (!isValidEmail(email)) return setAlert("Please enter your email address first.", "error");
    if (!/^\d{6}$/.test(token)) return setAlert("Please enter the 6-digit code sent to your email.", "error");

    setAlert("");
    setBusy(otpVerifyForm, true, "Verifying code...");

    try {
      const { data, error } = await client.auth.verifyOtp({
        email,
        token,
        type: "email"
      });
      if (error) throw error;

      otpVerifyForm.reset();
      otpVerifyForm.classList.add("auth-step-hidden");
      otpSendForm?.classList.remove("auth-step-hidden");
      updateHeaderUI(data.user);
      setView("account", { keepAlert: true });
      setAlert("Signed in with Email OTP!", "success");
      showToast("Signed in to Ruchira Fashions");
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    } finally {
      setBusy(otpVerifyForm, false);
    }
  });

  otpResendBtn?.addEventListener("click", async () => {
    const client = getClient();
    if (!client || otpCooldown > 0) return;

    const email = (pendingEmail || "").trim().toLowerCase();
    if (!isValidEmail(email)) return;

    try {
      const { error } = await client.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: getRedirectUrl()
        }
      });
      if (error) throw error;
      setAlert("A new 6-digit code has been sent to your email.", "success");
      startCooldown("otp", 60);
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    }
  });

  otpChangeEmailBtn?.addEventListener("click", () => {
    otpVerifyForm?.classList.add("auth-step-hidden");
    otpSendForm?.classList.remove("auth-step-hidden");
    setAlert("");
  });

  /* ---------------- 5. Forgot Password ---------------- */
  forgotForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const client = getClient();
    if (!client) return setAlert("Authentication service is unavailable right now.", "error");

    const email = (document.getElementById("authForgotEmail")?.value || "").trim().toLowerCase();
    if (!isValidEmail(email)) return setAlert("Please enter a valid email address.", "error");

    pendingEmail = email;
    setAlert("");
    setBusy(forgotForm, true, "Sending reset link...");

    try {
      const { error } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: getRedirectUrl()
      });
      if (error) throw error;

      forgotForm.reset();
      setAlert(
        "If an account exists for that email, a password reset link has been sent. Please check your inbox and spam folder.",
        "success"
      );
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    } finally {
      setBusy(forgotForm, false);
    }
  });

  /* ---------------- 6. Password Reset ---------------- */
  resetForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const client = getClient();
    if (!client) return setAlert("Authentication service is unavailable right now.", "error");

    const newPassword = document.getElementById("authResetPassword")?.value || "";
    const confirmPassword = document.getElementById("authResetConfirm")?.value || "";

    if (newPassword.length < 8) return setAlert("New password must be at least 8 characters long.", "error");
    if (newPassword !== confirmPassword) return setAlert("Passwords do not match.", "error");

    setAlert("");
    setBusy(resetForm, true, "Updating password...");

    try {
      const { data, error } = await client.auth.updateUser({ password: newPassword });
      if (error) throw error;

      resetForm.reset();
      updateHeaderUI(data.user);
      // Clean recovery hash tokens from URL after successful reset
      if (window.location.hash.includes("access_token") || window.location.hash.includes("type=recovery")) {
        history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      setView("account", { keepAlert: true });
      setAlert("Your password has been updated securely.", "success");
      showToast("Password updated");
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    } finally {
      setBusy(resetForm, false);
    }
  });

  /* ---------------- 7. My Account (Profile Update) ---------------- */
  accountForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const client = getClient();
    if (!client || !currentUser) return setAlert("Please sign in to update your profile.", "error");

    const fullName = (document.getElementById("authAccName")?.value || "").trim();
    const phone = (document.getElementById("authAccPhone")?.value || "").trim();

    if (fullName.length < 2) return setAlert("Please enter your full name.", "error");

    setAlert("");
    setBusy(accountForm, true, "Saving...");

    try {
      const { data, error } = await client.auth.updateUser({
        data: {
          full_name: fullName,
          phone
        }
      });
      if (error) throw error;

      updateHeaderUI(data.user);
      setAlert("Profile saved successfully.", "success");
      showToast("Account details updated");
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    } finally {
      setBusy(accountForm, false);
    }
  });

  accountVerifyBtn?.addEventListener("click", () => {
    pendingEmail = currentUser?.email || "";
    setView("verify-email");
  });

  accountChangePwBtn?.addEventListener("click", () => {
    setView("reset");
  });

  /* ---------------- 8. Logout ---------------- */
  logoutBtn?.addEventListener("click", async () => {
    const client = getClient();
    if (!client) return;

    logoutBtn.disabled = true;
    logoutBtn.textContent = "Signing out...";

    try {
      const { error } = await client.auth.signOut();
      if (error) throw error;

      updateHeaderUI(null);
      pendingEmail = "";
      closeModal();
      showToast("You have been signed out.");
    } catch (err) {
      setAlert(friendlyAuthError(err), "error");
    } finally {
      logoutBtn.disabled = false;
      logoutBtn.textContent = "Log Out";
    }
  });

  /* ---------------- Session Bootstrap & Auth Listener ---------------- */
  async function initAuth() {
    const client = getClient();
    if (!client) {
      updateHeaderUI(null);
      return;
    }

    try {
      const { data } = await client.auth.getSession();
      updateHeaderUI(data?.session?.user || null);
    } catch {
      updateHeaderUI(null);
    }

    client.auth.onAuthStateChange((event, session) => {
      updateHeaderUI(session?.user || null);

      if (event === "PASSWORD_RECOVERY") {
        openModal("reset");
        setAlert("Reset link verified! Please enter your new password below.", "info");
      } else if (event === "SIGNED_IN" && session?.user) {
        // Clean OAuth or email verification tokens from the URL bar after session exchange
        if (window.location.hash.includes("type=signup")) {
          history.replaceState(null, "", window.location.pathname + window.location.search);
          openModal("account");
          setAlert("Email verified! Welcome to Ruchira Fashions.", "success");
          showToast("Email verified successfully");
        } else if (
          window.location.hash.includes("access_token") ||
          window.location.search.includes("code=")
        ) {
          history.replaceState(null, "", window.location.pathname);
          showToast(`Welcome, ${getDisplayName(session.user)}!`);
        }
      } else if (event === "SIGNED_OUT") {
        if (activeView === "account" && modal.classList.contains("open")) {
          setView("login");
        }
      }
    });
  }

  // Expose minimal safe helper for future checkout / account integrations
  window.ruchiraAuth = {
    open: openModal,
    close: closeModal,
    getUser: () => currentUser
  };

  initAuth();
})();
