(() => {
  const envelopeStage = document.getElementById("envelope-stage");
  const openBtn = document.getElementById("open-envelope-btn");
  const cardStage = document.getElementById("letter-content");
  const replayBtn = document.getElementById("replay-btn");
  const ambientArt = document.getElementById("ambient-art");
  const bgMusic = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");

  const recipientDisplay = document.getElementById("recipient-display");
  const senderDisplay = document.getElementById("sender-display");
  const customNoteDisplay = document.getElementById("custom-note-display");

  const blessingText = document.getElementById("blessing-text");
  const blessingCounter = document.getElementById("blessing-counter");
  const prevBlessingBtn = document.getElementById("prev-blessing");
  const nextBlessingBtn = document.getElementById("next-blessing");

  const copyMsgBtn = document.getElementById("copy-msg-btn");
  const copyLinkBtn = document.getElementById("copy-link-btn");
  const printBtn = document.getElementById("print-btn");
  const actionToast = document.getElementById("action-toast");

  const customizeBtn = document.getElementById("customize-btn");
  const customizeModal = document.getElementById("customize-modal");
  const closeModalBtn = document.getElementById("close-modal-btn");
  const customizeForm = document.getElementById("customize-form");
  const inputRecipient = document.getElementById("input-recipient");
  const inputSender = document.getElementById("input-sender");
  const inputNote = document.getElementById("input-note");
  const resetCustomizeBtn = document.getElementById("reset-customize-btn");

  const DEFAULTS = {
    recipient: "پدرِ عزیز و بزرگوار",
    sender: "فرزند شما",
    note: "",
  };

  const BLESSINGS = [
    "«سلامتی‌تان پایدار، دل‌تان روشن و قدم‌هایتان همیشه استوار باد.»",
    "«وجودتان مایهٔ آرامش و سربلندی خانواده است؛ سایه‌تان از سر ما کم نشود.»",
    "«روزهای پیش رویتان سرشار از تندرستی، برکت و لبخندهای بی‌دغدغه باد.»",
    "«بهترین‌ها برای شما که خوبی و بزرگواری را بی‌صدا زندگی می‌کنید.»",
  ];

  let blessingIndex = 0;
  let toastTimer = null;

  const toPersianDigits = (num) =>
    String(num).replace(/\d/g, (d) => "۰۱۲۳۴۵۶۷۸۹"[d]);

  const showToast = (msg) => {
    actionToast.textContent = msg;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      actionToast.textContent = "";
    }, 3200);
  };

  const playGentleChime = () => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const notes = [392.0, 493.88, 587.33]; // G4, B4, D5 warm chord
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.0001, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.045, now + i * 0.08 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 1.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 1.3);
      });
    } catch {
      // Audio playback blocked or unavailable — fail silently.
    }
  };

  // Load personal customization from URL params (priority) or localStorage
  const getState = () => {
    const params = new URLSearchParams(window.location.search);
    const saved = JSON.parse(localStorage.getItem("fathersDayMeta") || "{}");
    return {
      recipient: (params.get("to") || saved.recipient || DEFAULTS.recipient).trim(),
      sender: (params.get("from") || saved.sender || DEFAULTS.sender).trim(),
      note: (params.get("note") || saved.note || DEFAULTS.note).trim(),
    };
  };

  const applyMeta = (meta) => {
    recipientDisplay.textContent = meta.recipient || DEFAULTS.recipient;
    senderDisplay.textContent = meta.sender || DEFAULTS.sender;
    if (meta.note) {
      customNoteDisplay.textContent = meta.note;
      customNoteDisplay.hidden = false;
    } else {
      customNoteDisplay.textContent = "";
      customNoteDisplay.hidden = true;
    }
  };

  let userPausedMusic = false;

  const setMusicUI = (playing) => {
    musicToggle.classList.toggle("is-playing", playing);
    musicToggle.setAttribute("aria-pressed", String(playing));
    musicLabel.textContent = playing ? "توقف موسیقی" : "پخش موسیقی";
  };

  const removeAutoplayUnlock = () => {
    ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
      document.removeEventListener(evt, unlockAutoplay);
    });
  };

  const startMusic = async () => {
    if (!bgMusic || musicToggle.hidden) return false;
    try {
      bgMusic.volume = 0.65;
      await bgMusic.play();
      setMusicUI(true);
      removeAutoplayUnlock();
      return true;
    } catch {
      setMusicUI(false);
      return false;
    }
  };

  function unlockAutoplay(e) {
    if (userPausedMusic) return;
    if (e && musicToggle.contains(e.target)) return;
    startMusic();
  }

  musicToggle.addEventListener("click", () => {
    if (bgMusic.paused) {
      userPausedMusic = false;
      startMusic();
    } else {
      userPausedMusic = true;
      bgMusic.pause();
      setMusicUI(false);
    }
  });

  bgMusic.addEventListener("ended", () => setMusicUI(false));
  bgMusic.addEventListener("error", () => {
    musicToggle.hidden = true;
    removeAutoplayUnlock();
  });

  // Attempt immediate autoplay; if browser blocks it, unlock on first interaction anywhere
  startMusic().then((started) => {
    if (!started && !userPausedMusic) {
      ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
        document.addEventListener(evt, unlockAutoplay, { passive: true });
      });
    }
  });

  const openEnvelope = () => {
    playGentleChime();
    startMusic();
    envelopeStage.classList.add("is-leaving");
    setTimeout(() => {
      envelopeStage.hidden = true;
      envelopeStage.classList.remove("is-leaving");
      ambientArt.classList.add("is-visible");
      cardStage.hidden = false;
      window.scrollTo({ top: 0, behavior: "auto" });
    }, 420);
  };

  const closeEnvelope = () => {
    cardStage.hidden = true;
    ambientArt.classList.remove("is-visible");
    envelopeStage.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  openBtn.addEventListener("click", openEnvelope);
  replayBtn.addEventListener("click", closeEnvelope);

  // Blessing carousel
  const renderBlessing = () => {
    blessingText.textContent = BLESSINGS[blessingIndex];
    blessingCounter.textContent = `${toPersianDigits(blessingIndex + 1)} از ${toPersianDigits(BLESSINGS.length)}`;
  };

  prevBlessingBtn.addEventListener("click", () => {
    blessingIndex = (blessingIndex - 1 + BLESSINGS.length) % BLESSINGS.length;
    renderBlessing();
  });

  nextBlessingBtn.addEventListener("click", () => {
    blessingIndex = (blessingIndex + 1) % BLESSINGS.length;
    renderBlessing();
  });

  // Copy greeting message
  const copyText = async (text, successMsg) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMsg);
    } catch {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      showToast(successMsg);
    }
  };

  copyMsgBtn.addEventListener("click", () => {
    const meta = getState();
    const noteLine = meta.note ? `\n${meta.note}\n` : "";
    const msg = `${meta.recipient}، سایه‌تان مستدام و روز پدر مبارک.\nاز همهٔ زحمات، آرامش و بزرگواری‌تان صمیمانه سپاسگزارم. آرزوی تندرستی و دلِ آرام برایتان دارم.${noteLine}\nبا عشق و احترام،\n${meta.sender}`;
    copyText(msg, "متن تبریک کپی شد و آمادهٔ ارسال است.");
  });

  copyLinkBtn.addEventListener("click", () => {
    const meta = getState();
    const url = new URL(window.location.href);
    url.search = "";
    if (meta.recipient !== DEFAULTS.recipient) url.searchParams.set("to", meta.recipient);
    if (meta.sender !== DEFAULTS.sender) url.searchParams.set("from", meta.sender);
    if (meta.note) url.searchParams.set("note", meta.note);
    copyText(url.toString(), "لینک صفحه کپی شد.");
  });

  printBtn.addEventListener("click", () => window.print());

  // Customize modal
  const openModal = () => {
    const meta = getState();
    inputRecipient.value = meta.recipient;
    inputSender.value = meta.sender;
    inputNote.value = meta.note;
    customizeModal.hidden = false;
    inputSender.focus();
  };

  const closeModal = () => {
    customizeModal.hidden = true;
    customizeBtn.focus();
  };

  customizeBtn.addEventListener("click", openModal);
  closeModalBtn.addEventListener("click", closeModal);
  customizeModal.addEventListener("click", (e) => {
    if (e.target === customizeModal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !customizeModal.hidden) closeModal();
  });

  customizeForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const meta = {
      recipient: inputRecipient.value.trim() || DEFAULTS.recipient,
      sender: inputSender.value.trim() || DEFAULTS.sender,
      note: inputNote.value.trim(),
    };
    localStorage.setItem("fathersDayMeta", JSON.stringify(meta));
    applyMeta(meta);
    closeModal();
    showToast("تغییرات با موفقیت روی کارت اعمال شد.");
  });

  resetCustomizeBtn.addEventListener("click", () => {
    localStorage.removeItem("fathersDayMeta");
    const url = new URL(window.location.href);
    url.search = "";
    window.history.replaceState({}, "", url.toString());
    applyMeta(DEFAULTS);
    closeModal();
    showToast("کارت به حالت پیش‌فرض برگشت.");
  });

  // Init
  applyMeta(getState());
  renderBlessing();
})();

