
let selectedContact = null;

function getContacts() {
  return JSON.parse(localStorage.getItem("tokurContacts") || "[]");
}

function login() {
  const email = document.getElementById("myEmail").value.trim();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("Geçerli bir e-posta adresi yaz.");
    return;
  }

  localStorage.setItem("tokurEmail", email);
  showApp();
}

function showApp() {
  const email = localStorage.getItem("tokurEmail");

  if (!email) return;

  document.getElementById("login").classList.add("hidden");
  document.getElementById("app").classList.remove("hidden");
  document.getElementById("account").textContent = email;

  showContacts();
}

function logout() {
  localStorage.removeItem("tokurEmail");
  location.reload();
}

function addContact() {
  const name = document.getElementById("contactName").value.trim();
  const email = document.getElementById("contactEmail").value.trim();

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    alert("İsim ve geçerli e-posta adresi gir.");
    return;
  }

  if (email.toLowerCase() ===
      localStorage.getItem("tokurEmail").toLowerCase()) {
    alert("Kendini rehberine ekleyemezsin.");
    return;
  }

  const contacts = getContacts();

  if (contacts.some(c => c.email.toLowerCase() === email.toLowerCase())) {
    alert("Bu kişi zaten rehberinde.");
    return;
  }

  contacts.push({ name, email });

  localStorage.setItem("tokurContacts", JSON.stringify(contacts));

  document.getElementById("contactName").value = "";
  document.getElementById("contactEmail").value = "";

  showContacts();
  alert("Kişi eklendi!");
}

function showContacts() {
  const area = document.getElementById("contacts");
  area.replaceChildren();

  const contacts = getContacts();

  if (contacts.length === 0) {
    area.textContent = "Henüz rehberine kişi eklemedin.";
    return;
  }

  contacts.forEach((person, index) => {
    const item = document.createElement("div");
    item.className = "contact";

    const name = document.createElement("strong");
    name.textContent = person.name;

    const email = document.createElement("p");
    email.textContent = person.email;

    const select = document.createElement("button");
    select.textContent = "Mesaj yaz";
    select.onclick = () => selectContact(index);

    const remove = document.createElement("button");
    remove.textContent = "Kişiyi sil";
    remove.className = "secondary";
    remove.onclick = () => deleteContact(index);

    item.append(name, email, select, remove);
    area.appendChild(item);
  });
}

function selectContact(index) {
  selectedContact = getContacts()[index];

  document.getElementById("chatTitle").textContent =
    "Mesaj: " + selectedContact.name;

  document.getElementById("chatPanel").scrollIntoView({
    behavior: "smooth"
  });
}

function deleteContact(index) {
  if (!confirm("Bu kişiyi silmek istiyor musun?")) return;

  const contacts = getContacts();
  contacts.splice(index, 1);

  localStorage.setItem("tokurContacts", JSON.stringify(contacts));

  selectedContact = null;
  document.getElementById("chatTitle").textContent = "Mesajlar";

  showContacts();
}

document.getElementById("media").addEventListener("change", function() {
  const file = this.files[0];

  document.getElementById("fileName").textContent =
    file ? "Seçilen dosya: " + file.name : "Henüz dosya seçilmedi.";
});

async function sendMessage() {
  if (!selectedContact) {
    alert("Önce rehberinden bir kişi seç.");
    return;
  }

  const message = document.getElementById("message").value.trim();
  const fileInput = document.getElementById("media");
  const file = fileInput.files[0];

  if (!message && !file) {
    alert("Mesaj veya dosya ekle.");
    return;
  }

  const subject = encodeURIComponent("TOKUR CHAT mesajı");

  const body = encodeURIComponent(
    "TOKUR CHAT üzerinden gönderilen mesaj:\n\n" +
    message + "\n\nGönderen: " +
    localStorage.getItem("tokurEmail")
  );

  if (file && navigator.canShare &&
      navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: "TOKUR CHAT",
        text: message,
        files: [file]
      });

      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }

  if (file) {
    alert(
      "Bu cihaz dosyalı paylaşımı desteklemiyor. " +
      "Dosyayı e-posta uygulamasından ayrıca ekleyebilirsin."
    );
  }

  const mailLink =
    "mailto:" + encodeURIComponent(selectedContact.email) +
    "?subject=" + subject +
    "&body=" + body;

  location.href = mailLink;
}

window.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("tokurEmail")) {
    showApp();
  }
});
