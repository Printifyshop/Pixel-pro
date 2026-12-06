const CONTACT_EMAIL = "pixelprodiensten@gmail.com";

// Mobiel navigatiemenu
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

function setMenuOpen(isOpen) {
  navigation.classList.toggle("open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Menu sluiten" : "Menu openen");
}

menuToggle.addEventListener("click", () => {
  const isOpen = !navigation.classList.contains("open");
  setMenuOpen(isOpen);
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => setMenuOpen(false));
});

// Actieve sectie in navigatie markeren bij scrollen
const navLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'));
const trackedSections = navLinks
  .map(link => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window && trackedSections.length > 0) {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = "#" + entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle("active", link.getAttribute("href") === id);
        });
      });
    },
    { rootMargin: "-35% 0px -55% 0px" }
  );

  trackedSections.forEach(section => observer.observe(section));
}

// Jaar automatisch invullen
document.getElementById("year").textContent = new Date().getFullYear();

// Helper voor klembord met fallback voor lokale file:// weergave
async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Val terug op textarea-methode
    }
  }

  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();

  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  document.body.removeChild(helper);

  if (!copied) {
    window.prompt("Kopieer deze tekst:", text);
  }
  return copied;
}

function showTemporaryButtonLabel(button, tempText, originalText) {
  button.textContent = tempText;
  window.clearTimeout(button._resetTimer);
  button._resetTimer = window.setTimeout(() => {
    button.textContent = originalText;
  }, 2500);
}

// Contactformulier & voorinvullen
const contactForm = document.getElementById("contactForm");
const contactName = document.getElementById("contactName");
const contactEmail = document.getElementById("contactEmail");
const contactSubject = document.getElementById("contactSubject");
const contactMessage = document.getElementById("contactMessage");
const formMessage = document.getElementById("formMessage");
const formFallback = document.getElementById("formFallback");
const copyFormMessageBtn = document.getElementById("copyFormMessage");

let lastAutoMessage = "";
let lastFormattedMessage = "";

function prefillContact(service, starterMessage = "") {
  if (service) {
    const matchingOption = Array.from(contactSubject.options).find(
      option => option.value === service
    );
    if (matchingOption) {
      contactSubject.value = service;
    }
  }

  if (
    starterMessage &&
    (contactMessage.value.trim() === "" || contactMessage.value === lastAutoMessage)
  ) {
    contactMessage.value = starterMessage;
    lastAutoMessage = starterMessage;
  }

  formMessage.className = "form-note success";
  formMessage.textContent = service
    ? `Onderwerp "${service}" is geselecteerd. Vul je gegevens in om je bericht te versturen.`
    : "Vul je gegevens in om je bericht te versturen.";

  document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
  window.setTimeout(() => {
    if (!contactName.value.trim()) {
      contactName.focus({ preventScroll: true });
    } else {
      contactMessage.focus({ preventScroll: true });
    }
  }, 350);
}

// Alle knoppen en links met data-service koppelen aan het formulier
document.querySelectorAll("[data-service]").forEach(trigger => {
  trigger.addEventListener("click", event => {
    event.preventDefault();
    const service = trigger.dataset.service;
    const starter = trigger.dataset.package || "";
    prefillContact(service, starter);
  });
});

// Voorbeeldontwerpen / demo's (Ons werk)
const showcaseItems = [
  {
    tag: "Demo-ontwerp · Website",
    title: "Vereniging & Clubwebsite",
    description: "Een overzichtelijke website voor een sportclub of vereniging met nieuws, trainingstijden en contact.",
    price: "Richtprijs: €49 – €99",
    service: "Website laten maken",
    deliverables: "Homepagina, over-ons gedeelte, agenda/nieuwsblok en werkend contactformulier.",
    mockup: "website",
    mockupTitle: "Voorbeeld: Sportclub De Eendracht",
    mockupSub: "Frisse blauw-witte stijl · Duidelijk menu · Geschikt voor telefoon en laptop",
    mockupPills: ["Overzichtelijk menu", "Lid worden-knop", "Mobielvriendelijk"]
  },
  {
    tag: "Demo-ontwerp · Print & Social",
    title: "Evenementenflyer & Socialposts",
    description: "Een opvallende flyer en bijpassende socialmediaposts om een actie of evenement onder de aandacht te brengen.",
    price: "Richtprijs: €5 – €18",
    service: "Flyer ontwerpen",
    deliverables: "A5/A4-flyer om zelf te printen of delen plus 3 vierkante socialmediaposts in dezelfde stijl.",
    mockup: "flyer",
    mockupTitle: "Voorbeeld: Open Dag & Actiepakket",
    mockupSub: "Duidelijke titel, datum en oproep tot actie · Aangeleverd als PNG en PDF",
    mockupPills: ["Printklare PDF", "Instagram-formaat", "Eigen kleuren"]
  },
  {
    tag: "Demo-ontwerp · Branding",
    title: "Logo & Presentatiepakket",
    description: "Een eenvoudig, herkenbaar logo samen met een nette presentatiesjabloon voor school of bedrijf.",
    price: "Richtprijs: vanaf €10",
    service: "Logo ontwerpen",
    deliverables: "Strak logo in hoge resolutie (PNG) en een bijpassende presentatie-indeling van meerdere dia's.",
    mockup: "brand",
    mockupTitle: "Voorbeeld: Startend project of bedrijf",
    mockupSub: "Eenvoudig symbool · Goed leesbaar op klein en groot formaat",
    mockupPills: ["Transparante PNG", "Bijpassende kleuren", "Rustige dia's"]
  }
];

const showcaseGrid = document.getElementById("showcaseGrid");
const previewModal = document.getElementById("previewModal");
const modalRequestBtn = document.getElementById("modalRequestBtn");
let activeShowcaseItem = null;

function createMockup(kind) {
  const preview = document.createElement("div");
  preview.className = "work-preview";
  preview.setAttribute("aria-hidden", "true");

  if (kind === "flyer") {
    preview.innerHTML =
      '<div class="mini-pack">' +
        '<div class="mini-flyer"><small>OPEN DAG</small><strong>Zaterdag 12 april</strong><span>Kom langs</span></div>' +
        '<div class="mini-posts"><div></div><div></div><div></div></div>' +
      "</div>";
    return preview;
  }

  if (kind === "brand") {
    preview.innerHTML =
      '<div class="mini-brand">' +
        '<div class="mini-logo"><span class="mini-mark">P</span>Pixel</div>' +
        '<div class="mini-slides"><div></div><div></div><div></div></div>' +
      "</div>";
    return preview;
  }

  preview.innerHTML =
    '<div class="mini-site">' +
      '<div class="mini-bar"><span></span><span></span><span></span></div>' +
      '<div class="mini-nav">De Eendracht<i></i><i></i><i></i></div>' +
      '<div class="mini-hero-block"><strong>Samen op het veld</strong><em>Training · Nieuws · Lid worden</em><u>Lid worden</u></div>' +
    "</div>";
  return preview;
}

function renderShowcase() {
  showcaseGrid.innerHTML = "";

  showcaseItems.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "showcase-card";

    const tag = document.createElement("span");
    tag.className = "project-label";
    tag.textContent = item.tag;

    const title = document.createElement("h4");
    title.textContent = item.title;

    const description = document.createElement("p");
    description.textContent = item.description;

    const price = document.createElement("div");
    price.className = "showcase-price";
    price.textContent = item.price;

    const actions = document.createElement("div");
    actions.className = "showcase-actions";

    const previewBtn = document.createElement("button");
    previewBtn.type = "button";
    previewBtn.className = "button primary";
    previewBtn.textContent = "Bekijk voorbeeld";
    previewBtn.addEventListener("click", () => openPreviewModal(index));

    const requestBtn = document.createElement("a");
    requestBtn.href = "#contact";
    requestBtn.className = "button secondary";
    requestBtn.textContent = "Zoiets aanvragen →";
    requestBtn.addEventListener("click", event => {
      event.preventDefault();
      prefillContact(
        item.service,
        `Ik heb interesse in iets vergelijkbaars met het voorbeeld "${item.title}".`
      );
    });

    actions.append(previewBtn, requestBtn);
    card.append(tag, createMockup(item.mockup), title, description, price, actions);
    showcaseGrid.appendChild(card);
  });
}

function openPreviewModal(index) {
  const item = showcaseItems[index];
  activeShowcaseItem = item;

  document.getElementById("modalTag").textContent = item.tag;
  document.getElementById("modalTitle").textContent = item.title;
  document.getElementById("modalDescription").textContent = item.description;
  document.getElementById("modalDeliverables").textContent = item.deliverables;
  document.getElementById("modalPrice").textContent = item.price;

  const previewBox = document.getElementById("modalPreviewBox");
  previewBox.innerHTML = "";
  const mockup = createMockup(item.mockup);
  mockup.classList.add("work-preview-lg");
  previewBox.appendChild(mockup);

  const mockupTitle = document.createElement("div");
  mockupTitle.className = "preview-mockup-title";
  mockupTitle.textContent = item.mockupTitle;

  const mockupSub = document.createElement("div");
  mockupSub.className = "preview-mockup-sub";
  mockupSub.textContent = item.mockupSub;

  const pills = document.createElement("div");
  pills.className = "preview-mockup-pills";
  item.mockupPills.forEach(pillText => {
    const pill = document.createElement("span");
    pill.textContent = pillText;
    pills.appendChild(pill);
  });

  previewBox.append(mockupTitle, mockupSub, pills);

  previewModal.hidden = false;
  previewModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  document.getElementById("closeModal").focus();
}

function closePreviewModal() {
  if (previewModal.hidden) return;
  previewModal.hidden = true;
  previewModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.getElementById("closeModal").addEventListener("click", closePreviewModal);
document.getElementById("closeModalBtn").addEventListener("click", closePreviewModal);
previewModal.addEventListener("click", event => {
  if (event.target === previewModal) {
    closePreviewModal();
  }
});

modalRequestBtn.addEventListener("click", event => {
  event.preventDefault();
  const item = activeShowcaseItem;
  closePreviewModal();
  if (item) {
    prefillContact(
      item.service,
      `Ik heb interesse in iets vergelijkbaars met het voorbeeld "${item.title}".`
    );
  }
});

renderShowcase();

// Escape-toets sluit openstaande overlays/menu's
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  closePreviewModal();
  closeDemo();
  setMenuOpen(false);
});

// Contactformulier verzenden
contactForm.addEventListener("submit", event => {
  event.preventDefault();

  const name = contactName.value.trim();
  const email = contactEmail.value.trim();
  const subject = contactSubject.value;
  const message = contactMessage.value.trim();
  const websiteUrl = document.getElementById("websiteUrl")?.value.trim() || "";

  if (!name || !email || !message) {
    formMessage.className = "form-note error";
    formMessage.textContent = "Vul eerst je naam, e-mailadres en bericht in.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    formMessage.className = "form-note error";
    formMessage.textContent = "Vul een geldig e-mailadres in.";
    contactEmail.focus();
    return;
  }

  lastFormattedMessage =
    "Naam: " + name + "\n" +
    "E-mailadres: " + email + "\n" +
    "Onderwerp: " + subject + "\n" +
    (websiteUrl ? "Website/project: " + websiteUrl + "\n" : "") + "\n" +
    "Bericht:\n" + message;

  const mailto =
    "mailto:" + CONTACT_EMAIL +
    "?subject=" + encodeURIComponent(subject) +
    "&body=" + encodeURIComponent(lastFormattedMessage);

  formMessage.className = "form-note success";
  formMessage.textContent =
    "Je e-mailprogramma wordt geopend met je bericht alvast ingevuld. Verstuur daar je e-mail nog even.";
  formFallback.hidden = false;

  window.location.href = mailto;
});

copyFormMessageBtn.addEventListener("click", async () => {
  if (!lastFormattedMessage) return;
  const ok = await copyText(lastFormattedMessage);
  if (ok) {
    showTemporaryButtonLabel(
      copyFormMessageBtn,
      "Bericht gekopieerd!",
      "Kopieer volledig bericht"
    );
  }
});

// E-mailadres kopiëren
const copyEmailButton = document.getElementById("copyEmail");
copyEmailButton.addEventListener("click", async () => {
  const ok = await copyText(CONTACT_EMAIL);
  if (ok) {
    showTemporaryButtonLabel(
      copyEmailButton,
      "E-mailadres gekopieerd!",
      "Kopieer e-mailadres"
    );
  }
});

// Grappige dino-klik interactie
document.querySelectorAll(".doodle-dino").forEach(dino => {
  const bubble = dino.querySelector(".dino-bubble");
  const defaultMsg = dino.dataset.dinoMsg || "Rawr!";

  dino.addEventListener("click", () => {
    if (bubble) {
      bubble.textContent = defaultMsg;
    }
    dino.classList.remove("bounce");
    void dino.offsetWidth;
    dino.classList.add("bounce", "show-bubble");

    window.clearTimeout(dino._bubbleTimer);
    dino._bubbleTimer = window.setTimeout(() => {
      dino.classList.remove("show-bubble", "bounce");
    }, 2400);
  });
});


// PixelPilot AI chat stays available across every section of the PixelPro page.
const pixelChatPanel = document.getElementById("pixelChatPanel");
const pixelChatToggle = document.getElementById("pixelChatToggle");
const pixelChatMessages = document.getElementById("pixelChatMessages");
function setPixelChatOpen(open) { pixelChatPanel.hidden = !open; pixelChatToggle.setAttribute("aria-expanded", String(open)); if (open) document.getElementById("pixelChatInput").focus(); }
function addPixelMessage(text, kind) { const bubble = document.createElement("p"); bubble.className = `pixel-message pixel-${kind}`; bubble.textContent = text; pixelChatMessages.append(bubble); pixelChatMessages.scrollTop = pixelChatMessages.scrollHeight; }
function answerPixelPilot(question) {
  const q = question.toLowerCase();
  if (/prijs|kost|tarief|euro/.test(q)) return `Onze startprijzen: basiswebsite €49, uitgebreidere website €99, logo €10, flyer vanaf €5 en presentaties vanaf €10. We spreken de definitieve prijs vooraf af.`;
  if (/website|site|bouwen|aanpassen|link/.test(q)) return `We maken basiswebsites vanaf €49 en passen bestaande sites aan vanaf €10. Vertel wat de site moet doen, voor wie hij is en welke voorbeelden je mooi vindt.`;
  if (/logo|flyer|ontwerp|design|social/.test(q)) return `We helpen met logo’s, flyers en socialmediaposts. Vertel voor wie het ontwerp is, welke tekst erop moet en welke stijl of kleuren je zoekt.`;
  if (/idee|bedenk|inspir|wat kan|advies|help/.test(q)) return `Laten we je idee concreet maken. Voor wie is het, wat moet het opleveren en welke stijl spreekt je aan? Ik kan een eerste opzet, paginalijst of korte briefing voorstellen.`;
  if (/hallo|hoi|hey|goedemorgen|goedenavond/.test(q)) return `Hoi! Waar werk je aan: een website of ontwerp? Vertel wat je wilt bereiken, dan denk ik mee.`;
  return `Ik denk met je mee over “${question.slice(0, 140)}”. Vertel iets meer over je doel, doelgroep en gewenste stijl. Dan kan ik een eerste plan of idee voorstellen. Voor een aanvraag kun je ook het contactformulier gebruiken.`;
}
document.getElementById("pixelChatToggle").addEventListener("click", () => setPixelChatOpen(pixelChatPanel.hidden));
document.getElementById("pixelChatClose").addEventListener("click", () => setPixelChatOpen(false));
document.getElementById("pixelChatForm").addEventListener("submit", event => { event.preventDefault(); const input = document.getElementById("pixelChatInput"); const question = input.value.trim(); if (!question) return; addPixelMessage(question,"user"); addPixelMessage(answerPixelPilot(question),"bot"); input.value=""; });
document.querySelectorAll("[data-open-pixel-chat]").forEach(link => link.addEventListener("click", event => { event.preventDefault(); setPixelChatOpen(true); }));
document.addEventListener("keydown", event => { if (event.key === "Escape" && pixelChatPanel && !pixelChatPanel.hidden) setPixelChatOpen(false); });
