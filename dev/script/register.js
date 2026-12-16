document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".register-form");
  const password = document.getElementById("password");
  const confirmation = document.getElementById("confirmation");
  const message = document.getElementById("form-message");
  const submit = form.querySelector("input[type=submit]");

  function show(text, ok) {
    message.textContent = text;
    message.className = "form-message " + (ok ? "ok" : "error");
  }

  // Live check that both passwords match
  function checkMatch() {
    confirmation.setCustomValidity(
      confirmation.value && confirmation.value !== password.value ? "Passwords do not match." : ""
    );
  }
  password.addEventListener("input", checkMatch);
  confirmation.addEventListener("input", checkMatch);

  form.addEventListener("reset", () => {
    message.textContent = "";
    message.className = "form-message";
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    checkMatch();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    submit.disabled = true;
    show("Creating your account…", true);
    try {
      const result = await DevKitAuth.register({
        lastName: data.get("lastName"),
        firstName: data.get("firstName"),
        gender: data.get("gender") || "",
        age: data.get("age") || "",
        date: data.get("date") || "",
        role: form.elements.role.options[form.elements.role.selectedIndex].text,
        email: data.get("email"),
        password: password.value,
      });

      if (result.needsConfirmation) {
        form.reset();
        show("Almost there! We sent you an email: click the link inside to confirm your account, then log in.", true);
      } else if (result.loggedIn) {
        show("Welcome aboard! Taking you to the community…", true);
        setTimeout(() => (window.location.href = "index.html"), 1000);
      } else {
        show("Welcome aboard! Redirecting you to log in…", true);
        setTimeout(() => (window.location.href = "login.html?registered=1"), 1200);
      }
    } catch (err) {
      show(err.message, false);
    } finally {
      submit.disabled = false;
    }
  });
});
