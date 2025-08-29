#target "InDesign"

// Config
var URL  = "https://cdn.resize.sparkplatform.com/vir/1024x768/true/20210205160120686835000000-o.jpg";
var LABEL = "Image01"; // label on a rectangle or empty graphic frame

// 1) download URL to a temp file via AppleScript + curl
function downloadToTemp(url) {
  var tempDir = Folder.temp.fsName;
  var out = tempDir + "/img_" + Date.now() + ".png";
  var as = 'set outPath to ' + '"' + out.replace(/"/g,'\\"') + '"' + '\n' +
           'set cmd to "curl -s -S -L ' + url.replace(/"/g,'\\"') + ' -o " & quoted form of outPath' + '\n' +
           'do shell script cmd' + '\n' +
           'return outPath';
  var saved = app.doScript(as, ScriptLanguage.applescriptLanguage);
  return new File(saved);
}

// 2) find a page item by .label
function findByLabel(label, doc) {
  doc = doc || (app.documents.length ? app.activeDocument : null);
  if (!doc) return null;
  var items = doc.allPageItems;
  for (var i=0; i<items.length; i++) if (items[i].label === label) return items[i];
  return null;
}

if (app.documents.length) {
  var frame = findByLabel(LABEL);
  if (!frame || frame.graphics.length === 0) { alert("No image in '"+LABEL+"'"); }
  else {
    var newFile = downloadToTemp(URL);
    var link = frame.graphics[0].itemLink;
    link.relink(newFile);
    link.update(); // optional; ensures preview/modified time is synced
    alert("Relinked to new download.");
  }
}
