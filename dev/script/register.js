document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector(".register-form");
  const password = document.getElementById("password");
  const confirmation = document.getElementById("confirmation");
  const message = document.getElementById("form-message");

  function show(text, ok) {
    message.textContent = text;
    message.className = "form-message " + (ok ? "ok" : "error");
  }

  // Live check that both passwords match
  function checkMatch() {
    confirmation.setCustomValidity(
      confirmation.value && confirmation.value !== password.value
        ? "Passwords do not match."
        : ""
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
    try {
      await DevKitAuth.register({
        lastName: data.get("lastName").trim(),
        firstName: data.get("firstName").trim(),
        gender: data.get("gender") || "",
        age: data.get("age") || "",
        date: data.get("date") || "",
        role: form.role.options[form.role.selectedIndex].text,
        email: data.get("email"),
        password: password.value,
      });
      show("Welcome aboard! Redirecting you to log in…", true);
      setTimeout(() => {
        window.location.href = "login.html?registered=1";
      }, 1200);
    } catch (err) {
      show(err.message, false);
    }
  });
});
