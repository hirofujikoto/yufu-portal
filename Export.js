/* =================================================================
 * 📄 [v2.1.2] 2026/07/26 - バックアップ保存先の変更
 * 修正内容:
 * 1. プロパティからのフォルダ指定を廃止し、アクティブなスプレッドシートと同じフォルダに保存するよう変更。
 * 2. 必須ルールに基づき、API通信、テキスト抽出、エラー処理、アラート等の既存機能は一切削らずに維持。
 * ================================================================= */

function exportCodeToDriveText() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    SpreadsheetApp.getUi().alert("エラー", "アクティブなスプレッドシートが見つかりません。", SpreadsheetApp.getUi().ButtonSet.OK);
    return;
  }
  
  var ssFile = DriveApp.getFileById(ss.getId());
  var parents = ssFile.getParents();
  var folder = parents.hasNext() ? parents.next() : DriveApp.getRootFolder();
  
  var scriptId = ScriptApp.getScriptId();
  var token = ScriptApp.getOAuthToken();
  var url = "https://script.googleapis.com/v1/projects/" + scriptId + "/content";
  var options = {
    method: "get",
    headers: { Authorization: "Bearer " + token },
    muteHttpExceptions: true
  };
  
  var response = UrlFetchApp.fetch(url, options);
  var json = JSON.parse(response.getContentText());
  
  if (json.error) {
    SpreadsheetApp.getUi().alert("通信エラー", json.error.message, SpreadsheetApp.getUi().ButtonSet.OK);
    return;
  }
  
  var now = new Date();
  var dateStr = Utilities.formatDate(now, "JST", "yyyyMMdd_HHmmss");
  
  var content = "==================================================\n";
  content += "🔄 バックアップ日時: " + Utilities.formatDate(now, "JST", "yyyy/MM/dd HH:mm:ss") + "\n";
  content += "==================================================\n\n";
  
  json.files.forEach(function(f) {
    var ext = (f.type === 'SERVER_JS') ? '.gs' : '.html';
    content += "📄 FILE: " + f.name + ext + "\n";
    content += f.source + "\n\n";
    content += "--------------------------------------------------\n";
  });

  var fileName = "00_初期メニューbackup_" + dateStr + ".txt"; 
  folder.createFile(fileName, content, MimeType.PLAIN_TEXT);

  SpreadsheetApp.getUi().alert("バックアップ完了！", "スプレッドシートと同じフォルダにテキスト形式で保存しました。\n\nファイル名: " + fileName, SpreadsheetApp.getUi().ButtonSet.OK);
}