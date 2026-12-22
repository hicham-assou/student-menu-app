/*
 * Page « Nouveau mot de passe » ouverte depuis l'e-mail Supabase.
 *
 * Lien attendu : reset-password.html#token_hash=XXXX
 *  - Le jeton est après le « # » : il n'est jamais envoyé au serveur web.
 *  - Il n'est utilisé qu'à la validation du formulaire. Les messageries qui
 *    ouvrent les liens à l'avance pour les analyser ne peuvent donc pas le
 *    consommer à la place de l'utilisateur.
 *
 * La clé ci-dessous est la clé publique (« anon ») du projet, la même que
 * dans l'app. Ne JAMAIS mettre la clé « service_role » ici.
 */
(function () {
  "use strict";

  var API = "https://atgnaxwzmgtubvfqxahk.supabase.co/auth/v1";
  var ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImF0Z25heHd6bWd0dWJ2ZnF4YWhrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE1NDkxNTgsImV4cCI6MjA2NzEyNTE1OH0.a9VJvmWD4D9SPsOzaPfxctaNmXnz1QnmOlD2z2irHAw";

  // Mêmes règles que l'inscription (app/auth/signup.tsx)
  var RULES = {
    length: function (p) { return p.length >= 8; },
    upper: function (p) { return /[A-Z]/.test(p); },
    lower: function (p) { return /[a-z]/.test(p); },
    digit: function (p) { return /[0-9]/.test(p); },
    special: function (p) { return /[!@#$%^&*(),.?":{}|<>_-]/.test(p); }
  };

  var $ = function (id) { return document.getElementById(id); };
  var form = $("form");
  var password = $("password");
  var confirmInput = $("confirm");
  var errorBox = $("error");
  var submit = $("submit");

  var tokenHash = new URLSearchParams(location.hash.slice(1)).get("token_hash");
  // Obtenu en échange du jeton (à usage unique). Gardé en mémoire seulement,
  // pour pouvoir réessayer si Supabase refuse le mot de passe choisi.
  var accessToken = null;

  function show(name) {
    ["form", "success", "expired"].forEach(function (v) { $("view-" + v).hidden = v !== name; });
    if (name !== "form") {
      // Le jeton ne sert plus : on le retire de la barre d'adresse et de l'historique
      history.replaceState(null, "", location.pathname);
      $("view-" + name).focus();
    }
  }

  function setError(message, input) {
    errorBox.textContent = message || "";
    errorBox.hidden = !message;
    [password, confirmInput].forEach(function (el) {
      if (message && el === input) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
    });
    if (message && input) input.focus();
  }

  function setBusy(busy) {
    submit.disabled = busy;
    submit.textContent = busy ? "Enregistrement…" : "Enregistrer le mot de passe";
  }

  function call(method, path, body, token) {
    var headers = { apikey: ANON_KEY, "Content-Type": "application/json" };
    if (token) headers.Authorization = "Bearer " + token;
    return fetch(API + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (data) {
        return { ok: res.ok, status: res.status, data: data, code: data.error_code || data.code || "" };
      });
    });
  }

  function passes(p) {
    return Object.keys(RULES).every(function (k) { return RULES[k](p); });
  }

  password.addEventListener("input", function () {
    Object.keys(RULES).forEach(function (k) {
      document.querySelector('[data-rule="' + k + '"]').classList.toggle("ok", RULES[k](password.value));
    });
  });

  document.querySelectorAll(".eye").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var input = $(btn.dataset.for);
      var visible = input.type === "password";
      input.type = visible ? "text" : "password";
      btn.textContent = visible ? "Masquer" : "Afficher";
      btn.setAttribute("aria-pressed", String(visible));
    });
  });

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (submit.disabled) return;
    setError("");

    if (!passes(password.value)) {
      return setError("Il manque encore quelque chose à ton mot de passe : regarde les critères.", password);
    }
    if (password.value !== confirmInput.value) {
      return setError("Les deux mots de passe ne sont pas identiques.", confirmInput);
    }

    setBusy(true);
    try {
      if (!accessToken) {
        var verified = await call("POST", "/verify", { type: "recovery", token_hash: tokenHash });
        if (verified.status === 429) {
          return setError("Trop d'essais d'un coup. Attends une minute, puis réessaie.");
        }
        if (verified.status >= 500) throw new Error("server");
        if (!verified.ok || !verified.data.access_token) return show("expired");
        accessToken = verified.data.access_token;
      }

      var updated = await call("PUT", "/user", { password: password.value }, accessToken);
      if (!updated.ok) {
        if (updated.code === "same_password") {
          return setError("C'est déjà ton mot de passe actuel. Choisis-en un différent.", password);
        }
        if (updated.code === "weak_password") {
          return setError("Ce mot de passe est trop facile à deviner. Choisis-en un autre.", password);
        }
        if (updated.status === 401 || updated.status === 403) return show("expired");
        throw new Error("server");
      }

      // Déconnecte tous les appareils. Le mot de passe est déjà changé : un échec ici n'est pas bloquant.
      var signedOut = await call("POST", "/logout?scope=global", null, accessToken).catch(function () { return {}; });
      $("signed-out").hidden = !signedOut.ok;
      accessToken = null;
      show("success");
    } catch (err) {
      setError("Impossible de joindre Stud'Table. Vérifie ta connexion et réessaie.");
    } finally {
      setBusy(false);
    }
  });

  // Nouveau lien ouvert dans le même onglet : seul le « # » change, on recharge la page
  window.addEventListener("hashchange", function () { location.reload(); });

  show(tokenHash ? "form" : "expired");
})();
