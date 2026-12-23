(function () {
  "use strict";

  var cfg = window.MOSO_CONFIG;
  if (!cfg) return;

  function getByPath(obj, path) {
    return path.split(".").reduce(function (acc, key) {
      return acc && acc[key] !== undefined ? acc[key] : undefined;
    }, obj);
  }

  function showToast(message) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2600);
  }

  // 1. Bind config values into DOM
  function bindConfig() {
    document.querySelectorAll("[data-bind]").forEach(function (el) {
      var val = getByPath(cfg, el.getAttribute("data-bind"));
      if (val !== undefined) el.textContent = val;
    });

    document.querySelectorAll("[data-bind-href]").forEach(function (el) {
      var val = getByPath(cfg, el.getAttribute("data-bind-href"));
      if (val) el.setAttribute("href", val);
    });

    document.querySelectorAll("[data-bind-mailto]").forEach(function (el) {
      var val = getByPath(cfg, el.getAttribute("data-bind-mailto"));
      if (val) el.setAttribute("href", "mailto:" + val);
    });

    var yearEl = document.getElementById("currentYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    // Render live Shopee / TikTok Shop links when configured
    var channelLinks = document.getElementById("channelLinks");
    if (channelLinks && cfg.ecommerceChannels) {
      var hasShopee = Boolean(cfg.ecommerceChannels.shopeeUrl);
      var hasTiktok = Boolean(cfg.ecommerceChannels.tiktokUrl);
      if (hasShopee || hasTiktok) {
        channelLinks.innerHTML = "";
        var liveBadge = document.createElement("span");
        liveBadge.className = "channel-pill live";
        liveBadge.innerHTML = '<span class="status-dot"></span>mosopaper.com • B2B đang mở';
        channelLinks.appendChild(liveBadge);

        if (hasShopee) {
          var s = document.createElement("a");
          s.href = cfg.ecommerceChannels.shopeeUrl;
          s.target = "_blank";
          s.rel = "noopener";
          s.className = "btn btn-secondary btn-sm";
          s.textContent = "Gian hàng Shopee";
          channelLinks.appendChild(s);
        }
        if (hasTiktok) {
          var t = document.createElement("a");
          t.href = cfg.ecommerceChannels.tiktokUrl;
          t.target = "_blank";
          t.rel = "noopener";
          t.className = "btn btn-secondary btn-sm";
          t.textContent = "TikTok Shop";
          channelLinks.appendChild(t);
        }
      }
    }
  }

  // 2. Floating Glass Header (dark over hero -> frosted pearl over light chapters) + Mobile menu
  function setupNavigation() {
    var header = document.getElementById("siteHeader");
    var hero = document.querySelector(".hero");
    var toggle = document.getElementById("mobileToggle");
    var menu = document.getElementById("mobileMenu");

    function updateHeaderState() {
      if (!header) return;
      var threshold = hero ? Math.max(240, hero.offsetHeight - 110) : 520;
      header.classList.toggle("scrolled", (window.scrollY || 0) > threshold);
    }

    window.addEventListener("scroll", updateHeaderState, { passive: true });
    window.addEventListener("resize", updateHeaderState, { passive: true });
    updateHeaderState();

    if (toggle && menu) {
      toggle.addEventListener("click", function () {
        var open = menu.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(open));
        menu.setAttribute("aria-hidden", String(!open));
      });

      menu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          menu.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
          menu.setAttribute("aria-hidden", "true");
        });
      });
    }
  }

  // 3. Dynamic Gallery + Tight-Fit Lightbox (Prev/Next + Arrow keys + zero empty img src)
  function setupGalleryAndLightbox() {
    var items = cfg.gallery || [];
    var thumbsWrap = document.getElementById("galleryThumbs");
    var mainImg = document.getElementById("galleryMainImg");
    var mainWrap = document.getElementById("galleryMain");
    var captionEl = document.getElementById("galleryCaptionText");
    var indexPill = document.getElementById("galleryIndexPill");
    var zoomBtn = document.getElementById("galleryZoomBtn");

    var lightbox = document.getElementById("lightbox");
    var lbStage = document.getElementById("lightboxStage");
    var lbCap = document.getElementById("lightboxCaption");
    var lbCounter = document.getElementById("lightboxCounter");
    var lbClose = document.getElementById("lightboxClose");
    var lbPrev = document.getElementById("lightboxPrev");
    var lbNext = document.getElementById("lightboxNext");

    var activeGalleryIndex = 0;
    var activeLbIndex = 0;

    function setGallery(idx, animate) {
      if (!items[idx]) return;
      activeGalleryIndex = idx;
      var item = items[idx];

      function applyContent() {
        if (mainImg) {
          mainImg.src = item.src;
          mainImg.alt = item.alt;
          mainImg.classList.remove("is-swapping");
        }
        if (captionEl) {
          var parts = item.caption.split(" — ");
          if (parts.length > 1) {
            captionEl.innerHTML = "";
            var strong = document.createElement("strong");
            strong.textContent = parts[0];
            captionEl.appendChild(strong);
            captionEl.appendChild(document.createTextNode(" — " + parts.slice(1).join(" — ")));
          } else {
            captionEl.textContent = item.caption;
          }
        }
      }

      if (indexPill && items.length) {
        var cur = idx + 1 < 10 ? "0" + (idx + 1) : String(idx + 1);
        var tot = items.length < 10 ? "0" + items.length : String(items.length);
        indexPill.textContent = cur + " / " + tot;
      }

      if (thumbsWrap) {
        thumbsWrap.querySelectorAll(".thumb-btn").forEach(function (b, i) {
          b.classList.toggle("active", i === idx);
        });
      }

      if (animate && mainImg && !prefersReducedMotion()) {
        mainImg.classList.add("is-swapping");
        clearTimeout(setGallery._swapTimer);
        setGallery._swapTimer = setTimeout(applyContent, 110);
      } else {
        applyContent();
      }
    }

    if (thumbsWrap && items.length) {
      thumbsWrap.innerHTML = "";
      items.forEach(function (item, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "thumb-btn" + (idx === 0 ? " active" : "");
        btn.setAttribute("aria-label", "Xem ảnh: " + item.caption);
        var img = document.createElement("img");
        img.src = item.src;
        img.alt = item.alt;
        btn.appendChild(img);
        btn.addEventListener("click", function () {
          if (idx !== activeGalleryIndex) setGallery(idx, true);
        });
        thumbsWrap.appendChild(btn);
      });
      setGallery(0, false);
    }

    function renderLightbox(idx) {
      if (!lbStage || !items.length) return;
      activeLbIndex = (idx + items.length) % items.length;
      var item = items[activeLbIndex];
      lbStage.innerHTML = "";
      var img = document.createElement("img");
      img.src = item.src;
      img.alt = item.alt;
      lbStage.appendChild(img);
      if (lbCap) lbCap.textContent = item.caption;
      if (lbCounter) lbCounter.textContent = activeLbIndex + 1 + " / " + items.length;
    }

    function openLightbox(idx) {
      if (!lightbox) return;
      renderLightbox(idx);
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove("open");
      if (lbStage) lbStage.innerHTML = "";
      document.body.style.overflow = "";
    }

    if (mainWrap) {
      mainWrap.addEventListener("click", function () {
        openLightbox(activeGalleryIndex);
      });
      mainWrap.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(activeGalleryIndex);
        }
      });
    }

    if (zoomBtn) {
      zoomBtn.addEventListener("click", function () {
        openLightbox(activeGalleryIndex);
      });
    }

    document.querySelectorAll("[data-lightbox-index]").forEach(function (el) {
      var idx = parseInt(el.getAttribute("data-lightbox-index"), 10) || 0;
      el.addEventListener("click", function () {
        openLightbox(idx);
      });
      el.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openLightbox(idx);
        }
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) {
      lbPrev.addEventListener("click", function (e) {
        e.stopPropagation();
        renderLightbox(activeLbIndex - 1);
      });
    }
    if (lbNext) {
      lbNext.addEventListener("click", function (e) {
        e.stopPropagation();
        renderLightbox(activeLbIndex + 1);
      });
    }
    if (lightbox) {
      lightbox.addEventListener("click", function (e) {
        if (e.target === lightbox || e.target === lbStage) closeLightbox();
      });
    }
    document.addEventListener("keydown", function (e) {
      if (!lightbox || !lightbox.classList.contains("open")) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") renderLightbox(activeLbIndex - 1);
      if (e.key === "ArrowRight") renderLightbox(activeLbIndex + 1);
    });
  }

  // 4. Quality Test Tabs
  function setupTabs() {
    var btns = document.querySelectorAll(".tab-btn");
    var panels = document.querySelectorAll(".tab-panel");

    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-tab");
        btns.forEach(function (b) {
          var active = b === btn;
          b.classList.toggle("active", active);
          b.setAttribute("aria-selected", String(active));
        });
        panels.forEach(function (p) {
          p.classList.toggle("active", p.id === target);
        });
      });
    });
  }

  // 5. B2B Monthly Volume Estimator (exact math: 6 rolls/pack, 16 packs/carton = 96 rolls, 120g/roll)
  function setupCalculator() {
    var typeBtns = document.querySelectorAll("#calcTypes .calc-type-btn");
    var labelEl = document.getElementById("calcUnitLabel");
    var rangeEl = document.getElementById("calcRange");
    var inputEl = document.getElementById("calcInput");
    var noteEl = document.getElementById("calcNote");

    var cartonsEl = document.getElementById("calcCartons");
    var cartonSubEl = document.getElementById("calcCartonSub");
    var rollsEl = document.getElementById("calcRolls");
    var packsEl = document.getElementById("calcPacks");
    var kgEl = document.getElementById("calcKg");
    var applyBtn = document.getElementById("calcApplyBtn");

    var packsPerCarton = cfg.product.packsPerCarton; // 16
    var rollsPerCarton = cfg.product.rollsPerCarton; // 96
    var gramsPerRoll = cfg.product.gramsPerRoll; // 120

    var currentType = "hotel";
    var lastResult = {
      cartons: 2,
      rolls: 192,
      packs: 32,
      kgText: "23,04",
      typeLabel: "Khách sạn / Homestay",
      optionValue: "Khách sạn / Homestay",
      qty: 20,
      unitLabel: "Số phòng lưu trú"
    };

    function formatNumber(num, decimals) {
      return num.toLocaleString("vi-VN", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    }

    function prefersReducedMotion() {
      return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    var countAnimId = null;
    var prevDisplay = { cartons: 2, rolls: 192, packs: 32, kg: 23.04 };

    function renderCalcNumbers(c, r, p, k) {
      if (cartonsEl) cartonsEl.textContent = formatNumber(Math.round(c), 0) + " thùng";
      if (rollsEl) rollsEl.textContent = formatNumber(Math.round(r), 0);
      if (packsEl) packsEl.textContent = formatNumber(Math.round(p), 0);
      if (kgEl) kgEl.textContent = formatNumber(k, 2);
    }

    function animateNumbers(target, immediate) {
      if (countAnimId) {
        cancelAnimationFrame(countAnimId);
        countAnimId = null;
      }
      if (immediate || prefersReducedMotion()) {
        prevDisplay = { cartons: target.cartons, rolls: target.rolls, packs: target.packs, kg: target.kg };
        renderCalcNumbers(target.cartons, target.rolls, target.packs, target.kg);
        return;
      }
      var startVals = {
        cartons: prevDisplay.cartons,
        rolls: prevDisplay.rolls,
        packs: prevDisplay.packs,
        kg: prevDisplay.kg
      };
      var duration = 260;
      var t0 = performance.now();

      function tick(now) {
        var progress = Math.min(1, (now - t0) / duration);
        var eased = 1 - Math.pow(1 - progress, 3);
        var curC = startVals.cartons + (target.cartons - startVals.cartons) * eased;
        var curR = startVals.rolls + (target.rolls - startVals.rolls) * eased;
        var curP = startVals.packs + (target.packs - startVals.packs) * eased;
        var curK = startVals.kg + (target.kg - startVals.kg) * eased;
        renderCalcNumbers(curC, curR, curP, curK);
        if (progress < 1) {
          countAnimId = requestAnimationFrame(tick);
        } else {
          prevDisplay = { cartons: target.cartons, rolls: target.rolls, packs: target.packs, kg: target.kg };
          renderCalcNumbers(target.cartons, target.rolls, target.packs, target.kg);
          countAnimId = null;
        }
      }
      countAnimId = requestAnimationFrame(tick);
    }

    var firstCalcRender = true;

    function updateCalc() {
      var preset = cfg.calculatorPresets[currentType];
      if (!preset) return;
      var value = parseInt(inputEl.value, 10);
      if (isNaN(value) || value < preset.min) value = preset.min;
      if (value > preset.max) value = preset.max;

      var cartons;
      var rawRolls;
      if (preset.isDirectCarton) {
        cartons = value;
        rawRolls = cartons * rollsPerCarton;
        if (cartonSubEl) {
          cartonSubEl.textContent =
            "Tương đương " + formatNumber(cartons * packsPerCarton, 0) + " lốc nguyên kiện giao sỉ";
        }
      } else {
        rawRolls = Math.ceil(value * preset.rollsPerUnitPerMonth);
        cartons = Math.max(1, Math.ceil(rawRolls / rollsPerCarton));
        var totalRollsRounded = cartons * rollsPerCarton;
        if (cartonSubEl) {
          cartonSubEl.textContent =
            "Ước tính ~" +
            formatNumber(rawRolls, 0) +
            " cuộn → làm tròn " +
            cartons +
            " thùng (" +
            formatNumber(totalRollsRounded, 0) +
            " cuộn)";
        }
      }

      var finalRolls = cartons * rollsPerCarton;
      var finalPacks = cartons * packsPerCarton;
      var finalKg = (finalRolls * gramsPerRoll) / 1000;
      var kgFormatted = formatNumber(finalKg, 2);

      // Update synchronous result immediately so "Apply to form" is always exact
      lastResult = {
        cartons: cartons,
        rolls: finalRolls,
        packs: finalPacks,
        kgText: kgFormatted,
        typeLabel: preset.label,
        optionValue: preset.optionValue,
        qty: value,
        unitLabel: preset.unitLabel
      };

      if (rangeEl) {
        var rMin = Number(rangeEl.min) || 1;
        var rMax = Number(rangeEl.max) || 200;
        var rVal = Math.min(Math.max(Number(rangeEl.value) || rMin, rMin), rMax);
        var pct = rMax > rMin ? ((rVal - rMin) / (rMax - rMin)) * 100 : 0;
        rangeEl.style.setProperty("--range-pct", pct.toFixed(1) + "%");
      }

      animateNumbers({ cartons: cartons, rolls: finalRolls, packs: finalPacks, kg: finalKg }, firstCalcRender);
      firstCalcRender = false;
    }

    function selectType(type) {
      var preset = cfg.calculatorPresets[type];
      if (!preset) return;
      currentType = type;

      typeBtns.forEach(function (b) {
        b.classList.toggle("active", b.getAttribute("data-type") === type);
      });

      if (labelEl) labelEl.textContent = "2. " + preset.unitLabel;
      if (noteEl) noteEl.textContent = preset.note;
      if (rangeEl) {
        rangeEl.min = String(preset.min);
        rangeEl.max = String(Math.min(preset.max, 300));
        rangeEl.value = String(preset.defaultValue);
      }
      if (inputEl) {
        inputEl.min = String(preset.min);
        inputEl.max = String(preset.max);
        inputEl.value = String(preset.defaultValue);
      }
      updateCalc();
    }

    typeBtns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        selectType(btn.getAttribute("data-type"));
      });
    });

    if (rangeEl && inputEl) {
      rangeEl.addEventListener("input", function () {
        inputEl.value = rangeEl.value;
        updateCalc();
      });
      inputEl.addEventListener("input", function () {
        var v = parseInt(inputEl.value, 10);
        if (!isNaN(v)) {
          rangeEl.value = String(Math.min(Math.max(v, Number(rangeEl.min)), Number(rangeEl.max)));
          updateCalc();
        }
      });
      inputEl.addEventListener("blur", updateCalc);
    }

    if (applyBtn) {
      applyBtn.addEventListener("click", function () {
        var partnerSelect = document.getElementById("partnerType");
        var cartonsField = document.getElementById("cartonsEstimate");
        var notesField = document.getElementById("notes");
        var formSection = document.getElementById("bao-gia");

        if (partnerSelect && lastResult.optionValue) {
          partnerSelect.value = lastResult.optionValue;
        }
        if (cartonsField) {
          cartonsField.value =
            lastResult.cartons +
            " thùng/tháng (" +
            lastResult.packs +
            " lốc = " +
            lastResult.rolls +
            " gói • " +
            lastResult.kgText +
            " kg tịnh)";
        }
        if (notesField && !notesField.value.trim()) {
          notesField.value =
            "Dự trù theo công cụ ước tính: " +
            lastResult.typeLabel +
            " (" +
            lastResult.unitLabel +
            ": " +
            lastResult.qty +
            "). Vui lòng gửi báo giá sỉ & lịch gửi mẫu thử QT-MS120G.";
        }
        if (formSection) formSection.scrollIntoView({ behavior: "smooth" });
        showToast("Đã điền " + lastResult.cartons + " thùng/tháng vào form báo giá");
      });
    }

    selectType("hotel");
  }

  // 6. Preset buttons linking into Quote Form
  function setupPresetButtons() {
    document.querySelectorAll("[data-preset-type]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var select = document.getElementById("partnerType");
        if (select) select.value = btn.getAttribute("data-preset-type");
      });
    });

    document.querySelectorAll("[data-preset-need]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var select = document.getElementById("needType");
        if (select) select.value = btn.getAttribute("data-preset-need");
      });
    });
  }

  // 7. B2B Quote Form validation + mailto + Zalo copy
  function setupForm() {
    var form = document.getElementById("b2bForm");
    var errorEl = document.getElementById("formError");
    var resultEl = document.getElementById("formResult");
    var mailtoEl = document.getElementById("mailtoAction");
    var copyZaloBtn = document.getElementById("copyZaloBtn");
    var previewEl = document.getElementById("summaryPreview");

    var latestSummary = "";
    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (errorEl) errorEl.textContent = "";

      var partnerType = form.partnerType.value.trim();
      var needType = form.needType.value.trim();
      var fullName = form.fullName.value.trim();
      var companyName = form.companyName.value.trim();
      var phone = form.phone.value.trim();
      var email = form.email.value.trim();
      var cartonsEstimate = form.cartonsEstimate.value.trim();
      var notes = form.notes.value.trim();

      if (!fullName) {
        errorEl.textContent = "Vui lòng nhập Họ và tên người liên hệ.";
        form.fullName.focus();
        return;
      }
      if (!phone || phone.replace(/\D/g, "").length < 8) {
        errorEl.textContent = "Vui lòng nhập Số điện thoại / Zalo hợp lệ.";
        form.phone.focus();
        return;
      }
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errorEl.textContent = "Vui lòng nhập địa chỉ Email hợp lệ để nhận báo giá.";
        form.email.focus();
        return;
      }

      var subject =
        "[MOSO B2B] " + needType + " — " + (companyName || fullName) + " (" + partnerType + ")";

      var lines = [
        "Kính gửi bộ phận B2B MOSO (" + cfg.product.sku + " • " + cfg.brand.domain + "),",
        "",
        "Tôi muốn gửi yêu cầu hợp tác với thông tin sau:",
        "- Nhu cầu: " + needType,
        "- Nhóm đối tác: " + partnerType,
        "- Người liên hệ: " + fullName,
        "- Công ty / Cơ sở: " + (companyName || "(Chưa cung cấp)"),
        "- SĐT / Zalo: " + phone,
        "- Email: " + email,
        "- Sản lượng dự kiến: " + (cartonsEstimate || "(Chưa ước tính)"),
        "- Ghi chú thêm: " + (notes || "(Không có)"),
        "",
        "Mong nhận phản hồi báo giá và thông tin mẫu thử. Trân trọng!"
      ];

      latestSummary = lines.join("\n");

      var mailtoHref =
        "mailto:" +
        cfg.contact.email +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(latestSummary);

      if (mailtoEl) {
        mailtoEl.setAttribute("href", mailtoHref);
        mailtoEl.textContent = "Gửi qua Email (" + cfg.contact.email + ")";
      }
      if (previewEl) previewEl.textContent = latestSummary;
      if (resultEl) {
        resultEl.classList.add("visible");
        resultEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      if (cfg.webhookUrl) {
        try {
          fetch(cfg.webhookUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              createdAt: new Date().toISOString(),
              source: cfg.brand.domain,
              sku: cfg.product.sku,
              partnerType: partnerType,
              needType: needType,
              fullName: fullName,
              companyName: companyName,
              phone: phone,
              email: email,
              cartonsEstimate: cartonsEstimate,
              notes: notes
            })
          }).catch(function () {});
        } catch (err) {}
      }

      showToast("Đã tạo sẵn nội dung gửi Email / Zalo");
    });

    if (copyZaloBtn) {
      copyZaloBtn.addEventListener("click", function () {
        if (!latestSummary) return;

        function finishCopy() {
          showToast("Đã sao chép nội dung — đang mở Zalo " + cfg.contact.phoneDisplay);
          window.open(cfg.contact.zaloUrl, "_blank", "noopener");
        }

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(latestSummary)
            .then(finishCopy)
            .catch(function () {
              fallbackCopy(latestSummary);
              finishCopy();
            });
        } else {
          fallbackCopy(latestSummary);
          finishCopy();
        }
      });
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    try {
      document.execCommand("copy");
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function prefersReducedMotion() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  // 8. Safe Scroll Reveal Choreography (.reveal & [data-reveal])
  function setupReveal() {
    var els = document.querySelectorAll(".reveal, [data-reveal]");
    if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
      els.forEach(function (el) {
        el.classList.add("in-view");
      });
      return;
    }

    document.body.classList.add("js-ready");

    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.04, rootMargin: "0px 0px -24px 0px" }
    );

    var vh = window.innerHeight || 900;
    els.forEach(function (el) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.96 && rect.bottom > 0) {
        el.classList.add("in-view");
      } else {
        obs.observe(el);
      }
    });
  }

  // 9. Scroll Progress Bar, Active Nav Spy, Hero Parallax & Back-to-Top
  function setupScrollProgressAndSpy() {
    var progressBar = document.getElementById("scrollProgress");
    var backToTop = document.getElementById("backToTop");
    var heroImg = document.querySelector(".hero-image-card img");
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.main-nav a[href^="#"]'));
    var sections = navLinks
      .map(function (a) {
        var id = a.getAttribute("href").slice(1);
        var target = document.getElementById(id);
        return target ? { link: a, el: target } : null;
      })
      .filter(Boolean);

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        var y = window.scrollY || window.pageYOffset || 0;
        var docH = document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docH > 0 ? Math.min(1, Math.max(0, y / docH)) : 0;

        if (progressBar) {
          progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
        }

        if (backToTop) {
          backToTop.classList.toggle("visible", y > 550);
        }

        // Subtle desktop depth parallax inside hero image frame
        if (heroImg && !prefersReducedMotion() && window.innerWidth > 768 && y < 950) {
          var shift = Math.min(24, y * 0.045);
          heroImg.style.setProperty("--hero-parallax", shift.toFixed(1) + "px");
        } else if (heroImg) {
          heroImg.style.setProperty("--hero-parallax", "0px");
        }

        // Active section highlight in nav
        var probeY = y + 160;
        var active = null;
        for (var i = 0; i < sections.length; i++) {
          var top = sections[i].el.getBoundingClientRect().top + y;
          if (probeY >= top) active = sections[i];
        }
        sections.forEach(function (s) {
          s.link.classList.toggle("active", active === s);
        });

        ticking = false;
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();
  }

  // 10. Smooth Eased Section Transitions ("page turn" feel on anchor clicks)
  var activeScrollRaf = null;
  function smoothScrollTo(targetY, duration, onComplete) {
    if (activeScrollRaf) {
      cancelAnimationFrame(activeScrollRaf);
      activeScrollRaf = null;
    }
    if (prefersReducedMotion()) {
      window.scrollTo({ top: targetY, behavior: "instant" });
      if (onComplete) onComplete();
      return;
    }
    var startY = window.scrollY || window.pageYOffset || 0;
    var diff = targetY - startY;
    if (Math.abs(diff) < 4) {
      if (onComplete) onComplete();
      return;
    }
    var startTime = performance.now();

    function easeInOutCubic(t) {
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function step(now) {
      var elapsed = now - startTime;
      var t = Math.min(1, elapsed / duration);
      var nextY = startY + diff * easeInOutCubic(t);
      // Use behavior: "instant" so CSS html { scroll-behavior: smooth } never fights our cubic rAF tween
      window.scrollTo({ top: nextY, behavior: "instant" });
      if (t < 1) {
        activeScrollRaf = requestAnimationFrame(step);
      } else {
        activeScrollRaf = null;
        if (onComplete) onComplete();
      }
    }
    activeScrollRaf = requestAnimationFrame(step);
  }

  function setupSmoothPageTransitions() {
    var header = document.getElementById("siteHeader");
    var backToTop = document.getElementById("backToTop");

    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        var href = link.getAttribute("href");
        if (!href || href.length < 2) return;
        var target = document.getElementById(href.slice(1));
        if (!target) return;
        e.preventDefault();

        var headerOffset = header ? header.offsetHeight + 12 : 84;
        var targetY =
          href === "#top"
            ? 0
            : Math.max(0, target.getBoundingClientRect().top + (window.scrollY || 0) - headerOffset);

        smoothScrollTo(targetY, 640, function () {
          if (target.classList.contains("section") && !prefersReducedMotion()) {
            target.classList.remove("section-arrive");
            void target.offsetWidth; // restart keyframe
            target.classList.add("section-arrive");
            clearTimeout(target._arriveTimer);
            target._arriveTimer = setTimeout(function () {
              target.classList.remove("section-arrive");
            }, 860);
          }
        });
      });
    });

    if (backToTop) {
      backToTop.addEventListener("click", function () {
        smoothScrollTo(0, 620);
      });
    }
  }

  // 11. Cinematic Botanical Intro Curtain (Curved Silk Lift + Synchronized Hero Handoff)
  function setupIntroCurtain() {
    var intro = document.getElementById("mosoIntro");
    var skipBtn = document.getElementById("introSkipBtn");
    var replayBtn = document.getElementById("replayIntroBtn");
    if (!intro) return;

    var autoTimer = null;
    var finishTimer = null;
    var isPlaying = false;
    var isExiting = false;

    function markSeen() {
      try {
        sessionStorage.setItem("moso_intro_seen", "1");
      } catch (e) {}
    }

    function restartCssAnimations(root) {
      var animated = root.querySelectorAll(
        ".intro-aura, .intro-bamboo, .intro-ring, .intro-emblem, .intro-sheen, .intro-wordmark, .intro-divider-line, .intro-divider-gem, .intro-tagline, .intro-progress, .intro-progress-bar, .intro-skip"
      );
      animated.forEach(function (el) {
        el.style.animation = "none";
      });
      void root.offsetWidth;
      animated.forEach(function (el) {
        el.style.animation = "";
      });
    }

    function replayHeroStagger() {
      var heroItems = document.querySelectorAll("[data-hero-stagger]");
      heroItems.forEach(function (el) {
        el.style.animation = "none";
      });
      void document.body.offsetWidth;
      heroItems.forEach(function (el) {
        el.style.animation = "";
      });
    }

    function dismissIntro() {
      if (!isPlaying || isExiting) return;
      isExiting = true;
      clearTimeout(autoTimer);
      markSeen();

      // Release scroll lock & fire Hero staggered rise RIGHT behind the lifting curved silk curtain
      document.documentElement.classList.remove("intro-active");
      document.body.classList.remove("hero-replay-hold");
      replayHeroStagger();

      intro.classList.add("is-exiting");

      clearTimeout(finishTimer);
      finishTimer = setTimeout(function () {
        intro.classList.remove("is-visible", "is-exiting");
        intro.setAttribute("aria-hidden", "true");
        isPlaying = false;
        isExiting = false;
      }, 880);
    }

    function playIntro(isReplay) {
      if (prefersReducedMotion()) {
        document.documentElement.classList.remove("intro-active");
        return;
      }

      clearTimeout(autoTimer);
      clearTimeout(finishTimer);
      isPlaying = true;
      isExiting = false;

      if (isReplay) {
        window.scrollTo({ top: 0, behavior: "instant" });
        document.body.classList.add("hero-replay-hold");
      }

      document.documentElement.classList.add("intro-active");
      intro.classList.remove("is-exiting");
      intro.classList.add("is-visible");
      intro.setAttribute("aria-hidden", "false");

      if (isReplay) {
        restartCssAnimations(intro);
      }

      autoTimer = setTimeout(dismissIntro, 1820);
    }

    if (skipBtn) {
      skipBtn.addEventListener("click", dismissIntro);
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isPlaying && !isExiting) {
        dismissIntro();
      }
    });

    if (replayBtn) {
      replayBtn.addEventListener("click", function () {
        playIntro(true);
      });
    }

    // Launch immediately if head guard activated intro-active
    if (document.documentElement.classList.contains("intro-active")) {
      playIntro(false);
    }
  }

  // 12. Desktop Luxury Micro-Interactions (Cursor Spotlight + Gentle 3D Hero Arch Tilt)
  function setupLuxuryAtmosphere() {
    if (prefersReducedMotion()) return;
    if (window.matchMedia && !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    document.querySelectorAll("[data-spotlight]").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - rect.left).toFixed(1) + "px");
        card.style.setProperty("--my", (e.clientY - rect.top).toFixed(1) + "px");
      });
    });

    var stage = document.getElementById("heroStage");
    if (stage) {
      stage.addEventListener("pointermove", function (e) {
        var rect = stage.getBoundingClientRect();
        var nx = (e.clientX - rect.left) / rect.width - 0.5;
        var ny = (e.clientY - rect.top) / rect.height - 0.5;
        var rx = (-ny * 4.2).toFixed(2);
        var ry = (nx * 4.8).toFixed(2);
        stage.style.transform = "perspective(1100px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      });
      stage.addEventListener("pointerleave", function () {
        stage.style.transform = "";
      });
    }
  }

  bindConfig();
  setupNavigation();
  setupGalleryAndLightbox();
  setupTabs();
  setupCalculator();
  setupPresetButtons();
  setupForm();
  setupReveal();
  setupScrollProgressAndSpy();
  setupSmoothPageTransitions();
  setupIntroCurtain();
  setupLuxuryAtmosphere();
})();
