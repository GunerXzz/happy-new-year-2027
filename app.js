/**
 * Main interactive state machine for the 2027 New Year gift site.
 * States: 'opening' -> 'fakeout' -> 'countdown' -> 'fireworks' -> 'envelope' -> 'letter'
 */
(function () {
  const cfg = window.NEW_YEAR_CONFIG || {};
  const t = (str) =>
    String(str || "")
      .replaceAll("{friendName}", cfg.friendName || "Rin")
      .replaceAll("{senderName}", cfg.senderName || "Me");

  const scene = window.SceneEngine;
  const sound = window.SoundEngine;

  // DOM refs
  const appEl = document.getElementById("app");
  const canvas = document.getElementById("scene-canvas");
  const skyPrompt = document.getElementById("sky-prompt");
  const skySubprompt = document.getElementById("sky-subprompt");
  const toastBanner = document.getElementById("toast-banner");
  const wishLayer = document.getElementById("wish-lanterns-layer");

  const btnSound = document.getElementById("btn-sound");
  const btnReopenLetter = document.getElementById("btn-reopen-letter");
  const btnReplayTop = document.getElementById("btn-replay-top");

  const fakeoutOverlay = document.getElementById("fakeout-overlay");
  const fakeoutTitle = document.getElementById("fakeout-title");
  const fakeoutSubtitle = document.getElementById("fakeout-subtitle");
  const btnReadyYes = document.getElementById("btn-ready-yes");
  const btnReadyNo = document.getElementById("btn-ready-no");

  const countdownOverlay = document.getElementById("countdown-overlay");
  const countdownNum = document.getElementById("countdown-num");

  const fireworksControls = document.getElementById("fireworks-controls");
  const btnChaos = document.getElementById("btn-chaos");
  const btnOpenLetter = document.getElementById("btn-open-letter");

  const envelopeOverlay = document.getElementById("envelope-overlay");
  const envelopeBox = document.getElementById("envelope-box");
  const envelopePrompt = document.getElementById("envelope-prompt");

  const letterOverlay = document.getElementById("letter-overlay");
  const letterCard = document.getElementById("letter-card");
  const btnFlipToBack = document.getElementById("btn-flip-to-back");
  const btnFlipToFront = document.getElementById("btn-flip-to-front");
  const btnBackToSky = document.getElementById("btn-back-to-sky");
  const btnReplayAll = document.getElementById("btn-replay-all");

  const btnCinna = document.getElementById("char-cinnamoroll");
  const btnChii = document.getElementById("char-chiikawa");
  const btnHachi = document.getElementById("char-hachiware");
  const btnUsagi = document.getElementById("char-usagi");
  const bubbleCinna = document.getElementById("bubble-cinnamoroll");
  const bubbleChii = document.getElementById("bubble-chiikawa");
  const bubbleHachi = document.getElementById("bubble-hachiware");
  const bubbleUsagi = document.getElementById("bubble-usagi");

  // State
  let currentPhase = "opening";
  let releasedCount = 0;
  let dodgeCount = 0;
  let skyTapCount = 0;
  let letterUnlocked = false;
  let letterRevealTimer = null;
  let countdownTimer = null;
  let toastTimer = null;
  let chaosResetTimer = null;
  let cinnaLineIdx = 0;
  let chiiLineIdx = 0;
  let hachiLineIdx = 0;
  let usagiLineIdx = 0;
  let chaosLineIdx = 0;
  const charBubbleTimers = {};

  /* ---------------- Text & Config Population ---------------- */
  function populateCopy() {
    document.title = t(cfg.pageTitle || "Happy 2027!");

    // Fake-out modal
    fakeoutTitle.textContent = t(cfg.fakeout?.title);
    fakeoutSubtitle.textContent = t(cfg.fakeout?.subtitle);
    btnReadyYes.textContent = t(cfg.fakeout?.yesText || "YES!! 🚀");
    btnReadyNo.textContent = t(cfg.fakeout?.noStages?.[0] || "no");

    // Fireworks controls
    btnChaos.textContent = t(cfg.chaosButtonText || "⚡ CHAOS MODE");
    btnOpenLetter.textContent = t(cfg.openLetterButtonText || "💌 Open Your Letter");
    btnReopenLetter.textContent = t(cfg.reopenLetterButtonText || "💌 Letter");

    // Envelope
    envelopePrompt.textContent = t(cfg.envelopePrompt || "Tap the seal to open 💌");

    // Letter FRONT
    const f = cfg.letterFront || {};
    document.getElementById("front-badge").textContent = t(f.badge);
    document.getElementById("front-title").textContent = t(f.title);
    document.getElementById("front-subtitle").textContent = t(f.subtitle);
    document.getElementById("front-footer-note").textContent = t(f.footerNote);
    btnFlipToBack.textContent = t(f.flipButtonText || "Flip card →");

    const ul = document.getElementById("front-bullets");
    ul.innerHTML = "";
    (f.bullets || []).forEach((item) => {
      const li = document.createElement("li");
      const em = document.createElement("span");
      em.className = "report-emoji";
      em.textContent = item.emoji || "✨";
      const txt = document.createElement("span");
      txt.textContent = t(item.text);
      li.appendChild(em);
      li.appendChild(txt);
      ul.appendChild(li);
    });

    // Letter BACK
    const b = cfg.letterBack || {};
    document.getElementById("back-badge").textContent = t(b.badge);
    document.getElementById("back-greeting").textContent = t(b.greeting);
    document.getElementById("back-signoff").textContent = t(b.signoff);
    document.getElementById("back-signature").textContent = t(b.signature);
    btnFlipToFront.textContent = t(b.flipButtonText || "← Back");

    const paraWrap = document.getElementById("back-paragraphs");
    paraWrap.innerHTML = "";
    (b.paragraphs || []).forEach((pText) => {
      const p = document.createElement("p");
      p.textContent = t(pText);
      paraWrap.appendChild(p);
    });

    btnBackToSky.textContent = t(cfg.keepFireworksText || "🎆 Keep Launching Fireworks");
    btnReplayAll.textContent = t(cfg.replayText || "↺ Replay 2027");
  }

  function setPhase(phase) {
    currentPhase = phase;
    document.body.dataset.phase = phase;
    scene.setPhase(phase);
  }

  function showToast(text, duration = 3400) {
    clearTimeout(toastTimer);
    toastBanner.textContent = t(text);
    toastBanner.classList.add("is-visible");
    toastTimer = setTimeout(() => {
      toastBanner.classList.remove("is-visible");
    }, duration);
  }

  /* ---------------- Audio Unlock ---------------- */
  function unlockAudioOnce() {
    sound.unlock();
  }
  window.addEventListener("pointerdown", unlockAudioOnce, { once: true });
  window.addEventListener("keydown", unlockAudioOnce, { once: true });

  btnSound.addEventListener("click", (e) => {
    e.stopPropagation();
    const muted = sound.toggleMute();
    btnSound.textContent = muted ? "🔇" : "🔊";
    btnSound.setAttribute("aria-label", muted ? "Unmute sound" : "Mute sound");
  });

  /* ---------------- Tappable Cinnamoroll, Chiikawa, Hachiware & Usagi ---------------- */
  function triggerCharacter(key, btn, bubbleEl, lines, color) {
    sound.unlock();
    sound.playBoing();

    // Restart jump animation cleanly
    btn.classList.remove("is-jumping");
    void btn.offsetWidth;
    btn.classList.add("is-jumping", "is-happy");

    const rect = btn.getBoundingClientRect();
    scene.spawnMiniSparkles(rect.left + rect.width / 2, rect.top + rect.height * 0.36, color, 16);

    const idx =
      key === "cinna"
        ? cinnaLineIdx++
        : key === "chii"
          ? chiiLineIdx++
          : key === "hachi"
            ? hachiLineIdx++
            : usagiLineIdx++;
    const line = lines[idx % lines.length] || (key === "usagi" ? "UNA!!" : "Happy 2027! ✨");
    bubbleEl.textContent = t(line);
    bubbleEl.classList.add("is-visible");

    clearTimeout(charBubbleTimers[key]);
    charBubbleTimers[key] = setTimeout(() => {
      btn.classList.remove("is-happy");
      bubbleEl.classList.remove("is-visible");
    }, 2100);
  }

  function makeBothCheer(cinnaMsg, chiiMsg, hachiMsg = "Yay!! 💙", usagiMsg = "UNA!!") {
    bubbleCinna.textContent = cinnaMsg;
    bubbleChii.textContent = chiiMsg;
    bubbleHachi.textContent = hachiMsg;
    bubbleUsagi.textContent = usagiMsg;
    bubbleCinna.classList.add("is-visible");
    bubbleChii.classList.add("is-visible");
    bubbleHachi.classList.add("is-visible");
    bubbleUsagi.classList.add("is-visible");
    btnCinna.classList.add("is-jumping", "is-happy");
    btnChii.classList.add("is-jumping", "is-happy");
    btnHachi.classList.add("is-jumping", "is-happy");
    btnUsagi.classList.add("is-jumping", "is-happy");

    clearTimeout(charBubbleTimers.cinna);
    clearTimeout(charBubbleTimers.chii);
    clearTimeout(charBubbleTimers.hachi);
    clearTimeout(charBubbleTimers.usagi);
    charBubbleTimers.cinna = setTimeout(() => {
      btnCinna.classList.remove("is-happy", "is-jumping");
      bubbleCinna.classList.remove("is-visible");
    }, 1900);
    charBubbleTimers.chii = setTimeout(() => {
      btnChii.classList.remove("is-happy", "is-jumping");
      bubbleChii.classList.remove("is-visible");
    }, 1900);
    charBubbleTimers.hachi = setTimeout(() => {
      btnHachi.classList.remove("is-happy", "is-jumping");
      bubbleHachi.classList.remove("is-visible");
    }, 1900);
    charBubbleTimers.usagi = setTimeout(() => {
      btnUsagi.classList.remove("is-happy", "is-jumping");
      bubbleUsagi.classList.remove("is-visible");
    }, 1900);
  }

  btnCinna.addEventListener("click", (e) => {
    e.stopPropagation();
    const lines = cfg.characterLines?.cinnamoroll || ["Happy 2027! 💙"];
    triggerCharacter("cinna", btnCinna, bubbleCinna, lines, "#7fd4ff");
  });

  btnChii.addEventListener("click", (e) => {
    e.stopPropagation();
    const lines = cfg.characterLines?.chiikawa || ["YAAA! 🩷"];
    triggerCharacter("chii", btnChii, bubbleChii, lines, "#ff8fd4");
  });

  btnHachi.addEventListener("click", (e) => {
    e.stopPropagation();
    const lines = cfg.characterLines?.hachiware || ["It'll all work out in 2027!! 💙"];
    triggerCharacter("hachi", btnHachi, bubbleHachi, lines, "#64b5ff");
  });

  btnUsagi.addEventListener("click", (e) => {
    e.stopPropagation();
    const lines = cfg.characterLines?.usagi || ["UNA!!"];
    triggerCharacter("usagi", btnUsagi, bubbleUsagi, lines, "#ffe066");
  });

  /* ---------------- Stage 1: Opening Wish Lanterns ---------------- */
  function renderWishLanterns() {
    wishLayer.innerHTML = "";
    releasedCount = 0;
    const positions = [
      { left: "22%", top: "48%" },
      { left: "50%", top: "38%" },
      { left: "78%", top: "48%" },
    ];
    const items = (cfg.wishLanterns || []).slice(0, 3);

    items.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "wish-lantern";
      btn.style.left = positions[idx].left;
      btn.style.top = positions[idx].top;
      btn.setAttribute("aria-label", `Release wish lantern: ${item.label}`);

      const bubble = document.createElement("div");
      bubble.className = "wl-bubble";
      const shape = document.createElement("div");
      shape.className = "wl-lantern-shape";
      bubble.appendChild(shape);

      const label = document.createElement("span");
      label.className = "wl-label";
      label.textContent = t(item.label);

      btn.appendChild(bubble);
      btn.appendChild(label);

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (btn.classList.contains("is-popping")) return;
        sound.unlock();
        sound.playBubblePop();
        sound.playLanternRelease();

        const r = btn.getBoundingClientRect();
        scene.releaseLanternFrom(r.left + r.width / 2, r.top + r.height * 0.42);
        btn.classList.add("is-popping");
        showToast(item.toast, 3600);

        releasedCount++;
        if (releasedCount === 1) {
          makeBothCheer("Ooh, shiny! ✨", "Up up up! 🫧", "So bright!! 💙", "Una! ✨");
        } else if (releasedCount === 2) {
          makeBothCheer("One more left! 💙", "Go go go! 🩷", "Almost there!! ✨", "UNA!! 🫧");
        } else if (releasedCount >= items.length) {
          makeBothCheer("All three! ✨", "Waaahhh!! 🎆", "We did it!! 🐱", "UNAAAA!! 🎆");
          skySubprompt.textContent = "Get ready...";
          setTimeout(() => {
            if (currentPhase === "opening") openFakeout();
          }, 1350);
        }
      });

      wishLayer.appendChild(btn);
    });
  }

  /* ---------------- Stage 2: Playful Fake-Out ---------------- */
  function openFakeout() {
    setPhase("fakeout");
    dodgeCount = 0;
    btnReadyNo.classList.remove("is-dodging", "is-converted");
    btnReadyNo.style.left = "";
    btnReadyNo.style.top = "";
    btnReadyNo.textContent = t(cfg.fakeout?.noStages?.[0] || "no (scared)");
    fakeoutOverlay.classList.add("is-open");
    fakeoutOverlay.setAttribute("aria-hidden", "false");
  }

  function dodgeNoButton(e) {
    const stages = cfg.fakeout?.noStages || ["no", "too slow!", "ok fine click YES ✨"];
    if (dodgeCount >= 5) {
      // Converts into YES so nobody gets stuck!
      btnReadyNo.classList.add("is-converted");
      btnReadyNo.textContent = t(stages[stages.length - 1] || "ok fine click YES ✨");
      return;
    }

    if (e) e.preventDefault();
    sound.unlock();
    sound.playBoing();
    dodgeCount++;

    const stageIdx = Math.min(dodgeCount, stages.length - 1);
    btnReadyNo.textContent = t(stages[stageIdx]);

    if (dodgeCount >= 5) {
      btnReadyNo.classList.add("is-converted");
    }

    const rect = btnReadyNo.getBoundingClientRect();
    const bw = Math.max(rect.width, 130);
    const bh = Math.max(rect.height, 44);
    const margin = 20;
    const minX = margin;
    const maxX = Math.max(margin, window.innerWidth - bw - margin);
    const minY = margin + 52;
    const maxY = Math.max(minY, window.innerHeight - bh - margin);

    const curX = e?.clientX ?? rect.left + rect.width / 2;
    const curY = e?.clientY ?? rect.top + rect.height / 2;

    let nx = minX + Math.random() * (maxX - minX);
    let ny = minY + Math.random() * (maxY - minY);
    for (let tries = 0; tries < 6; tries++) {
      if (Math.hypot(nx - curX, ny - curY) > 120) break;
      nx = minX + Math.random() * (maxX - minX);
      ny = minY + Math.random() * (maxY - minY);
    }

    btnReadyNo.classList.add("is-dodging");
    btnReadyNo.style.left = `${Math.round(nx)}px`;
    btnReadyNo.style.top = `${Math.round(ny)}px`;
  }

  btnReadyNo.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse" && dodgeCount < 5) dodgeNoButton(e);
  });

  btnReadyNo.addEventListener("click", (e) => {
    e.stopPropagation();
    if (dodgeCount >= 5) {
      startCountdown();
    } else {
      dodgeNoButton(e);
    }
  });

  btnReadyYes.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.unlock();
    sound.playBubblePop();
    startCountdown();
  });

  /* ---------------- Stage 3: Countdown ---------------- */
  function startCountdown() {
    fakeoutOverlay.classList.remove("is-open");
    fakeoutOverlay.setAttribute("aria-hidden", "true");
    btnReadyNo.classList.remove("is-dodging", "is-converted");
    btnReadyNo.style.left = "";
    btnReadyNo.style.top = "";

    setPhase("countdown");
    skyPrompt.textContent = "Look up ✨";
    skySubprompt.textContent = "Almost 2027...";

    countdownOverlay.classList.add("is-open");
    countdownOverlay.setAttribute("aria-hidden", "false");

    let n = 5;
    const step = () => {
      if (n <= 0) {
        countdownOverlay.classList.remove("is-open");
        countdownOverlay.setAttribute("aria-hidden", "true");
        sound.playCountdownTick(true);
        startFireworksPhase();
        return;
      }
      countdownNum.textContent = String(n);
      countdownNum.classList.remove("tick-pop");
      void countdownNum.offsetWidth;
      countdownNum.classList.add("tick-pop");
      sound.playCountdownTick(false);
      n--;
      countdownTimer = setTimeout(step, 800);
    };
    step();
  }

  /* ---------------- Stage 4: 2027 Reveal & Fireworks ---------------- */
  function startFireworksPhase() {
    setPhase("fireworks");
    document.body.classList.add("sparklers-on");
    skyTapCount = 0;

    skyPrompt.textContent = t(cfg.fireworksHeadline || "Happy New Year 2027!");
    skySubprompt.textContent = t(cfg.fireworksSubtext || "Tap anywhere in the sky for neon fireworks ✨");

    fireworksControls.classList.remove("hidden");
    btnOpenLetter.classList.toggle("hidden", !letterUnlocked);

    scene.launch2027Formation();
    makeBothCheer("HAPPY 2027!! 💙", "YAAAA!! 🎆🩷", "HAPPY 2027!! ✨", "UNAAAA!! 🎆");

    // Reveal the "Open Your Letter" button after 4 seconds (or 3 taps)
    clearTimeout(letterRevealTimer);
    if (!letterUnlocked) {
      letterRevealTimer = setTimeout(revealOpenLetterBtn, 4000);
    }
  }

  function revealOpenLetterBtn() {
    if (currentPhase !== "fireworks" && currentPhase !== "letter") return;
    letterUnlocked = true;
    btnOpenLetter.classList.remove("hidden");
    if (currentPhase === "fireworks") {
      showToast("Hey, you got a letter! 💌", 3200);
    }
  }

  // Click/tap sky canvas: pop bubbles in any phase, launch fireworks in fireworks phase!
  canvas.addEventListener("pointerdown", (e) => {
    sound.unlock();
    const x = e.clientX;
    const y = e.clientY;

    if (currentPhase === "opening") {
      if (scene.tryPopBubbleAt(x, y)) {
        sound.playBubblePop();
      } else {
        scene.spawnMiniSparkles(x, y, Math.random() < 0.5 ? "#ff9be0" : "#8ee2ff", 10);
      }
      return;
    }

    if (currentPhase === "fireworks") {
      scene.launchFireworkAt(x, y, null, Math.random() < 0.3);
      skyTapCount++;
      if (skyTapCount >= 3 && !letterUnlocked) {
        revealOpenLetterBtn();
      }
    }
  });

  // CHAOS MODE button
  btnChaos.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.unlock();
    scene.triggerChaosBurst();

    appEl.classList.remove("chaos-shake");
    void appEl.offsetWidth;
    appEl.classList.add("chaos-shake");
    document.body.classList.add("chaos-active");

    const banners = cfg.chaosBanners || ["HAPPY 2027!! 🎉"];
    showToast(banners[chaosLineIdx++ % banners.length], 3400);
    makeBothCheer("WHOAAA!! 💥", "SO PRETTY!! 🎆", "SO MANY!! ✨", "UNA UNA UNAAA!! 💥");

    clearTimeout(chaosResetTimer);
    chaosResetTimer = setTimeout(() => {
      document.body.classList.remove("chaos-active");
      appEl.classList.remove("chaos-shake");
    }, 3200);
  });

  btnOpenLetter.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.unlock();
    sound.playLanternRelease();
    openEnvelopePhase();
  });

  /* ---------------- Stage 5: Lantern Envelope -> Flippable Letter ---------------- */
  function openEnvelopePhase() {
    setPhase("envelope");
    fireworksControls.classList.add("hidden");
    envelopeBox.classList.remove("is-opening");
    letterCard.classList.remove("is-flipped");

    // Re-trigger descend animation
    const delivery = document.getElementById("envelope-delivery");
    delivery.style.animation = "none";
    void delivery.offsetWidth;
    delivery.style.animation = "";

    envelopeOverlay.classList.add("is-open");
    envelopeOverlay.setAttribute("aria-hidden", "false");
    skyPrompt.textContent = "A little note for you 🫧";
    skySubprompt.textContent = "";
  }

  envelopeBox.addEventListener("click", (e) => {
    e.stopPropagation();
    if (envelopeBox.classList.contains("is-opening")) return;
    sound.unlock();
    sound.playEnvelopeOpen();
    envelopeBox.classList.add("is-opening");

    const rect = envelopeBox.getBoundingClientRect();
    scene.spawnMiniSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, "#ff8fd4", 26);
    scene.spawnMiniSparkles(rect.left + rect.width / 2, rect.top + rect.height / 2, "#7fd4ff", 22);

    setTimeout(() => {
      envelopeOverlay.classList.remove("is-open");
      envelopeOverlay.setAttribute("aria-hidden", "true");
      openLetterOverlay();
    }, 760);
  });

  function openLetterOverlay() {
    setPhase("letter");
    letterUnlocked = true;
    letterOverlay.classList.add("is-open");
    letterOverlay.setAttribute("aria-hidden", "false");
    btnReopenLetter.classList.remove("hidden");
    btnReplayTop.classList.remove("hidden");
    skyPrompt.textContent = t(cfg.fireworksHeadline || "Happy New Year 2027!");
    skySubprompt.textContent = "";
  }

  btnFlipToBack.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.unlock();
    sound.playCardFlip();
    letterCard.classList.add("is-flipped");
  });

  btnFlipToFront.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.unlock();
    sound.playCardFlip();
    letterCard.classList.remove("is-flipped");
  });

  btnBackToSky.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.unlock();
    letterOverlay.classList.remove("is-open");
    letterOverlay.setAttribute("aria-hidden", "true");
    setPhase("fireworks");
    fireworksControls.classList.remove("hidden");
    btnOpenLetter.classList.remove("hidden");
    skyPrompt.textContent = t(cfg.fireworksHeadline || "Happy New Year 2027!");
    skySubprompt.textContent = t(cfg.fireworksSubtext || "Tap anywhere in the sky for neon fireworks ✨");
  });

  btnReopenLetter.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.unlock();
    sound.playCardFlip();
    openLetterOverlay();
  });

  /* ---------------- Replay Everything ---------------- */
  function replayAll() {
    clearTimeout(countdownTimer);
    clearTimeout(letterRevealTimer);
    clearTimeout(chaosResetTimer);
    clearTimeout(toastTimer);

    fakeoutOverlay.classList.remove("is-open");
    fakeoutOverlay.setAttribute("aria-hidden", "true");
    countdownOverlay.classList.remove("is-open");
    countdownOverlay.setAttribute("aria-hidden", "true");
    envelopeOverlay.classList.remove("is-open");
    envelopeOverlay.setAttribute("aria-hidden", "true");
    letterOverlay.classList.remove("is-open");
    letterOverlay.setAttribute("aria-hidden", "true");

    fireworksControls.classList.add("hidden");
    btnOpenLetter.classList.add("hidden");
    btnReopenLetter.classList.add("hidden");
    btnReplayTop.classList.add("hidden");
    toastBanner.classList.remove("is-visible");

    document.body.classList.remove("sparklers-on", "chaos-active");
    appEl.classList.remove("chaos-shake");
    letterCard.classList.remove("is-flipped");
    envelopeBox.classList.remove("is-opening");

    letterUnlocked = false;
    dodgeCount = 0;
    skyTapCount = 0;
    scene.reset();
    setPhase("opening");
    skyPrompt.textContent = t(cfg.openingPrompt);
    skySubprompt.textContent = t(cfg.openingHint);
    renderWishLanterns();
  }

  btnReplayAll.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.unlock();
    sound.playBubblePop();
    replayAll();
  });

  btnReplayTop.addEventListener("click", (e) => {
    e.stopPropagation();
    sound.unlock();
    sound.playBubblePop();
    replayAll();
  });

  /* ---------------- Boot ---------------- */
  populateCopy();
  scene.init(canvas);
  setPhase("opening");
  skyPrompt.textContent = t(cfg.openingPrompt);
  skySubprompt.textContent = t(cfg.openingHint);
  renderWishLanterns();
})();
