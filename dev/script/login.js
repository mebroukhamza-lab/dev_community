document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".auth-keys");
  const message = document.getElementById("form-message");

  function show(text, ok) {
    message.textContent = text;
    message.className = "form-message " + (ok ? "ok" : "error");
  }

  if (new URLSearchParams(location.search).has("registered")) {
    show("Account created. You can log in now.", true);
  }

  form.addEventListener("reset", () => {
    message.textContent = "";
    message.className = "form-message";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    try {
      const user = await DevKitAuth.login(form.email.value, form.password.value);
      show(`Welcome back, ${user.firstName}!`, true);
      setTimeout(() => {
        window.location.href = "index.html";
      }, 800);
    } catch (err) {
      show(err.message, false);
    }
  });
});
