(() => {
  "use strict";

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const header = $("[data-header]");
  const progress = $(".scroll-progress span");
  const nav = $("[data-nav]");
  const navToggle = $("[data-nav-toggle]");
  const hero = $(".hero");
  const heroImage = $("[data-hero-image]");

  let ticking = false;

  const updateScrollState = () => {
    const y = window.scrollY;
    header?.classList.toggle("is-scrolled", y > 24);
    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const value = max > 0 ? Math.min(1, y / max) : 0;
      progress.style.width = `${value * 100}%`;
    }
    ticking = false;
  };

  const requestScrollUpdate = () => {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollState);
    }
  };

  updateScrollState();
  window.addEventListener("scroll", requestScrollUpdate, { passive: true });
  window.addEventListener("resize", requestScrollUpdate, { passive: true });

  const closeNavigation = () => {
    document.body.classList.remove("nav-open");
    navToggle?.setAttribute("aria-expanded", "false");
    navToggle?.setAttribute("aria-label", "打开导航");
  };

  navToggle?.addEventListener("click", () => {
    const willOpen = !document.body.classList.contains("nav-open");
    document.body.classList.toggle("nav-open", willOpen);
    navToggle.setAttribute("aria-expanded", String(willOpen));
    navToggle.setAttribute("aria-label", willOpen ? "关闭导航" : "打开导航");
  });

  $$("a", nav).forEach((link) => link.addEventListener("click", closeNavigation));

  window.addEventListener(
    "keydown",
    (event) => {
      if (event.key === "Escape") closeNavigation();
    },
    { passive: true },
  );

  const navSections = $$("main section[id]");
  const navLinks = $$("a[href^='#']", nav);

  if ("IntersectionObserver" in window) {
    const activeObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;

        navLinks.forEach((link) => {
          link.classList.toggle(
            "is-active",
            link.getAttribute("href") === `#${visible.target.id}`,
          );
        });
      },
      { rootMargin: "-28% 0px -58% 0px", threshold: [0, 0.2, 0.5] },
    );

    navSections.forEach((section) => activeObserver.observe(section));
  }

  if (!reducedMotion && window.matchMedia("(pointer: fine)").matches && hero && heroImage) {
    let heroFrame = 0;
    let pointerX = 0;
    let pointerY = 0;

    const renderParallax = () => {
      heroImage.style.transform = `scale(1.06) translate3d(${pointerX}px, ${pointerY}px, 0)`;
      heroFrame = 0;
    };

    hero.addEventListener(
      "pointermove",
      (event) => {
        const rect = hero.getBoundingClientRect();
        pointerX = ((event.clientX - rect.left) / rect.width - 0.5) * -13;
        pointerY = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
        if (!heroFrame) heroFrame = window.requestAnimationFrame(renderParallax);
      },
      { passive: true },
    );

    hero.addEventListener(
      "pointerleave",
      () => {
        pointerX = 0;
        pointerY = 0;
        if (!heroFrame) heroFrame = window.requestAnimationFrame(renderParallax);
      },
      { passive: true },
    );
  }

  const hotspotButtons = $$("[data-hotspot]");
  const hotspotPanel = $("[data-hotspot-panel]");
  const hotspotTag = $("[data-hotspot-tag]");
  const hotspotTitle = $("[data-hotspot-title]");
  const hotspotCopy = $("[data-hotspot-copy]");
  const hotspotClose = $("[data-close-hotspot]");
  const openHotspotButton = $("[data-open-hotspot]");

  const openHotspot = (index) => {
    const button = hotspotButtons[index];
    if (!button || !hotspotPanel) return;

    hotspotButtons.forEach((item, itemIndex) => {
      item.setAttribute("aria-expanded", String(itemIndex === index));
    });
    if (hotspotTag) hotspotTag.textContent = button.dataset.tag || "";
    if (hotspotTitle) hotspotTitle.textContent = button.dataset.title || "";
    if (hotspotCopy) hotspotCopy.textContent = button.dataset.copy || "";
    hotspotPanel.classList.add("is-open");
  };

  const closeHotspot = () => {
    hotspotPanel?.classList.remove("is-open");
    hotspotButtons.forEach((button) => button.setAttribute("aria-expanded", "false"));
  };

  hotspotButtons.forEach((button, index) => {
    button.addEventListener("click", () => openHotspot(index));
  });
  openHotspotButton?.addEventListener("click", () => openHotspot(0));
  hotspotClose?.addEventListener("click", closeHotspot);

  document.addEventListener("pointerdown", (event) => {
    if (
      hotspotPanel?.classList.contains("is-open") &&
      !hotspotPanel.contains(event.target) &&
      !event.target.closest("[data-hotspot]") &&
      !event.target.closest("[data-open-hotspot]")
    ) {
      closeHotspot();
    }
  });

  const stage = $(".judgement-stage");
  const stageImage = $("[data-stage-image]");
  const stageIndex = $("[data-stage-index]");
  const stageKicker = $("[data-stage-kicker]");
  const stageTitle = $("[data-stage-title]");
  const stageDescription = $("[data-stage-description]");
  const stepButtons = $$("[data-step]");
  let stageSwapTimer = 0;

  const activateStep = (index) => {
    const button = stepButtons[index];
    if (!button || !stageImage) return;

    stepButtons.forEach((item, itemIndex) => {
      item.classList.toggle("is-active", itemIndex === index);
      item.setAttribute("aria-selected", String(itemIndex === index));
    });

    window.clearTimeout(stageSwapTimer);
    stage?.classList.add("is-changing");
    stageSwapTimer = window.setTimeout(() => {
      stageImage.src = button.dataset.image || stageImage.src;
      stageImage.alt = button.dataset.alt || "";
      if (stageIndex) stageIndex.textContent = `${String(index + 1).padStart(2, "0")} / 06`;
      if (stageKicker) stageKicker.textContent = button.dataset.kicker || "";
      if (stageTitle) stageTitle.textContent = button.dataset.title || "";
      if (stageDescription) {
        stageDescription.textContent = button.dataset.description || "";
      }

      const revealStage = () => stage?.classList.remove("is-changing");
      if (stageImage.complete) {
        window.setTimeout(revealStage, 50);
      } else {
        stageImage.addEventListener("load", revealStage, { once: true });
        stageImage.addEventListener("error", revealStage, { once: true });
      }
    }, reducedMotion ? 0 : 150);
  };

  stepButtons.forEach((button, index) => {
    button.addEventListener("click", () => activateStep(index));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft"].includes(event.key)) return;
      event.preventDefault();
      const offset = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
      const target = (index + offset + stepButtons.length) % stepButtons.length;
      stepButtons[target].focus();
      activateStep(target);
    });
  });

  const toolRouteButtons = $$("[data-tool-route]");
  const toolRoutePanels = $$("[data-tool-panel]");

  const activateToolRoute = (index, moveFocus = false) => {
    const button = toolRouteButtons[index];
    if (!button) return;
    const route = button.dataset.toolRoute;

    toolRouteButtons.forEach((item, itemIndex) => {
      const selected = itemIndex === index;
      item.classList.toggle("is-active", selected);
      item.setAttribute("aria-selected", String(selected));
      if (selected && moveFocus) item.focus();
    });

    toolRoutePanels.forEach((panel) => {
      const selected = panel.dataset.toolPanel === route;
      panel.classList.toggle("is-active", selected);
      panel.hidden = !selected;
    });
  };

  toolRouteButtons.forEach((button, index) => {
    button.addEventListener("click", () => activateToolRoute(index));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
      event.preventDefault();
      const offset = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
      activateToolRoute(
        (index + offset + toolRouteButtons.length) % toolRouteButtons.length,
        true,
      );
    });
  });

  const promptModeButtons = $$("[data-prompt-mode]");
  const promptModePanels = $$("[data-prompt-panel]");

  promptModeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const mode = button.dataset.promptMode;
      promptModeButtons.forEach((item) => {
        const selected = item === button;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-selected", String(selected));
      });
      promptModePanels.forEach((panel) => {
        const selected = panel.dataset.promptPanel === mode;
        panel.classList.toggle("is-active", selected);
        panel.hidden = !selected;
      });
    });
  });

  const promptOutput = $("#prompt-output");
  const promptCopyButton = $("[data-copy-prompt]");
  const promptState = {
    type: "住宅洋房沿街透视",
    lens: "35mm 镜头、f/8、机位高 1.6 米、一点透视",
    material: "石材哑光、反射率约 8%、可见竖向雨痕",
    light: "西晒、太阳高度角约 15°、右侧逆光、5600K 傍晚",
  };

  const renderPrompt = () => {
    if (!promptOutput) return;
    promptOutput.textContent = [
      `${promptState.type}，前中后景依次为人行道与行人 / 石材与玻璃立面 / 塔楼与夕阳天空。`,
      `${promptState.lens}，画面不倾斜。`,
      `${promptState.material}，玻璃微反射天空。`,
      `${promptState.light}。傍晚通勤时分，人流稀疏；画幅按照原图比例。`,
    ].join("");
  };

  $$("[data-prompt-key]").forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.promptKey;
      promptState[key] = chip.dataset.value || "";
      $$(`[data-prompt-key="${key}"]`).forEach((item) => {
        item.classList.toggle("is-selected", item === chip);
      });
      renderPrompt();
      promptOutput?.animate(
        [
          { opacity: 0.35, transform: "translateY(6px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        { duration: reducedMotion ? 1 : 360, easing: "cubic-bezier(.22,1,.36,1)" },
      );
    });
  });

  const toast = $("[data-toast]");
  let toastTimer = 0;
  const showToast = (message = "提示词已复制") => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 1800);
  };

  const copyText = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.append(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
  };

  promptCopyButton?.addEventListener("click", async () => {
    if (!promptOutput) return;
    await copyText(promptOutput.textContent.trim());
    showToast("提示词已复制");
  });

  const storyboard = $("[data-storyboard]");
  const storyStage = $(".story-stage");
  const storyImage = $("[data-story-image]");
  const storyThumbs = $$("[data-story-index]");
  const storyCount = $("[data-story-count]");
  const storyKicker = $("[data-story-kicker]");
  const storyTitle = $("[data-story-title]");
  const storyDescription = $("[data-story-description]");
  const storyPrev = $("[data-story-prev]");
  const storyNext = $("[data-story-next]");
  let storyCurrent = 0;
  let storySwapTimer = 0;

  const setStory = (index) => {
    const button = storyThumbs[index];
    if (!button || !storyImage) return;

    storyCurrent = index;
    storyThumbs.forEach((item, itemIndex) => {
      item.classList.toggle("is-active", itemIndex === index);
      item.setAttribute("aria-selected", String(itemIndex === index));
    });

    window.clearTimeout(storySwapTimer);
    storyStage?.classList.add("is-changing");
    storySwapTimer = window.setTimeout(() => {
      storyImage.src = button.dataset.image || storyImage.src;
      storyImage.alt = button.dataset.alt || "";
      if (storyCount) {
        storyCount.textContent = `${String(index + 1).padStart(2, "0")} / 07`;
      }
      if (storyKicker) storyKicker.textContent = button.dataset.kicker || "";
      if (storyTitle) storyTitle.textContent = button.dataset.title || "";
      if (storyDescription) {
        storyDescription.textContent = button.dataset.description || "";
      }

      const revealStory = () => storyStage?.classList.remove("is-changing");
      if (storyImage.complete) {
        window.setTimeout(revealStory, 50);
      } else {
        storyImage.addEventListener("load", revealStory, { once: true });
        storyImage.addEventListener("error", revealStory, { once: true });
      }
    }, reducedMotion ? 0 : 140);
  };

  storyThumbs.forEach((button, index) => {
    button.addEventListener("click", () => setStory(index));
  });
  storyPrev?.addEventListener("click", () => {
    setStory((storyCurrent - 1 + storyThumbs.length) % storyThumbs.length);
  });
  storyNext?.addEventListener("click", () => {
    setStory((storyCurrent + 1) % storyThumbs.length);
  });
  storyboard?.addEventListener("keydown", (event) => {
    if (event.target.closest("button") || !["ArrowLeft", "ArrowRight"].includes(event.key)) {
      return;
    }
    event.preventDefault();
    if (event.key === "ArrowLeft") {
      setStory((storyCurrent - 1 + storyThumbs.length) % storyThumbs.length);
    } else {
      setStory((storyCurrent + 1) % storyThumbs.length);
    }
  });

  const compare = $("[data-compare]");
  const compareRange = $("[data-compare-range]");

  const setComparison = () => {
    if (!compare || !compareRange) return;
    compare.style.setProperty("--split", `${compareRange.value}%`);
  };
  compareRange?.addEventListener("input", setComparison);
  setComparison();

  const film = $("[data-film]");
  const videoCover = $("[data-video-start]");

  videoCover?.addEventListener("click", async () => {
    if (!film) return;
    videoCover.classList.add("is-hidden");
    try {
      await film.play();
    } catch {
      videoCover.classList.remove("is-hidden");
      film.controls = true;
      showToast("浏览器阻止了自动播放，请点击播放按钮");
    }
  });

  film?.addEventListener("ended", () => {
    if (!videoCover) return;
    film.currentTime = 0;
    videoCover.classList.remove("is-hidden");
  });

  const galleryItems = $$("[data-gallery]");
  const lightbox = $("[data-lightbox]");
  const lightboxImage = $("[data-lightbox-image]");
  const lightboxCaption = $("[data-lightbox-caption]");
  const lightboxClose = $("[data-lightbox-close]");
  const lightboxPrev = $("[data-lightbox-prev]");
  const lightboxNext = $("[data-lightbox-next]");
  let galleryCurrent = 0;
  let lastGalleryTrigger = null;

  const renderLightbox = (index) => {
    const item = galleryItems[index];
    if (!item || !lightboxImage) return;

    galleryCurrent = index;
    lightboxImage.src = item.dataset.src || "";
    lightboxImage.alt = item.dataset.alt || "";
    if (lightboxCaption) lightboxCaption.textContent = item.dataset.caption || "";
  };

  const openLightbox = (index, trigger) => {
    if (!lightbox) return;
    lastGalleryTrigger = trigger;
    renderLightbox(index);
    if (typeof lightbox.showModal === "function") {
      lightbox.showModal();
    } else {
      lightbox.setAttribute("open", "");
    }
  };

  galleryItems.forEach((item, index) => {
    item.addEventListener("click", () => openLightbox(index, item));
  });

  lightboxClose?.addEventListener("click", () => lightbox?.close());
  lightboxPrev?.addEventListener("click", () => {
    renderLightbox((galleryCurrent - 1 + galleryItems.length) % galleryItems.length);
  });
  lightboxNext?.addEventListener("click", () => {
    renderLightbox((galleryCurrent + 1) % galleryItems.length);
  });
  lightbox?.addEventListener("click", (event) => {
    if (event.target === lightbox) lightbox.close();
  });
  lightbox?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      lightboxPrev?.click();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      lightboxNext?.click();
    }
  });
  lightbox?.addEventListener("close", () => {
    lastGalleryTrigger?.focus();
  });

  const compareOpen = $("[data-compare-open]");
  const compareLightbox = $("[data-compare-lightbox]");
  const compareLightboxClose = $("[data-compare-lightbox-close]");
  const modalCompare = $("[data-modal-compare]");
  const modalCompareRange = $("[data-modal-compare-range]");

  const setModalComparison = () => {
    if (!modalCompare || !modalCompareRange) return;
    modalCompare.style.setProperty("--split", `${modalCompareRange.value}%`);
  };

  compareOpen?.addEventListener("click", () => {
    if (!compareLightbox) return;
    if (modalCompareRange) modalCompareRange.value = "50";
    setModalComparison();
    if (typeof compareLightbox.showModal === "function") {
      compareLightbox.showModal();
    } else {
      compareLightbox.setAttribute("open", "");
    }
  });

  modalCompareRange?.addEventListener("input", setModalComparison);
  compareLightboxClose?.addEventListener("click", () => compareLightbox?.close());
  compareLightbox?.addEventListener("click", (event) => {
    if (event.target === compareLightbox) compareLightbox.close();
  });
  compareLightbox?.addEventListener("close", () => compareOpen?.focus());

  if ("IntersectionObserver" in window && !reducedMotion) {
    document.body.classList.add("reveal-ready");
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -7% 0px" },
    );
    $$(".section-reveal").forEach((element) => revealObserver.observe(element));
  }
})();
