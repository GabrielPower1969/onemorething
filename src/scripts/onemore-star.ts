/**
 * /onemore-star client code: the word-building game, the bouncing speech bubbles and the sign-up
 * form. Every string comes from data-* attributes rendered from the locale files; nothing typed on
 * the page leaves the browser except through the visitor's own email app.
 */

const PICK_FROM = [..."大小天口日月山水人好果星亮你猫苹花鱼马手"];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** appendChild for several nodes (the Workers types shadow DOM Element.append in this project). */
function add(parent: Node, ...kids: Node[]) {
  for (const kid of kids) parent.appendChild(kid);
}

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Speaks Chinese with the device's own voice, if it has one. Returns false when it cannot. */
function canSpeak(): boolean {
  return "speechSynthesis" in window && typeof SpeechSynthesisUtterance === "function";
}
function speak(text: string) {
  if (!canSpeak()) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "zh-CN";
  u.rate = 0.8;
  const voice = speechSynthesis.getVoices().find((v) => /^zh(-|_)?(CN|Hans)?/i.test(v.lang));
  if (voice) u.voice = voice;
  speechSynthesis.speak(u);
}

type Round = { word: string; pinyin: string; hint: string; emoji: string };

function game(card: HTMLElement) {
  const d = card.dataset;
  const list = card.querySelector<HTMLOListElement>("[data-game-rounds]");
  if (!list) return;
  const rounds: Round[] = [...list.querySelectorAll<HTMLLIElement>("li")].map((li) => ({
    word: li.dataset.word ?? "",
    pinyin: li.dataset.pinyin ?? "",
    hint: li.dataset.hint ?? "",
    emoji: li.dataset.emoji ?? "",
  }));
  const section = card.closest("section");
  const stars = [...(section?.querySelectorAll<HTMLElement>(".game-star") ?? [])];
  const counter = section?.querySelector<HTMLElement>("[data-game-count]");
  let index = 0;
  let earned = 0;

  const showStars = () => {
    stars.forEach((s, i) => s.classList.toggle("is-on", i < earned));
    if (counter) counter.textContent = `${earned} / ${rounds.length}`;
  };

  const button = (label: string, main = false) => {
    const b = el("button", main ? "g-btn is-main" : "g-btn", label);
    b.type = "button";
    return b;
  };

  const renderDone = () => {
    card.replaceChildren();
    const big = el("p", "g-big-star", "★");
    big.setAttribute("aria-hidden", "true");
    const title = el("p", "g-done-title", d.done);
    title.setAttribute("role", "status");
    const body = el("p", "", d.doneBody);
    const actions = el("div", "g-actions");
    const join = el("a", "g-btn is-main", d.join);
    join.href = "#join";
    const again = button(d.again ?? "");
    again.addEventListener("click", () => {
      index = 0;
      earned = 0;
      showStars();
      renderRound(true);
    });
    add(actions, join, again);
    add(card, big, title, body, actions);
  };

  const renderRound = (focus = false) => {
    const r = rounds[index];
    const chars = [...r.word];
    const extras = shuffle(PICK_FROM.filter((c) => !chars.includes(c))).slice(0, chars.length >= 2 ? 2 : 3);
    const tiles = shuffle([...chars, ...extras]);
    let filled = 0;

    card.replaceChildren();
    const top = el("div", "g-top");
    add(top, el("span", "", (d.progress ?? "").replace("{n}", String(index + 1)).replace("{total}", String(rounds.length))));
    const skip = el("button", "g-skip", d.skip);
    skip.type = "button";
    add(top, skip);

    const pic = el("div", "g-pic");
    const emoji = el("span", "g-emoji", r.emoji);
    emoji.setAttribute("aria-hidden", "true");
    const hint = el("div", "g-hint");
    const pinyin = el("span", "g-pinyin", r.pinyin);
    pinyin.lang = "zh-Latn-pinyin";
    add(hint, pinyin, el("span", "g-meaning", r.hint));
    add(pic, emoji, hint);

    const slots = el("ol", "g-slots");
    slots.setAttribute("aria-label", d.slots ?? "");
    slots.setAttribute("lang", "zh-Hans");
    const slotEls = chars.map(() => {
      const li = el("li", "g-slot");
      add(slots, li);
      return li;
    });

    const tray = el("div", "g-tiles");
    tray.setAttribute("role", "group");
    tray.setAttribute("aria-label", d.tiles ?? "");
    tray.setAttribute("lang", "zh-Hans");

    const say = el("p", "g-say");
    say.setAttribute("aria-live", "polite");
    const actions = el("div", "g-actions");

    const finish = () => {
      earned += 1;
      showStars();
      say.className = "g-say is-right";
      const sayPinyin = el("span", "", r.pinyin);
      sayPinyin.lang = "zh-Latn-pinyin";
      say.replaceChildren();
      add(
        say,
        document.createTextNode(`${d.right}${/:$/.test(d.right ?? "") ? " " : ""}${r.word}（`),
        sayPinyin,
        document.createTextNode("）"),
      );
      tray.querySelectorAll("button").forEach((b) => (b.disabled = true));
      skip.hidden = true;
      speak(r.word);
      if (canSpeak()) {
        const listen = button(`🔊 ${d.listen}`);
        listen.addEventListener("click", () => speak(r.word));
        add(actions, listen);
      }
      const next = button(index + 1 < rounds.length ? (d.next ?? "") : "★", true);
      next.addEventListener("click", advance);
      add(actions, next);
      next.focus({ preventScroll: true });
    };

    tiles.forEach((ch) => {
      const t = el("button", "g-tile", ch);
      t.type = "button";
      t.addEventListener("click", () => {
        if (ch === chars[filled]) {
          slotEls[filled].textContent = ch;
          slotEls[filled].classList.add("is-filled");
          t.classList.add("is-used");
          t.disabled = true;
          filled += 1;
          say.className = "g-say";
          say.textContent = "";
          if (filled === chars.length) finish();
        } else {
          t.classList.remove("is-wrong");
          void t.offsetWidth; // restart the shake
          t.classList.add("is-wrong");
          say.className = "g-say is-wrong";
          say.textContent = d.wrong ?? "";
        }
      });
      add(tray, t);
    });

    skip.addEventListener("click", advance);
    add(card, top, pic, slots, tray, say, actions);
    if (focus) tray.querySelector("button")?.focus({ preventScroll: true });
  };

  function advance() {
    index += 1;
    if (index >= rounds.length) renderDone();
    else renderRound(true);
  }

  showStars();
  renderRound();
}

function bubbles() {
  document.querySelectorAll<HTMLButtonElement>("[data-bubble]").forEach((b) => {
    b.addEventListener("click", () => {
      const li = b.parentElement;
      if (!li) return;
      // Alternate between two identical animations so every tap restarts it.
      const next = li.classList.contains("boing-a") ? "boing-b" : "boing-a";
      li.classList.remove("boing-a", "boing-b");
      if (!reduced) li.classList.add(next);
      const text = b.textContent?.trim();
      if (text) speak(text.replace(/[！!]/g, ""));
    });
  });
}

function joinForm() {
  const form = document.querySelector<HTMLFormElement>("[data-join-form]");
  if (!form) return;
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const d = form.dataset;
    const data = new FormData(form);
    const get = (name: string) => String(data.get(name) ?? "").trim();
    const lines = [
      [d.lParent, get("parent")],
      [d.lAge, get("age")],
      [d.lPhone, get("phone")],
      [d.lMode, get("mode")],
    ]
      .filter(([, v]) => v)
      .map(([label, v]) => `${label}: ${v}`);
    const message = get("message");
    if (message) lines.push("", `${d.lMsg}:`, message);
    const href = `mailto:${d.email}?subject=${encodeURIComponent(d.subject ?? "")}&body=${encodeURIComponent(lines.join("\n"))}`;
    location.href = href;
  });
}

const card = document.querySelector<HTMLElement>("[data-game]");
if (card) game(card);
bubbles();
joinForm();
