(function () {
  "use strict";

  var MAAL_GS_DEFAULT_URL = "https://script.google.com/macros/s/AKfycbxMkmSpo-pQibiuTNi042W_IPIqpfI1N8lLJCjJKQXhMIAF3PK3mgqLpPCLVB43eRG-kw/exec";
  var utils = window.MaalDateUtils || {};

  var params = new URLSearchParams(window.location.search);
  var cfg = {
    clientName: "Rizky & Aulia",
    eventTitle: "Intimate Wedding & Resepsi",
    packageName: "Bridal Package — Ma'al Intimate Union",
    sessionDate: "02 Mei 2027",
    statusBadge: "Galeri Siap Diunduh",
    fileStatus: "Siap Diunduh • Resolusi Penuh",
    adminNote: "Terima kasih sudah mempercayakan momen bahagianya kepada Ma'al Pictures. Silakan unduh seluruh file sebelum 30 Januari 2027 (masa aktif tautan 30 hari).",
    downloadAllUrl: "https://drive.google.com",
    folderUrl: "https://drive.google.com",
    printSelectionUrl: "https://drive.google.com"
  };

  function renderDeliveryPage() {
    var normDate = utils.normalizeSessionDateText || function (v) { return v || "-"; };
    var calcDeadline = utils.hitungBatasWaktuDariKirim || function () { return ""; };
    var syncNote = utils.syncDeadlineInText || function (n) { return n; };

    var formattedSessionDate = normDate(cfg.sessionDate);
    var cleanFileStatus = cfg.fileStatus || "Siap Diunduh • Resolusi Penuh";

    document.getElementById("cfg-client-name").textContent = cfg.clientName || "-";
    document.getElementById("cfg-event-title").textContent = cfg.eventTitle || "";
    document.getElementById("cfg-package-name").textContent = cfg.packageName || "-";
    document.getElementById("cfg-session-status").textContent = formattedSessionDate + " • " + cleanFileStatus;
    document.getElementById("cfg-status-badge").textContent = cfg.statusBadge || "Galeri Siap Diunduh";

    var computedDeadline = calcDeadline(cfg.sessionDate, 30);
    document.getElementById("cfg-admin-note").textContent = syncNote(cfg.adminNote, computedDeadline, 30);

    document.getElementById("cfg-download-all").href = cfg.downloadAllUrl || "#";
    document.getElementById("cfg-folder-url").href = cfg.folderUrl || "#";
    document.getElementById("cfg-print-url").href = cfg.printSelectionUrl || "#";
  }

  renderDeliveryPage();

  var sheetId = (params.get("id") || "").trim();
  var gsUrl = (params.get("gs") || MAAL_GS_DEFAULT_URL || "").trim();
  if (sheetId && gsUrl) {
    fetch(gsUrl + "?id=" + encodeURIComponent(sheetId) + "&_t=" + Date.now())
      .then(function (resp) { return resp.json(); })
      .then(function (res) {
        if (res && res.ok && res.data) {
          var d = res.data;
          if (d.clientName) cfg.clientName = d.clientName;
          if (d.eventTitle) cfg.eventTitle = d.eventTitle;
          if (d.packageName) cfg.packageName = d.packageName;
          if (d.sessionDate) cfg.sessionDate = d.sessionDate;
          if (d.statusBadge) cfg.statusBadge = d.statusBadge;
          if (d.fileStatus) cfg.fileStatus = d.fileStatus;
          if (d.adminNote) cfg.adminNote = d.adminNote;
          if (d.downloadAllUrl) cfg.downloadAllUrl = d.downloadAllUrl;
          if (d.folderUrl) cfg.folderUrl = d.folderUrl;
          if (d.printSelectionUrl) cfg.printSelectionUrl = d.printSelectionUrl;
          renderDeliveryPage();
        }
      })
      .catch(function () {});
  }

  var copyBtn = document.getElementById("copy-page-link-btn");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var urlNow = window.location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(urlNow).catch(function () {});
      }
      var fb = document.getElementById("copy-feedback");
      if (fb) fb.textContent = "Link halaman berhasil disalin.";
    });
  }
})();
