// =========================
// TRANSLATIONS (future use)
// =========================
const translations = {
  ka: {},
  en: {},
  ru: {}
};

// =============================
// LANGUAGE SWITCHER
// =============================
function setLanguage(lang) {
  document.querySelectorAll("[data-i18n]").forEach(el => {
    const key = el.getAttribute("data-i18n");
    if (translations[lang] && translations[lang][key]) {
      el.innerHTML = translations[lang][key];
    }
  });

  localStorage.setItem("site-language", lang);

  const langBtn = document.querySelector(".lang-btn");
  if (langBtn) langBtn.textContent = lang.toUpperCase() + " ▾";
}

document.addEventListener("DOMContentLoaded", () => {
  setLanguage(localStorage.getItem("site-language") || "ka");

  const langBtn = document.querySelector(".lang-btn");
  const langList = document.querySelector(".lang-list");
  const langDropdown = document.querySelector(".lang-dropdown");

  if (langBtn && langList && langDropdown) {
    langBtn.addEventListener("click", () => {
      langList.classList.toggle("show");
    });

    langList.querySelectorAll("li").forEach(li => {
      li.addEventListener("click", () => {
        setLanguage(li.dataset.lang);
        langList.classList.remove("show");
      });
    });

    document.addEventListener("click", e => {
      if (!langDropdown.contains(e.target)) {
        langList.classList.remove("show");
      }
    });
  }

  // =============================
  // MOBILE BURGER MENU
  // =============================
  const burger = document.querySelector(".burger");
  const nav = document.querySelector(".header-nav");

  if (burger && nav) {
    burger.addEventListener("click", () => {
      burger.classList.toggle("is-open");
      nav.classList.toggle("is-open");
      document.body.classList.toggle("nav-open");
    });

    nav.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        burger.classList.remove("is-open");
        nav.classList.remove("is-open");
        document.body.classList.remove("nav-open");
      });
    });
  }
});

// =============================
// HEADER SCROLL EFFECT
// =============================
window.addEventListener("scroll", () => {
  const header = document.querySelector(".glass-header");
  if (!header) return;

  if (window.scrollY > 80) header.classList.add("scrolled");
  else header.classList.remove("scrolled");
});

// =============================
// FULL IMAGE VIEWER
// =============================
document.addEventListener("DOMContentLoaded", () => {
  const images = document.querySelectorAll('.item-card img');
  const viewer = document.getElementById('img-viewer');
  const viewerImg = document.getElementById('viewer-img');
  const closeBtn = document.querySelector('.close-btn');

  if (images.length > 0 && viewer && viewerImg && closeBtn) {
    images.forEach(img => {
      img.addEventListener('click', () => {
        viewer.style.display = 'flex';
        viewerImg.src = img.src;
      });
    });

    closeBtn.addEventListener('click', () => {
      viewer.style.display = 'none';
    });
  }
});

// =============================
// SAVE ITEM (Sell Page)
// =============================
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("sellForm");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    let name = document.getElementById("itemName").value.trim();
    let price = document.getElementById("itemPrice").value.trim();
    let desc = document.getElementById("itemDesc").value.trim();
    let imageFile = document.getElementById("itemImage").files[0];

    if (!name || !price || !imageFile) {
      alert("გთხოვთ შეავსოთ ყველა ველი და ატვირთოთ ფოტო!");
      return;
    }

    const currentUser = JSON.parse(localStorage.getItem("currentUser"));
    if (!currentUser) {
      alert("გთხოვთ პირველ რიგში შეხვიდეთ სისტემაში!");
      window.location.href = "login.html";
      return;
    }

    let reader = new FileReader();

    reader.onload = function (event) {
      let base64Image = event.target.result;

      let item = {
        name: name,
        price: price,
        desc: desc,
        image: base64Image,
        owner: currentUser.email
      };

      let items = JSON.parse(localStorage.getItem("shopItems")) || [];
      items.push(item);

      localStorage.setItem("shopItems", JSON.stringify(items));

      document.getElementById("successMsg").style.display = "block";

      setTimeout(() => {
        window.location.href = "items.html";
      }, 600);
    };

    reader.readAsDataURL(imageFile);
  });
});

// ==============================
// REGISTER — SEND CODE
// ==============================
let generatedCode = null;
let tempUser = {};

document.addEventListener("DOMContentLoaded", () => {
  const regForm = document.getElementById("registerForm");

  if (regForm) {
    regForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const fullname = document.getElementById("fullname").value;
      const email = document.getElementById("email").value;
      const pass = document.getElementById("password").value;
      const pass2 = document.getElementById("password2").value;
      const msg = document.getElementById("statusMsg");

      if (pass !== pass2) {
        msg.textContent = "პაროლები არ ემთხვევა!";
        msg.style.color = "red";
        return;
      }

      generatedCode = Math.floor(100000 + Math.random() * 900000);

      tempUser = { fullname, email, pass };

      emailjs
        .send("service_xrqyj0q", "template_kjo4szl", {
          name: fullname,
          email: email,
          code: generatedCode
        })
        .then(() => {
          msg.textContent = "კოდი გაიგზავნა Email-ზე!";
          msg.style.color = "lightgreen";

          setTimeout(() => {
            localStorage.setItem("tempUser", JSON.stringify(tempUser));
            localStorage.setItem("verifyCode", generatedCode);
            window.location.href = "verify.html";
          }, 1500);
        })
        .catch(err => {
          msg.textContent = "შეცდომა! კოდი ვერ გაიგზავნა.";
          msg.style.color = "red";
        });
    });
  }

  // ==============================
  // VERIFY PAGE
  // ==============================
  const verifyForm = document.getElementById("verifyForm");

  if (verifyForm) {
    verifyForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const inputCode = document.getElementById("verifyCode").value.trim();
      const msg = document.getElementById("statusMsg");
      const savedCode = localStorage.getItem("verifyCode");
      const savedUser = JSON.parse(localStorage.getItem("tempUser"));

      if (inputCode === savedCode) {
        let users = JSON.parse(localStorage.getItem("users")) || [];
        users.push(savedUser);
        localStorage.setItem("users", JSON.stringify(users));

        msg.textContent = "წარმატებით დადასტურდა!";
        msg.style.color = "lightgreen";

        setTimeout(() => {
          window.location.href = "index.html";
        }, 1500);
      } else {
        msg.textContent = "კოდი არასწორია!";
        msg.style.color = "red";
      }
    });
  }
});

// ==============================
// LOGIN SYSTEM
// ==============================
document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");

  if (!loginForm) return;

  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();
    const msg = document.getElementById("statusMsg");

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let foundUser = users.find(u => u.email === email && u.pass === password);

    if (foundUser) {
      msg.textContent = "შესვლა წარმატებულია!";
      msg.style.color = "lightgreen";

      localStorage.setItem("currentUser", JSON.stringify(foundUser));

      setTimeout(() => {
        window.location.href = "index.html";
      }, 1200);
    } else {
      msg.textContent = "Email ან პაროლი არასწორია!";
      msg.style.color = "red";
    }
  });
});

// ==============================
// USER PANEL + PROFILE REDIRECT
// ==============================
document.addEventListener("DOMContentLoaded", () => {
  const user = JSON.parse(localStorage.getItem("currentUser"));
  const userPanel = document.getElementById("userPanel");
  const loginBtn = document.querySelector(".login-btn");
  const registerBtn = document.querySelector(".register-btn");
  const usernameSpan = document.getElementById("username");

  if (user && user.fullname) {
    if (loginBtn) loginBtn.style.display = "none";
    if (registerBtn) registerBtn.style.display = "none";

    if (userPanel) userPanel.style.display = "inline-block";

    if (usernameSpan) {
      usernameSpan.textContent = user.fullname;
      usernameSpan.style.cursor = "pointer";

      usernameSpan.addEventListener("click", () => {
        window.location.href = "profile.html";
      });
    }
  } else {
    if (userPanel) userPanel.style.display = "none";
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("currentUser");
      window.location.reload();
    });
  }
});

// ==============================
// FIXED WORKING DELETE ITEM
// ==============================
document.addEventListener("DOMContentLoaded", () => {

  const user = JSON.parse(localStorage.getItem("currentUser"));
  const itemsContainer = document.getElementById("myItems");

  if (!itemsContainer || !user) return;

  let allItems = JSON.parse(localStorage.getItem("shopItems")) || [];

  let myItems = allItems.filter(item => item.owner === user.email);

  itemsContainer.innerHTML = "";

  myItems.forEach((item, index) => {
    const realIndex = allItems.indexOf(item);

    const itemDiv = document.createElement("div");
    itemDiv.classList.add("my-item-box");

    itemDiv.innerHTML = `
      <img src="${item.image}" class="my-item-img">
      <div class="my-item-info">
          <h3>${item.name}</h3>
          <p>ფასი: ${item.price} ₾</p>
      </div>

      <button class="delete-item-btn" data-id="${realIndex}">
          ❌ წაშლა
      </button>
    `;

    itemsContainer.appendChild(itemDiv);
  });

  // DELETE SYSTEM (WORKING 100%)
  document.querySelectorAll(".delete-item-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const index = Number(btn.dataset.id);

      allItems.splice(index, 1);

      localStorage.setItem("shopItems", JSON.stringify(allItems));
      alert("ნივთი წარმატებით წაიშალა!");
      window.location.reload();
    });
  });
});



// ==============================
// EDIT ITEM (PRICE, NAME, DESC)
// ==============================
document.addEventListener("DOMContentLoaded", () => {

    const user = JSON.parse(localStorage.getItem("currentUser"));
    const itemsContainer = document.getElementById("myItems");

    if (!itemsContainer || !user) return;

    let allItems = JSON.parse(localStorage.getItem("shopItems")) || [];
    let myItems = allItems.filter(item => item.owner === user.email);

    // ვაჩვენებთ ნივთებს
    itemsContainer.innerHTML = "";

    myItems.forEach((item, index) => {

        const realIndex = allItems.indexOf(item);

        const itemDiv = document.createElement("div");
        itemDiv.classList.add("my-item-box");

        itemDiv.innerHTML = `
            <img src="${item.image}" class="my-item-img">

            <div class="my-item-info">
                <h3>${item.name}</h3>
                <p>ფასი: ${item.price} ₾</p>
            </div>

            <div class="my-item-buttons">
                <button class="edit-item-btn" data-id="${realIndex}">✏ რედაქტირება</button>
                <button class="delete-item-btn" data-id="${realIndex}">❌ წაშლა</button>
            </div>
        `;

        itemsContainer.appendChild(itemDiv);
    });

    // ========== DELETE ==========
    document.querySelectorAll(".delete-item-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            const id = Number(btn.dataset.id);

            allItems.splice(id, 1);
            localStorage.setItem("shopItems", JSON.stringify(allItems));

            alert("ნივთი წაიშალა!");
            location.reload();
        });
    });

    // ========== EDIT ==========
    const editModal = document.getElementById("editModal");
    const editName = document.getElementById("editName");
    const editPrice = document.getElementById("editPrice");
    const editDesc = document.getElementById("editDesc");
    const saveEditBtn = document.getElementById("saveEditBtn");
    const cancelEditBtn = document.getElementById("cancelEditBtn");

    let editIndex = null;

    document.querySelectorAll(".edit-item-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            editIndex = Number(btn.dataset.id);

            const item = allItems[editIndex];

            editName.value = item.name;
            editPrice.value = item.price;
            editDesc.value = item.desc;

            editModal.style.display = "flex";
        });
    });

    saveEditBtn.addEventListener("click", () => {
        allItems[editIndex].name = editName.value;
        allItems[editIndex].price = editPrice.value;
        allItems[editIndex].desc = editDesc.value;

        localStorage.setItem("shopItems", JSON.stringify(allItems));

        alert("ცვლილებები შენახულია!");
        editModal.style.display = "none";
        location.reload();
    });

    cancelEditBtn.addEventListener("click", () => {
        editModal.style.display = "none";
    });
});
