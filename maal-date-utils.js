(function (global) {
  "use strict";

  var BULAN_ID = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  var MAP_BULAN = {
    januari: 0, jan: 0, january: 0,
    februari: 1, feb: 1, february: 1,
    maret: 2, mar: 2, march: 2,
    april: 3, apr: 3,
    mei: 4, may: 4,
    juni: 5, jun: 5, june: 5,
    juli: 6, jul: 6, july: 6,
    agustus: 7, agu: 7, agt: 7, aug: 7, august: 7,
    september: 8, sep: 8, sept: 8,
    oktober: 9, okt: 9, oct: 9, october: 9,
    november: 10, nov: 10,
    desember: 11, des: 11, dec: 11, december: 11
  };

  function parseTanggalManual(raw) {
    var s = String(raw || "").trim();
    if (!s) return null;

    var iso = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (iso) {
      return new Date(parseInt(iso[1], 10), parseInt(iso[2], 10) - 1, parseInt(iso[3], 10));
    }

    var indo = s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
    if (indo && MAP_BULAN[indo[2].toLowerCase()] !== undefined) {
      return new Date(parseInt(indo[3], 10), MAP_BULAN[indo[2].toLowerCase()], parseInt(indo[1], 10));
    }

    var gmtMatch = s.match(/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+([A-Za-z]+)\s+(\d{1,2})\s+(\d{4})/i);
    if (gmtMatch && MAP_BULAN[gmtMatch[1].toLowerCase()] !== undefined) {
      return new Date(parseInt(gmtMatch[3], 10), MAP_BULAN[gmtMatch[1].toLowerCase()], parseInt(gmtMatch[2], 10));
    }

    var enMatch = s.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/i);
    if (enMatch && MAP_BULAN[enMatch[1].toLowerCase()] !== undefined) {
      return new Date(parseInt(enMatch[3], 10), MAP_BULAN[enMatch[1].toLowerCase()], parseInt(enMatch[2], 10));
    }

    return null;
  }

  function formatTanggalID(dt) {
    if (!dt || isNaN(dt.getTime())) return "";
    return dt.getDate() + " " + BULAN_ID[dt.getMonth()] + " " + dt.getFullYear();
  }

  function normalizeSessionDateText(rawVal) {
    var str = String(rawVal || "").trim();
    if (!str) return "-";
    var parsed = parseTanggalManual(str);
    if (parsed) return formatTanggalID(parsed);
    return str;
  }

  function applyMonthToDate(baseDateRaw, targetMonthIndex) {
    var d = parseTanggalManual(baseDateRaw);
    if (!d) return "";
    var monthIdx = parseInt(targetMonthIndex, 10);
    if (isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) monthIdx = d.getMonth();
    var yr = d.getFullYear();
    if (monthIdx < d.getMonth()) {
      yr += 1;
    }
    var lastDayOfMonth = new Date(yr, monthIdx + 1, 0).getDate();
    var day = Math.min(d.getDate(), lastDayOfMonth);
    return formatTanggalID(new Date(yr, monthIdx, day));
  }

  function hitungBatasWaktuDariKirim(tglKirimRaw, lamaHari) {
    var hari = parseInt(lamaHari, 10);
    if (!hari || isNaN(hari) || hari < 1) hari = 30;
    var d = parseTanggalManual(tglKirimRaw);
    if (!d) return "";
    var batas = new Date(d.getFullYear(), d.getMonth(), d.getDate() + hari);
    return formatTanggalID(batas);
  }

  function extractDeadlineFromText(text) {
    var m = String(text || "").match(/sebelum\s+([^(\n]+?)\s*\(masa aktif tautan/i);
    return m ? m[1].trim() : "";
  }

  function syncDeadlineInText(text, deadlineDateStr, daysCount) {
    var raw = String(text || "");
    if (!deadlineDateStr) return raw;
    var days = parseInt(daysCount, 10);
    if (!days || isNaN(days) || days < 1) days = 30;
    return raw.replace(
      /(sebelum\s+)([^(\n]+?)(\s*\(masa aktif tautan\s+)\d+(\s*hari\))/i,
      function (_, p1, _lama, p3, p4) {
        return p1 + deadlineDateStr + p3 + days + p4;
      }
    );
  }

  global.MaalDateUtils = {
    BULAN_ID: BULAN_ID,
    parseTanggalManual: parseTanggalManual,
    formatTanggalID: formatTanggalID,
    normalizeSessionDateText: normalizeSessionDateText,
    applyMonthToDate: applyMonthToDate,
    hitungBatasWaktuDariKirim: hitungBatasWaktuDariKirim,
    extractDeadlineFromText: extractDeadlineFromText,
    syncDeadlineInText: syncDeadlineInText
  };
})(window);
