document.addEventListener("DOMContentLoaded", async () => {
  const form = document.querySelector(".auth-keys");
  const message = document.getElementById("form-message");
  const submit = form.querySelector("input[type=submit]");

  function show(text, ok) {
    message.textContent = text;
    message.className = "form-message " + (ok ? "ok" : "error");
  }

  const params = new URLSearchParams(location.search);
  if (params.has("registered")) show("Account created. You can log in now.", true);

  form.addEventListener("reset", () => {
    message.textContent = "";
    message.className = "form-message";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    submit.disabled = true;
    try {
      const session = await DevKitAuth.login(form.elements.email.value, form.elements.password.value);
      show(`Welcome back, ${session ? session.firstName : "coder"}!`, true);
      setTimeout(() => (window.location.href = "index.html"), 700);
    } catch (err) {
      show(err.message, false);
    } finally {
      submit.disabled = false;
    }
  });

  // Coming back from the confirmation email logs you in automatically
  try {
    await DevKitData.ready;
    if (params.has("confirmed") && DevKitAuth.current()) {
      show("Email confirmed, welcome! Taking you to the community…", true);
      setTimeout(() => (window.location.href = "index.html"), 1000);
    } else if (params.has("confirmed")) {
      show("Email confirmed. You can log in now.", true);
    }
  } catch (err) {
    show("Could not reach the server: " + err.message, false);
  }
});
