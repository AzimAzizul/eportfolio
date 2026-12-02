// Shared interactions for every page. Each block only runs if its elements exist.

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- phone menu toggle ---------- */
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!open));
      toggle.querySelector(".nav-toggle-label").textContent = open ? "Menu" : "Close";
      links.classList.toggle("is-open", !open);
    });
  }

  /* ---------- qualities interview chat: chip asks, typing dots, then the reply ---------- */
  if (document.getElementById("chat-log")) {
      // Each answer is a real example in a natural voice; keep to true facts only.
      const STORIES = {
        teamwork: {
          q: "Tell me about a time you showed teamwork.",
          a: "During the DevLeague 2026 Hackathon by TalentLab, our team had limited time to build a working platform. I was in charge of the frontend and the AI chatbot, so I started coordinating the API integration with our backend teammates early and kept sharing my progress along the way. Everything came together, and we delivered a working prototype in time.",
        },
        communication: {
          q: "How do you handle communication?",
          a: "While organising Battle of Coders, a university hackathon at D'FTMK Technity 2026, we noticed that the participants' rest area wasn't separated by gender. We asked some of the female participants whether they would like a separate rest area so they could feel more comfortable, and they said yes. I then coordinated with the technical secretariat to get memo boards and fabric to partition a space, so the female participants could rest with peace of mind.",
        },
        problem: {
          q: "Tell me about a problem you solved.",
          a: "In our Signboard Classifier project, the first model kept mixing up signboards that looked alike. To improve its accuracy, I collected a more diverse set of signboard images and retrained the model so it could recognise different variations. After that, it classified the signboards better.",
        },
        adaptability: {
          q: "When did you have to adapt to something new?",
          a: "In my Distributed Application Development subject, we had to work with local large language models, which I had never used before. The goal was to connect a Java application to AI models running locally, so I taught myself LangChain4j using online resources and built a small test app first. In the end, our group experimented with 5 different models and 4 prompting techniques.",
        },
        leadership: {
          q: "Have you ever taken a leadership role?",
          a: "Yes! I was the Deputy Director of Battle of Coders, a university hackathon at D'FTMK Technity 2026. I helped oversee the event and made sure participants' needs were met, from coordinating student welfare to sorting out power issues at the venue with the right team members. Even with those surprises, we kept the event running smoothly.",
        },
      };

      const log = document.getElementById("chat-log");
      const chips = document.querySelectorAll(".chat-chips .chip");
      const reset = document.getElementById("chat-reset");
      const progress = document.getElementById("chat-progress");
      const still = window.matchMedia("(prefers-reduced-motion: reduce)");
      const wait = (ms) => new Promise((r) => setTimeout(r, still.matches ? 0 : ms));
      let lastSender = null;

      // one message row; consecutive messages from me share a single avatar (on the last one)
      const add = (who, html) => {
        if (who === "me" && lastSender === "me") log.lastElementChild.querySelector(".msg-avatar")?.classList.add("is-hidden");
        const row = document.createElement("div");
        row.className = `msg msg-${who}`;
        row.innerHTML = (who === "me" ? '<img class="msg-avatar" src="images/photo.jpg" alt="">' : "") + `<div class="bubble">${html}</div>`;
        log.append(row);
        log.scrollTop = log.scrollHeight;
        lastSender = who;
        return row;
      };
      const typing = async (ms) => {
        const row = add("me", '<span class="typing" aria-label="Azim is typing"><span></span><span></span><span></span></span>');
        row.querySelector(".bubble").style.padding = "0";
        await wait(ms);
        row.remove();
        lastSender = log.lastElementChild?.classList.contains("msg-me") ? "me" : "you";
        log.lastElementChild?.querySelector(".msg-avatar")?.classList.remove("is-hidden");
      };
      const lock = (on) => { chips.forEach((c) => (c.disabled = on)); reset.disabled = on; };
      const updateProgress = () => {
        const n = document.querySelectorAll(".chat-chips .is-asked").length;
        progress.textContent = `${n} of ${chips.length} asked`;
      };

      const greet = () => {
        log.innerHTML = ""; lastSender = null;
        add("me", "Hi, I'm Azim! 👋 Thanks for stopping by.");
        add("me", "Pick a question below and I'll tell you a real story from my experience.");
      };

      chips.forEach((chip) => chip.addEventListener("click", async () => {
        const s = STORIES[chip.dataset.q];
        lock(true);
        add("you", s.q);
        await typing(1400);
        add("me", s.a);
        chip.classList.add("is-asked");
        chip.setAttribute("aria-label", `${chip.textContent.trim()} (asked)`);
        updateProgress();
        lock(false);
      }));

      reset.addEventListener("click", () => {
        chips.forEach((c) => { c.classList.remove("is-asked"); c.removeAttribute("aria-label"); });
        updateProgress();
        greet();
      });

      greet();
  }

  /* ---------- home photo deck: click swings the top card out, then tucks it at the back ---------- */
  const deck = document.querySelector(".deck");
  if (deck) {
    const cards = [...deck.querySelectorAll(".deck-card")];
    const count = document.querySelector(".deck-count");
    const title = document.querySelector("[data-deck-title]");
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let top = 0;
    let busy = false;
    const render = () => {
      cards.forEach((c, i) => {
        const pos = (i - top + cards.length) % cards.length;
        c.dataset.pos = Math.min(pos, 3); // cards past the 3rd wait hidden behind
        c.style.zIndex = cards.length - pos;
      });
      const c = cards[top];
      count.textContent = `${top + 1} / ${cards.length}`;
      title.textContent = c.querySelector(".deck-card-title").textContent + ".";
    };
    deck.addEventListener("click", () => {
      if (busy) return;
      busy = true;
      cards[top].classList.add("is-leaving");
      setTimeout(() => {
        cards[top].classList.remove("is-leaving");
        top = (top + 1) % cards.length;
        render();
        busy = false;
      }, still.matches ? 0 : 320);
    });
    render();
  }

  /* ---------- copy email: icon button, tooltip flips to "Copied!" ---------- */
  document.querySelectorAll(".copy-btn").forEach((btn) => {
    const tip = btn.dataset.tip;
    const status = btn.nextElementSibling; // visually-hidden role="status" for screen readers
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      let ok = true;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        // clipboard API is blocked on file:// and old browsers; fall back to a temp textarea
        const ta = Object.assign(document.createElement("textarea"), { value: text });
        document.body.append(ta); ta.select();
        ok = document.execCommand("copy"); ta.remove();
      }
      const msg = ok ? "Copied!" : "Copy failed";
      btn.dataset.tip = msg;
      btn.classList.add("is-copied");
      if (status) status.textContent = ok ? "Email address copied" : "Could not copy email address";
      clearTimeout(btn._t);
      btn._t = setTimeout(() => { btn.dataset.tip = tip; btn.classList.remove("is-copied"); }, 1500);
    });
  });

  /* ---------- footer year ---------- */
  document.querySelectorAll("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- dialogs: open, close, click backdrop ---------- */
  document.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => document.getElementById(btn.dataset.open)?.showModal());
  });
  document.querySelectorAll("dialog").forEach((dlg) => {
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
    dlg.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => dlg.close()));
  });

  /* ---------- certificate lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  if (lightbox) {
    const img = lightbox.querySelector(".lightbox-img");
    const title = lightbox.querySelector("#lightbox-title");
    const caption = lightbox.querySelector(".lightbox-caption");
    document.querySelectorAll("[data-lightbox]").forEach((btn) => {
      btn.addEventListener("click", () => {
        img.src = btn.dataset.lightbox;
        img.alt = btn.dataset.title;
        title.textContent = btn.dataset.title;
        caption.textContent = btn.dataset.caption || "";
        lightbox.showModal();
      });
    });
  }

  /* ---------- project gallery: thumbnail swaps main image ---------- */
  document.querySelectorAll(".gallery").forEach((g) => {
    const main = g.querySelector(".gallery-main");
    const thumbs = g.querySelectorAll(".gallery-thumbs button");
    thumbs.forEach((t) => {
      t.addEventListener("click", () => {
        const img = t.querySelector("img");
        main.src = img.src;
        main.alt = img.alt;
        thumbs.forEach((x) => x.setAttribute("aria-current", String(x === t)));
      });
    });
  });

  /* ---------- works filter with result count ---------- */
  const chips = document.querySelectorAll(".chip[data-filter]");
  if (chips.length) {
    const cards = document.querySelectorAll(".work-card");
    const count = document.getElementById("result-count");
    const empty = document.getElementById("empty-state");
    chips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const f = chip.dataset.filter;
        chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
        let shown = 0;
        cards.forEach((card) => {
          const match = f === "all" || card.dataset.category.split(" ").includes(f);
          card.hidden = !match;
          if (match) shown++;
        });
        count.textContent = `Showing ${shown} of ${cards.length} projects` + (f === "all" ? "" : ` in “${chip.textContent.trim()}”`);
        empty.hidden = shown !== 0;
      });
    });
  }

  /* ---------- contact form: live validation, then send through Web3Forms ---------- */
  const form = document.getElementById("contact-form");
  if (form) {
    const submit = form.querySelector("button[type=submit]");
    const success = document.getElementById("form-success");
    const failure = document.getElementById("form-error");
    const msg = form.elements.message;
    const counter = document.getElementById("message-count");
    const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const rules = {
      name: (v) => v.trim().length >= 2 || "Please enter your name (at least 2 characters).",
      email: (v) => (!v.trim() ? "Please enter your email address." : EMAIL.test(v.trim()) || "Email looks incomplete. Use the format name@example.com."),
      subject: (v) => v !== "" || "Please choose what this message is about.",
      message: (v) => v.trim().length >= 10 || `Message is too short (${v.trim().length}/10 characters minimum).`,
    };

    const check = (field, show) => {
      const result = rules[field.name](field.value);
      const ok = result === true;
      const wrap = field.closest(".field");
      if (show) {
        wrap.classList.toggle("invalid", !ok);
        wrap.classList.toggle("valid", ok);
        field.setAttribute("aria-invalid", String(!ok));
        wrap.querySelector(".error-text").textContent = ok ? "" : result;
      }
      return ok;
    };
    const fields = Object.keys(rules).map((n) => form.elements[n]);
    const refresh = () => (submit.disabled = !fields.every((f) => check(f, false)));

    fields.forEach((f) => {
      f.addEventListener("blur", () => { if (f.value) check(f, true); });
      f.addEventListener("input", () => {
        if (f.closest(".field").classList.contains("invalid") || f.closest(".field").classList.contains("valid")) check(f, true);
        refresh();
      });
      f.addEventListener("change", refresh);
    });
    msg.addEventListener("input", () => (counter.textContent = `${msg.value.trim().length} / 10 minimum`));

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!fields.every((f) => check(f, true))) return;
      success.hidden = true;
      failure.hidden = true;
      const label = submit.innerHTML;
      submit.disabled = true;
      submit.textContent = "Sending…";
      const data = Object.fromEntries(new FormData(form));
      data.topic = data.subject;
      data.subject = `E-Portfolio message: ${data.topic}`; // Web3Forms uses "subject" as the email subject line
      data.from_name = "E-Portfolio contact form";
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (!json.success) throw new Error(json.message);
        success.hidden = false;
        success.querySelector("[data-name]").textContent = form.elements.name.value.trim();
        form.reset();
        fields.forEach((f) => f.closest(".field").classList.remove("valid", "invalid"));
        counter.textContent = "0 / 10 minimum";
        success.focus();
      } catch {
        failure.hidden = false; // keep what they typed so nothing is lost
        failure.focus();
      } finally {
        submit.innerHTML = label;
        refresh();
      }
    });
    refresh();
  }
});
