(function () {
  "use strict";

  var MAAL_GS_DEFAULT_URL = "https://script.google.com/macros/s/AKfycbxMkmSpo-pQibiuTNi042W_IPIqpfI1N8lLJCjJKQXhMIAF3PK3mgqLpPCLVB43eRG-kw/exec";
  var PASS_STORAGE_KEY = "maal_admin_passcode_v1";
  var AUTH_SESSION_KEY = "maal_admin_unlocked_v1";
  var DEFAULT_PASSCODE = "maal2026";
  var utils = window.MaalDateUtils || {};
  var activeSessionId = "";

  function getSavedPasscode() {
    try {
      var saved = window.localStorage.getItem(PASS_STORAGE_KEY);
      return (saved && saved.trim()) ? saved.trim() : DEFAULT_PASSCODE;
    } catch (err) {
      return DEFAULT_PASSCODE;
    }
  }

  function setSavedPasscode(newPass) {
    var cleaned = String(newPass || "").trim();
    if (!cleaned) return false;
    try {
      window.localStorage.setItem(PASS_STORAGE_KEY, cleaned);
      window.sessionStorage.setItem(AUTH_SESSION_KEY, "1");
    } catch (err) {}
    return true;
  }

  function isUnlockedInSession() {
    try {
      return window.sessionStorage.getItem(AUTH_SESSION_KEY) === "1";
    } catch (err) {
      return false;
    }
  }

  function setUnlockedState(unlocked) {
    var gateEl = document.getElementById("admin-auth-gate");
    var workspaceEl = document.getElementById("admin-workspace");
    if (gateEl && workspaceEl) {
      if (unlocked) {
        gateEl.classList.add("hidden");
        workspaceEl.classList.remove("hidden");
      } else {
        gateEl.classList.remove("hidden");
        workspaceEl.classList.add("hidden");
      }
    }
    try {
      if (unlocked) {
        window.sessionStorage.setItem(AUTH_SESSION_KEY, "1");
      } else {
        window.sessionStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch (err) {}
  }

  function initAuthGate() {
    var passInput = document.getElementById("inp-admin-pass");
    var unlockBtn = document.getElementById("btn-unlock-admin");
    var authMsg = document.getElementById("auth-status-msg");
    var lockBtn = document.getElementById("btn-lock-admin");
    var updatePassBtn = document.getElementById("btn-update-pass");
    var newPassInput = document.getElementById("inp-new-admin-pass");
    var passStatusMsg = document.getElementById("pass-status-msg");

    if (newPassInput) {
      newPassInput.value = getSavedPasscode();
    }

    if (isUnlockedInSession()) {
      setUnlockedState(true);
    } else {
      setUnlockedState(false);
    }

    function tryUnlock() {
      var entered = passInput ? passInput.value.trim() : "";
      var expected = getSavedPasscode();
      if (!entered) {
        if (authMsg) authMsg.textContent = "Masukkan kata sandi admin terlebih dahulu.";
        return;
      }
      if (entered === expected) {
        if (authMsg) authMsg.textContent = "";
        if (passInput) passInput.value = "";
        setUnlockedState(true);
      } else {
        if (authMsg) authMsg.textContent = "Kata sandi admin tidak sesuai.";
      }
    }

    if (unlockBtn) {
      unlockBtn.addEventListener("click", tryUnlock);
    }
    if (passInput) {
      passInput.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") {
          ev.preventDefault();
          tryUnlock();
        }
      });
    }
    if (lockBtn) {
      lockBtn.addEventListener("click", function () {
        if (passInput) passInput.value = "";
        if (authMsg) authMsg.textContent = "";
        setUnlockedState(false);
      });
    }
    if (updatePassBtn) {
      updatePassBtn.addEventListener("click", function () {
        var nextPass = newPassInput ? newPassInput.value.trim() : "";
        if (!nextPass) {
          if (passStatusMsg) passStatusMsg.textContent = "Kata sandi baru tidak boleh kosong.";
          return;
        }
        setSavedPasscode(nextPass);
        if (passStatusMsg) passStatusMsg.textContent = "Kata sandi admin berhasil diperbarui.";
      });
    }
  }

  function makeSessionId(clientName) {
    var slug = String(clientName || "klien")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 18) || "klien";
    var suffix = Math.random().toString(36).slice(2, 7);
    return slug + "-" + suffix;
  }

  function populateMonthOptions() {
    var monthSel = document.getElementById("sel-send-month");
    var months = utils.BULAN_ID || [
      "Januari", "Februari", "Maret", "April", "Mei", "Juni",
      "Juli", "Agustus", "September", "Oktober", "November", "Desember"
    ];
    if (!monthSel) return;
    if (monthSel.options.length === 0) {
      months.forEach(function (mName, idx) {
        var opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = mName;
        monthSel.appendChild(opt);
      });
    }
    var baseObj = (utils.parseTanggalManual && (
      utils.parseTanggalManual(document.getElementById("inp-send-date").value) ||
      utils.parseTanggalManual(document.getElementById("inp-date").value)
    )) || new Date(2026, 11, 28);
    monthSel.value = String(baseObj.getMonth());
  }

  function applySelectedMonth() {
    var monthSel = document.getElementById("sel-send-month");
    var sendInput = document.getElementById("inp-send-date");
    var sessionInput = document.getElementById("inp-date");
    if (!monthSel || !sendInput) return;

    var sourceDate = (sendInput.value || "").trim() || (sessionInput ? sessionInput.value.trim() : "");
    var updated = utils.applyMonthToDate ? utils.applyMonthToDate(sourceDate, parseInt(monthSel.value, 10)) : "";
    if (updated) {
      sendInput.value = updated;
      syncDeadlineEverywhere(false);
    }
  }

  function getActiveDeadlineStr() {
    var calcDeadline = utils.hitungBatasWaktuDariKirim || function () { return ""; };
    var sendRaw = (document.getElementById("inp-send-date").value || "").trim();
    var sessionRaw = (document.getElementById("inp-date").value || "").trim();
    var baseDate = sendRaw || sessionRaw;
    return calcDeadline(baseDate, 30);
  }

  function buildShortDeliveryUrl(sessionId) {
    var base = (document.getElementById("inp-base-url").value || "delivery.html").trim();
    var baseDirUrl = window.location.href.replace(/\/admin\.html(?:\?.*)?$/i, "/");
    var resolved;
    try {
      resolved = /^https?:\/\//i.test(base) ? new URL(base) : new URL(base, baseDirUrl);
    } catch (err) {
      resolved = new URL("delivery.html", baseDirUrl);
    }
    Array.from(resolved.searchParams.keys()).forEach(function (k) {
      resolved.searchParams.delete(k);
    });
    resolved.searchParams.set("id", sessionId);
    return resolved.toString();
  }

  function collectPayload() {
    var normDate = utils.normalizeSessionDateText || function (v) { return v; };
    return {
      id: activeSessionId || makeSessionId(document.getElementById("inp-client").value),
      clientName: document.getElementById("inp-client").value.trim(),
      eventTitle: document.getElementById("inp-event").value.trim(),
      packageName: document.getElementById("inp-pkg").value.trim(),
      sessionDate: normDate(document.getElementById("inp-date").value.trim()),
      statusBadge: document.getElementById("inp-badge").value.trim(),
      fileStatus: document.getElementById("inp-status").value.trim(),
      adminNote: document.getElementById("inp-note").value.trim(),
      downloadAllUrl: document.getElementById("inp-zip").value.trim(),
      folderUrl: document.getElementById("inp-folder").value.trim(),
      printSelectionUrl: document.getElementById("inp-print").value.trim(),
      showPreview: true,
      photos: []
    };
  }

  function buildWaMessageText(data, finalUrl) {
    var client = (data.clientName || "").trim();
    var eventName = (data.eventTitle || "sesi").trim();
    var deadlineStr = getActiveDeadlineStr() || "30 hari sejak tanggal pengiriman";

    var msg =
      "Halo Kak " + client + ", hasil foto " + eventName + " dari Ma'al Pictures sudah siap diunduh!\n\n" +
      "Terima kasih sudah mempercayakan momen bahagianya kepada Ma'al Pictures. Silakan unduh seluruh file sebelum " + deadlineStr + " (masa aktif tautan 30 hari).";

    if (finalUrl) {
      msg += "\n\nSilakan akses melalui tautan di bawah ini:\n" + finalUrl;
    }
    return msg;
  }

  function syncWhatsApp(data, finalUrl, forceDraft) {
    var draftEl = document.getElementById("wa-message-draft");
    var waRaw = (document.getElementById("inp-client-wa").value || "").replace(/[^0-9]/g, "");
    if (waRaw.startsWith("0")) waRaw = "62" + waRaw.slice(1);

    var autoMsg = buildWaMessageText(data, finalUrl);
    if (draftEl && (forceDraft || draftEl.dataset.manualEdited !== "1")) {
      draftEl.value = autoMsg;
    }

    var textToSend = draftEl ? draftEl.value : autoMsg;
    var waBase = waRaw ? ("https://wa.me/" + waRaw) : "https://wa.me/";
    document.getElementById("send-wa-btn").href = waBase + "?text=" + encodeURIComponent(textToSend);
  }

  function syncDeadlineEverywhere(forceDraft) {
    var syncNote = utils.syncDeadlineInText || function (n) { return n; };
    var deadlineStr = getActiveDeadlineStr();
    var badgeEl = document.getElementById("auto-deadline-badge");
    if (badgeEl) {
      badgeEl.textContent = deadlineStr ? ("Batas: " + deadlineStr) : "Format: 28 Desember 2026";
    }

    var noteEl = document.getElementById("inp-note");
    if (noteEl && deadlineStr) {
      noteEl.value = syncNote(noteEl.value, deadlineStr, 30);
    }

    var data = collectPayload();
    var linkVal = buildShortDeliveryUrl(data.id);
    document.getElementById("out-generated-url").value = linkVal;
    document.getElementById("open-preview-btn").href = linkVal;
    syncWhatsApp(data, linkVal, forceDraft);
  }

  initAuthGate();
  populateMonthOptions();

  var monthSelEl = document.getElementById("sel-send-month");
  if (monthSelEl) {
    monthSelEl.addEventListener("change", applySelectedMonth);
  }

  var watchIds = [
    "inp-client", "inp-event", "inp-pkg", "inp-date", "inp-send-date",
    "inp-badge", "inp-status", "inp-note", "inp-zip", "inp-folder",
    "inp-print", "inp-base-url", "inp-gs-url", "inp-client-wa"
  ];
  watchIds.forEach(function (id) {
    var el = document.getElementById(id);
    if (el) {
      el.addEventListener("input", function () {
        if (id === "inp-client") activeSessionId = "";
        if (id === "inp-send-date" && utils.parseTanggalManual && monthSelEl) {
          var p = utils.parseTanggalManual(el.value);
          if (p) monthSelEl.value = String(p.getMonth());
        }
        syncDeadlineEverywhere(false);
      });
    }
  });

  var waDraftEl = document.getElementById("wa-message-draft");
  if (waDraftEl) {
    waDraftEl.addEventListener("input", function () {
      waDraftEl.dataset.manualEdited = "1";
      var data = collectPayload();
      var linkVal = buildShortDeliveryUrl(data.id);
      var waRaw = (document.getElementById("inp-client-wa").value || "").replace(/[^0-9]/g, "");
      if (waRaw.startsWith("0")) waRaw = "62" + waRaw.slice(1);
      var waBase = waRaw ? ("https://wa.me/" + waRaw) : "https://wa.me/";
      document.getElementById("send-wa-btn").href = waBase + "?text=" + encodeURIComponent(waDraftEl.value);
    });
  }

  document.getElementById("reset-wa-btn").addEventListener("click", function () {
    if (waDraftEl) waDraftEl.dataset.manualEdited = "0";
    syncDeadlineEverywhere(true);
  });

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {});
    }
    return Promise.resolve();
  }

  document.getElementById("copy-only-btn").addEventListener("click", function () {
    var data = collectPayload();
    activeSessionId = data.id;
    var linkVal = buildShortDeliveryUrl(data.id);
    document.getElementById("out-generated-url").value = linkVal;
    copyText(linkVal);
    document.getElementById("status-msg").textContent = "Link pendek disalin: " + linkVal;
  });

  document.getElementById("save-and-copy-btn").addEventListener("click", function () {
    var data = collectPayload();
    activeSessionId = data.id;
    var linkVal = buildShortDeliveryUrl(data.id);
    document.getElementById("out-generated-url").value = linkVal;
    document.getElementById("open-preview-btn").href = linkVal;
    syncWhatsApp(data, linkVal, false);
    copyText(linkVal);

    var gsUrl = (document.getElementById("inp-gs-url").value || MAAL_GS_DEFAULT_URL || "").trim();
    if (!gsUrl) {
      document.getElementById("status-msg").textContent = "Link pendek disalin (URL Apps Script belum diisi).";
      return;
    }

    document.getElementById("status-msg").textContent = "Menyimpan data ke Google Sheets...";
    fetch(gsUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ action: "save", data: data })
    })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (res && res.ok) {
          document.getElementById("status-msg").textContent = "Tersimpan ke Google Sheets (ID: " + (res.id || data.id) + ") & link pendek sudah disalin.";
        } else {
          document.getElementById("status-msg").textContent = "Link pendek disalin. Respons Sheets: " + ((res && res.error) || "selesai");
        }
      })
      .catch(function () {
        document.getElementById("status-msg").textContent = "Link pendek disalin (periksa akses deployment /exec bila data belum masuk ke Sheets).";
      });
  });

  syncDeadlineEverywhere(true);
})();
