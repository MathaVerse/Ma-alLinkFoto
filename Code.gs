const SHEET_NAME = 'deliveries';
const HEADERS = [
  'id', 'clientName', 'eventTitle', 'packageName', 'sessionDate',
  'statusBadge', 'fileStatus', 'adminNote', 'downloadAllUrl',
  'folderUrl', 'printSelectionUrl', 'showPreview', 'photosJson'
];

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
  }
  return sheet;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const id = ((e && e.parameter && e.parameter.id) || '').trim();
    if (!id) {
      return jsonResponse({ ok: false, error: 'Parameter id wajib diisi.' });
    }

    const sheet = getSheet();
    const values = sheet.getDataRange().getValues();
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]).trim() === id) {
        const row = values[i];
        let photos = [];
        try {
          photos = row[12] ? JSON.parse(row[12]) : [];
        } catch (err) {
          photos = [];
        }
        return jsonResponse({
          ok: true,
          data: {
            id: String(row[0] || ''),
            clientName: String(row[1] || ''),
            eventTitle: String(row[2] || ''),
            packageName: String(row[3] || ''),
            sessionDate: String(row[4] || ''),
            statusBadge: String(row[5] || ''),
            fileStatus: String(row[6] || ''),
            adminNote: String(row[7] || ''),
            downloadAllUrl: String(row[8] || ''),
            folderUrl: String(row[9] || ''),
            printSelectionUrl: String(row[10] || ''),
            showPreview: String(row[11]) !== 'false' && String(row[11]) !== '0',
            photos: photos
          }
        });
      }
    }
    return jsonResponse({ ok: false, error: 'ID klien tidak ditemukan.' });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const data = body.data || body;
    let id = String(data.id || '').trim();
    if (!id) {
      id = 'maal-' + Utilities.getUuid().slice(0, 8);
    }

    const rowValues = [
      id,
      String(data.clientName || ''),
      String(data.eventTitle || ''),
      String(data.packageName || ''),
      String(data.sessionDate || ''),
      String(data.statusBadge || ''),
      String(data.fileStatus || ''),
      String(data.adminNote || ''),
      String(data.downloadAllUrl || ''),
      String(data.folderUrl || ''),
      String(data.printSelectionUrl || ''),
      data.showPreview === false ? 'false' : 'true',
      JSON.stringify(Array.isArray(data.photos) ? data.photos : [])
    ];

    const sheet = getSheet();
    const values = sheet.getDataRange().getValues();
    let foundRow = -1;
    for (let i = 1; i < values.length; i++) {
      if (String(values[i][0]).trim() === id) {
        foundRow = i + 1;
        break;
      }
    }

    if (foundRow > 0) {
      sheet.getRange(foundRow, 1, 1, HEADERS.length).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return jsonResponse({ ok: true, id: id });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}
