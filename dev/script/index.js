// window.onload = function () {
//   window.alert("test JS");
//   //   document.write("Hello");
//   console.log("yooooooooooooooo");
//   console.error("nah man");
// }; j

// Wait until the page is fully loaded
document.addEventListener("DOMContentLoaded", () => {
  // ===============================
  // Welcome message
  // ===============================
  console.log("Welcome to Developers Online Community!");

  // ===============================
  // Blinking cursor
  // ===============================
  const cursor = document.querySelector(".cursor");

  // setInterval(() => {
  //   cursor.style.visibility =
  //     cursor.style.visibility === "hidden" ? "visible" : "hidden";
  // }, 500);

  // ===============================
  // Search topics
  // ===============================
  const search = document.getElementById("search");
  const cards = document.querySelectorAll(".topic-card");

  search.addEventListener("keyup", () => {
    const value = search.value.toLowerCase();

    cards.forEach((card) => {
      if (card.textContent.toLowerCase().includes(value)) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });

  // ===============================
  // File upload
  // ===============================
  const upload = document.getElementById("collab");

  upload.addEventListener("change", () => {
    if (upload.files.length > 0) {
      alert("CV uploaded successfully!\nFile: " + upload.files[0].name);
    }
  });

  // ===============================
  // Navigation effect
  // ===============================
  const navItems = document.querySelectorAll(".nav-links li");

  navItems.forEach((item) => {
    item.addEventListener("click", () => {
      navItems.forEach((li) => li.classList.remove("active"));

      item.classList.add("active");
    });
  });

  // ===============================
  // Topic cards
  // ===============================
  cards.forEach((card) => {
    card.style.cursor = "pointer";

    card.addEventListener("click", () => {
      alert("You selected: " + card.textContent);
    });

    card.addEventListener("mouseenter", () => {
      card.style.transform = "scale(1.05)";
      card.style.transition = "0.3s";
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "scale(1)";
    });
  });

  // ===============================
  // Footer year
  // ===============================
  const footer = document.querySelector(".site-footer h3");
  footer.innerHTML = `Coders Online Community &copy; ${new Date().getFullYear()}`;
  setInterval(() => {
    footer.style.visibility =
      footer.style.visibility === "hidden" ? "visible" : "hidden";
  }, 600);
});
