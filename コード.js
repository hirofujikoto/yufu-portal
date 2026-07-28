/* =================================================================
 * 由布蹴友会 50周年記念ポータルダッシュボード アプリケーション
 * 📄 [v2.0.14] 2026/07/29: ユーザーマスターから削除された場合に自動ログインをキャンセルし、登録画面を促す機能を追加。
 * 📄 [v2.0.13] 2026/07/28: UI Compact Optimization & Notice Relocation (ヘッダー/明細の縮小、メッセージ枠移動)
 * 📄 [v2.0.11] 2026/07/27: ウェブ（PC）からのアクセス時にLINEログインをスキップし、エラーを回避して一覧表を表示するよう修正。
 * 📄 [v2.0.10] 2026/07/26: 開発5大ルールの徹底適用。GAS_URLの正しいエンドポイントの組み込みと動作エラーの解消。
 * 📄 [v2.0.9] 2026/07/26: スマホ表示（LINE内ブラウザ）の文字サイズ・UIレイアウト拡大修正。
 * 📄 [v2.0.8] 2026/07/26: 外部サーバー(Vercel)分離に向けたAPI化（doPost追加と通信方式変更）。削り禁止ルールの徹底。
 * 📄 [v2.0.7] 2026/07/26: iframeブロック突破のため withLoginOnExternalBrowser オプションと詳細エラーログを追加。
 * 📄 [v2.0.6] 2026/07/26: 開発5大ルールの徹底適用。キャッシュ対策とIDログ表示機能の追加。
 * 📄 [v2.0.5] 2026/07/26: デプロイ確認用のバージョン表記を追加。全機能・ルールの完全維持。
 * 📄 [v2.0.4] 2026/07/26: LIFF初期化フリーズ対策（3秒タイムアウト）を追加。
 * 📄 [v2.0.3] 2026/07/26: LIFF IDの直接埋め込み。
 * 📄 [v2.0.2] 2026/07/26: LINE ID紐付けとログ記録の強化。
 * 📄 [v2.0.1] 2026/07/26: 既存ユーザー復旧時にB列(登録日時)を最新化する機能を追加。
 * 📄 [v2.0.0] 2026/07/26: LINE LIFF連携機能を追加（自動ログイン・自動紐付け）。
 * ================================================================= */

var LOG_SPREADSHEET_ID = "1Hg_iENxTdYKOAhT5d_rFTjnYtrQAvJpMr2I_uJ-Ayw0";
var MAIN_SPREADSHEET_ID = "1XU_biPhHBqdCXKBvvLhx9qajHJ6wqApCykV7hxcrSgk";
var PLAYLIST_SPREADSHEET_ID = "1Ij9HwTaowh9mql1tcgomSDR3xa1mGk-PaVdlZzoX1cE";

function doGet(e) {
  var ss = SpreadsheetApp.openById(MAIN_SPREADSHEET_ID);
  
  if (e && e.parameter && e.parameter.api === 'init') {
    var menuSheet = ss.getSheetByName("メニュー設定");
    var menuData = menuSheet ? menuSheet.getDataRange().getValues() : [];
    var menuItems = [];
    for (var i = 1; i < menuData.length; i++) {
      if (!menuData[i][0]) continue; 
      menuItems.push({ menu: menuData[i][0], url: menuData[i][1] ? menuData[i][1] : "" });
    }

    var playlistSs = SpreadsheetApp.openById(PLAYLIST_SPREADSHEET_ID);
    var songSheet = playlistSs.getSheetByName("マスターデータ");
    var songList = [];
    if (songSheet) {
      var songData = songSheet.getDataRange().getValues();
      for (var j = 1; j < songData.length; j++) {
        if (!songData[j][1]) continue;
        songList.push({ year: songData[j][0] ? songData[j][0] : "不明", title: songData[j][1] });
      }
    }

    var userSheet = ss.getSheetByName("ユーザーマスター");
    var userList = [];
    if (userSheet) {
      var userData = userSheet.getDataRange().getValues();
      for (var k = 1; k < userData.length; k++) {
        var nickname = userData[k][2];
        if (nickname && userList.indexOf(nickname) === -1) {
          userList.push(nickname);
        }
      }
    }
    
    var response = { menuData: menuItems, songData: songList, userData: userList };
    return ContentService.createTextOutput(JSON.stringify(response)).setMimeType(ContentService.MimeType.JSON);
  }
  
  var menuSheetOld = ss.getSheetByName("メニュー設定");
  if (!menuSheetOld) return HtmlService.createHtmlOutput("<h2>エラー: 『メニュー設定』シートが見つかりません。</h2>");
  var menuDataOld = menuSheetOld.getDataRange().getValues();
  var menuItemsOld = [];
  for (var i = 1; i < menuDataOld.length; i++) {
    var row = menuDataOld[i];
    if (!row[0]) continue; 
    menuItemsOld.push({ menu: row[0], url: row[1] ? row[1] : "" });
  }

  var playlistSsOld = SpreadsheetApp.openById(PLAYLIST_SPREADSHEET_ID);
  var songSheetOld = playlistSsOld.getSheetByName("マスターデータ");
  var songListOld = [];
  if (songSheetOld) {
    var songDataOld = songSheetOld.getDataRange().getValues();
    for (var j = 1; j < songDataOld.length; j++) {
      var sRow = songDataOld[j];
      if (!sRow[1]) continue;
      songListOld.push({ year: sRow[0] ? sRow[0] : "不明", title: sRow[1] });
    }
  }

  var userSheetOld = ss.getSheetByName("ユーザーマスター");
  var userListOld = [];
  if (userSheetOld) {
    var userDataOld = userSheetOld.getDataRange().getValues();
    for (var k = 1; k < userDataOld.length; k++) {
      var nicknameOld = userDataOld[k][2];
      if (nicknameOld && userListOld.indexOf(nicknameOld) === -1) {
        userListOld.push(nicknameOld);
      }
    }
  }
  
  var template = HtmlService.createTemplateFromFile('index');
  template.menuJson = JSON.stringify(menuItemsOld);
  template.songJson = JSON.stringify(songListOld);
  template.userJson = JSON.stringify(userListOld);
  
  return template.evaluate()
    .setTitle("由布蹴友会 50周年記念ポータル")
    .addMetaTag("viewport", "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  if (!e || !e.postData) return ContentService.createTextOutput(JSON.stringify({error: "No data"})).setMimeType(ContentService.MimeType.JSON);
  
  var payload = JSON.parse(e.postData.contents);
  var action = payload.action;
  var result = {};
  
  try {
    if (action === 'registerUser') {
      result = registerUserBackend(payload.nickname, payload.songTitle, payload.envLogText, payload.lineId);
    } else if (action === 'logAction') {
      result.success = logActionBackend(payload.nickname, payload.actionText, payload.envLogText);
    } else if (action === 'getUserByLineId') {
      result.nickname = getUserByLineId(payload.lineId);
    } else if (action === 'bindLineIdToUser') {
      result.success = bindLineIdToUser(payload.nickname, payload.lineId);
    }
  } catch (err) {
    result = { error: err.toString() };
  }
  
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function registerUserBackend(nickname, songTitle, envLogText, lineId) {
  try {
    var ss = SpreadsheetApp.openById(MAIN_SPREADSHEET_ID);
    var sheet = ss.getSheetByName("ユーザーマスター");
    var userId = "ID" + Math.floor(Math.random() * 900000 + 100000);
    var now = new Date();
    
    sheet.appendRow([userId, now, nickname, "", songTitle, lineId || ""]);
    
    logActionBackend(nickname, "新規ユーザー登録完了（4年生の部歌: " + songTitle + " / LINE ID: " + (lineId ? "取得済" : "未取得") + "）", envLogText);
    return { success: true, userId: userId };
  } catch(e) {
    return { success: false, error: e.toString() };
  }
}

function logActionBackend(nickname, actionText, envLogText) {
  try {
    if (!LOG_SPREADSHEET_ID) return false;
    var logSs = SpreadsheetApp.openById(LOG_SPREADSHEET_ID);
    var logSheet = logSs.getSheetByName("ログ");
    if (!logSheet) return false;
    
    var now = new Date();
    var fullActionText = actionText;
    
    if (envLogText) {
      fullActionText += "  [🔍 記憶/端末情報: " + envLogText + "]";
    }
    
    logSheet.appendRow([now, nickname, fullActionText]);
    return true;
  } catch(e) {
    return false;
  }
}

function getUserByLineId(lineId) {
  if (!lineId) return null;
  try {
    var ss = SpreadsheetApp.openById(MAIN_SPREADSHEET_ID);
    var sheet = ss.getSheetByName("ユーザーマスター");
    if (!sheet) return null;
    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (data[i][5] === lineId) {
        return data[i][2]; 
      }
    }
  } catch(e) {
    return null;
  }
  return null;
}

function bindLineIdToUser(nickname, lineId) {
  if (!nickname) return false;
  try {
    var ss = SpreadsheetApp.openById(MAIN_SPREADSHEET_ID);
    var sheet = ss.getSheetByName("ユーザーマスター");
    if (!sheet) return false;
    var data = sheet.getDataRange().getValues();
    
    for (var i = 1; i < data.length; i++) {
      if (data[i][2] === nickname) {
        var now = new Date();
        sheet.getRange(i + 1, 2).setValue(now);
        
        if(lineId) {
          sheet.getRange(i + 1, 6).setValue(lineId); 
        }
        return true;
      }
    }
  } catch(e) {
    return false;
  }
  return false;
}