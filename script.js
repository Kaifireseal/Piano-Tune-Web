/* =========================================================
   YOUR SETTINGS: this is the only part you need to edit.
   All of these values are safe to publish. Never put a
   private API key or password in this file.
   ========================================================= */
const CONFIG = {
  // Cal.com links, written as "username/event-name" (no https://)
  calLinks: {
    tuning: "",
    cleaning: ""
  },
  // Web3Forms access key (designed to be used in public web pages)
  web3formsKey: ""
};

document.documentElement.classList.remove("no-js");

/* ---------- Mobile menu ---------- */
const toggle = document.querySelector(".menu-toggle");
const menu = document.getElementById("menu");

function setMenu(open) {
  menu.classList.toggle("open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.textContent = open ? "Close" : "Menu";
}
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && menu.classList.contains("open")) { setMenu(false); toggle.focus(); }
});

document.getElementById("year").textContent = new Date().getFullYear();

// If a remote photo fails to load, hide it so the dark frame shows instead
document.querySelectorAll('img[src^="https://images.unsplash.com"]').forEach(img => {
  const hide = () => { img.style.visibility = "hidden"; };
  if (img.complete && !img.naturalWidth) hide();
  img.addEventListener("error", hide);
});

/* ---------- Booking ---------- */
const form = document.getElementById("booking-form");
const steps = [...form.querySelectorAll(".step")];
const markers = [...document.querySelectorAll(".steps li")];
const calendar = document.getElementById("calendar");
const notice = document.getElementById("notice");
const send = document.getElementById("send");
const status = document.getElementById("status");
const notes = document.getElementById("notes");
const NAMES = { tuning: "Piano tuning", cleaning: "Piano cleaning", repair: "Piano repair" };
let calendarCount = 0;

const data = () => Object.fromEntries(new FormData(form));

function showStep(n, focus = true) {
  steps.forEach((s, i) => { s.hidden = i !== n - 1; });
  markers.forEach((m, i) => i === n - 1 ? m.setAttribute("aria-current", "step") : m.removeAttribute("aria-current"));
  if (focus) {
    steps[n - 1].querySelector("legend").focus({ preventScroll: true });
    document.querySelector(".booking").scrollIntoView({ block: "start" });
  }
}

function applyService() {
  const repair = data().service === "repair";
  form.querySelector(".repair-only").hidden = !repair;
  notes.required = repair;
  document.getElementById("notes-label").textContent = repair ? "What is wrong with the piano?" : "Notes about your piano";
  document.getElementById("notes-opt").hidden = repair;
  document.getElementById("step3-label").textContent = repair ? "Review and send" : "Time and confirm";
}

function valid(step) {
  const fields = [...step.querySelectorAll("input, select, textarea")];
  // Treat spaces-only answers as empty
  fields.forEach(f => { if (f.type !== "radio") f.value = f.value.trim(); });
  fields.forEach(f => f.setAttribute("aria-invalid", String(!f.checkValidity())));
  const bad = fields.find(f => !f.checkValidity());
  if (bad) { bad.reportValidity(); bad.focus(); }
  return !bad;
}

function buildReview(d) {
  const rows = [["Service", NAMES[d.service]], ["Name", d.name], ["Email", d.email], ["Phone", d.phone],
    ["Address", d.address], ["Piano", [d.type, d.brand].filter(Boolean).join(", ")], ["Notes", d.notes]];
  if (d.service === "repair") rows.push(["Preferred times", d.preferred]);
  const list = document.getElementById("review");
  list.replaceChildren();
  rows.filter(r => r[1]).forEach(([term, value]) => {
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = term;
    dd.textContent = value;   // textContent keeps customer input as plain text
    list.append(dt, dd);
  });
}

function say(message) { notice.textContent = message; notice.hidden = !message; }

// Official Cal.com embed loader
function loadCal() {
  if (window.Cal) return;
  (function (C, A, L) {
    let p = function (a, ar) { a.q.push(ar); };
    let d = C.document;
    C.Cal = C.Cal || function () {
      let cal = C.Cal, ar = arguments;
      if (!cal.loaded) {
        cal.ns = {}; cal.q = cal.q || [];
        const s = d.createElement("script"); s.src = A;
        s.onerror = () => say("The calendar could not load. Check your connection, or phone or email us.");
        d.head.appendChild(s); cal.loaded = true;
      }
      if (ar[0] === L) {
        const api = function () { p(api, arguments); };
        const namespace = ar[1];
        api.q = api.q || [];
        if (typeof namespace === "string") {
          cal.ns[namespace] = cal.ns[namespace] || api;
          p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]);
        } else p(cal, ar);
        return;
      }
      p(cal, ar);
    };
  })(window, "https://app.cal.com/embed/embed.js", "init");
}

function showCalendar(d) {
  const link = CONFIG.calLinks[d.service];
  if (!link) {
    say("Online booking is not switched on yet, so no appointment has been made. Please phone or email us to arrange a time.");
    return;
  }
  loadCal();
  // A fresh namespace each time, so edited details are always carried across
  const ns = "booking" + (++calendarCount);
  const holder = document.createElement("div");
  holder.id = ns;
  calendar.replaceChildren(holder);

  const details = [`Phone: ${d.phone}`, `Address: ${d.address}`, `Piano: ${d.type} ${d.brand || ""}`.trim(), d.notes]
    .filter(Boolean).join("\n");

  Cal("init", ns, { origin: "https://app.cal.com" });
  Cal.ns[ns]("inline", {
    elementOrSelector: "#" + ns,
    calLink: link,
    config: {
      layout: "month_view",
      theme: "dark",
      name: d.name,
      email: d.email,
      notes: details,
      attendeePhoneNumber: d.phone,
      location: JSON.stringify({ value: "attendeeInPerson", optionValue: d.address })
    }
  });
  Cal.ns[ns]("ui", { theme: "dark", cssVarsPerTheme: { dark: { "cal-brand": "#D4AF37" } } });
}

function prepareFinalStep() {
  const d = data();
  const repair = d.service === "repair";
  buildReview(d);
  say(""); status.textContent = ""; calendar.replaceChildren();
  document.getElementById("step3-title").textContent = repair ? "Check your enquiry" : "Choose a date and time";
  document.getElementById("privacy").textContent = repair
    ? "Your details are sent to us by email through Web3Forms. No appointment is confirmed until we reply."
    : "Your details are passed to Cal.com, our booking service. Your appointment is booked only after you confirm in the calendar and see Cal.com's confirmation.";
  send.hidden = !repair;
  send.disabled = false;
  if (!repair) showCalendar(d);
  else if (!CONFIG.web3formsKey) {
    send.disabled = true;
    say("Online enquiries are not switched on yet. Please phone or email us about your repair.");
  }
}

form.addEventListener("click", e => {
  const current = steps.findIndex(s => !s.hidden) + 1;
  if (e.target.closest("[data-back]")) showStep(current - 1);
  if (e.target.closest("[data-next]") && valid(steps[current - 1])) {
    applyService();
    if (current === 2) prepareFinalStep();
    showStep(current + 1);
  }
});
form.addEventListener("change", e => { if (e.target.name === "service") applyService(); });

// Pressing Enter in a field moves forward instead of reloading the page
form.addEventListener("keydown", e => {
  if (e.key === "Enter" && e.target.tagName === "INPUT") {
    const next = e.target.closest(".step").querySelector("[data-next]");
    if (next) { e.preventDefault(); next.click(); }
  }
});

// Service buttons elsewhere on the page preselect that service
document.querySelectorAll("[data-service]").forEach(button => {
  button.addEventListener("click", () => {
    form.querySelector(`input[value="${button.dataset.service}"]`).checked = true;
    applyService();
    showStep(2, false);
  });
});

/* ---------- Sending enquiries (Web3Forms) ---------- */
async function deliver(fields) {
  const response = await fetch("https://api.web3forms.com/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ access_key: CONFIG.web3formsKey, ...fields })
  });
  const result = await response.json();
  if (!response.ok || !result.success) throw new Error("Not accepted");
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  const d = data();
  if (d.service !== "repair" || steps[2].hidden || !CONFIG.web3formsKey) return;
  send.disabled = true;
  status.textContent = "Sending your enquiry…";
  try {
    await deliver({ ...d, subject: "Repair enquiry from " + d.name, from_name: "Piano website" });
    status.textContent = "Enquiry sent. This is not a confirmed appointment yet. We will reply to arrange one.";
    send.hidden = true;
  } catch {
    status.textContent = "Your enquiry was not sent. Please try again, or phone or email us.";
    send.disabled = false;
  }
});

const contact = document.getElementById("contact-form");
const contactStatus = contact.querySelector("[role=status]");
const contactButton = contact.querySelector("button");

contact.addEventListener("submit", async e => {
  e.preventDefault();
  if (!CONFIG.web3formsKey) {
    contactStatus.textContent = "This form is not switched on yet, so nothing was sent. Please phone or email us.";
    return;
  }
  const fields = Object.fromEntries(new FormData(contact));
  contactButton.disabled = true;
  contactStatus.textContent = "Sending your message…";
  try {
    await deliver({ ...fields, subject: "Website message from " + fields.name });
    contact.reset();
    contactStatus.textContent = "Message sent. We will reply by email.";
  } catch {
    contactStatus.textContent = "Your message was not sent. Please try again, or phone or email us.";
  }
  contactButton.disabled = false;
});
