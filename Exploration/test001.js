/*
  Report_Labeled_Objects.jsx
  - Scans active InDesign document
  - Reports labels and basic info to a CSV on Desktop
  - Selects all items that have any label set

  How to run:
  1) Save this file as .jsx into your Scripts Panel folder:
     ~/Library/Preferences/Adobe InDesign/Version */en_US/Scripts/Scripts Panel/
  2) In InDesign: Window > Utilities > Scripts, double-click to run.
*/

#target "InDesign"

(function () {
  if (app.documents.length === 0) {
    alert("Open a document first.");
    return;
  }

  var doc = app.activeDocument;
  var items = doc.allPageItems; // includes grouped/anchored items
  var outPath = Folder.desktop.fsName + "/LabeledObjects-" + timestamp() + ".csv";
  var file = new File(outPath);

  // CSV header
  var rows = [];
  rows.push([
    "Page",
    "Type",
    "Label(.label)",
    'Label("ScriptLabel")',
    "TextPreview",
    "GeometricBounds (t,l,b,r)"
  ].join(","));

  var labeledRefs = [];
  for (var i = 0; i < items.length; i++) {
    var it = items[i];

    var labelProp = safeStr(it.label);
    var labelKV = safeStr(safeExtract(it, "ScriptLabel"));

    var hasAnyLabel = (labelProp !== "" || labelKV !== "");
    if (hasAnyLabel) labeledRefs.push(it);

    var pageName = getLocationName(it);
    var typeName = getTypeName(it);
    var bounds = getBounds(it);
    var preview = (typeName === "TextFrame") ? textPreview(it, 80) : "";

    rows.push(csv([
      pageName,
      typeName,
      labelProp,
      labelKV,
      preview,
      bounds
    ]));
  }

  // Write CSV
  if (!file.parent.exists) file.parent.create();
  if (file.open("w")) {
    file.write(rows.join("\n"));
    file.close();
    // Select labeled items (if any)
    try {
      app.select(NothingEnum.NOTHING);
      if (labeledRefs.length > 0) app.select(labeledRefs);
    } catch (_) {}

    alert("Done.\n\nSaved CSV to:\n" + outPath +
          "\n\nFound " + items.length + " items; " + labeledRefs.length + " with a label.\n" +
          "Labeled items are now selected.");
  } else {
    alert("Couldn't write file:\n" + outPath);
  }

  // ---- helpers ----
  function getLocationName(it) {
    try {
      if (it.parentPage) return it.parentPage.name;
      // Master spreads
      var p = it.parent;
      while (p && !isDoc(p)) {
        if (isMasterSpread(p)) return "[Master: " + p.name + "]";
        p = p.parent;
      }
      return "[Pasteboard/Unknown]";
    } catch (e) { return "[Unknown]"; }
  }

  function isDoc(o) { return o && o.constructor && o.constructor.name === "Document"; }
  function isMasterSpread(o) { return o && o.constructor && o.constructor.name === "MasterSpread"; }

  function getTypeName(it) {
    try {
      if (it.reflect && it.reflect.name) return it.reflect.name;
      if (it.constructor && it.constructor.name) return it.constructor.name;
    } catch (_) {}
    return "PageItem";
  }

  function getBounds(it) {
    try {
      var gb = it.geometricBounds; // [top, left, bottom, right]
      return "[" + round(gb[0]) + "," + round(gb[1]) + "," + round(gb[2]) + "," + round(gb[3]) + "]";
    } catch (e) { return "[]"; }
  }

  function textPreview(tf, n) {
    try {
      var s = tf.contents || "";
      s = s.replace(/\r|\n/g, " ").replace(/\s{2,}/g, " ").substr(0, n);
      return s;
    } catch (_) { return ""; }
  }

  function safeExtract(it, key) {
    try { return it.extractLabel(key) || ""; } catch (_) { return ""; }
  }

  function safeStr(v) {
    if (v === null || typeof v === "undefined") return "";
    return String(v);
  }

  function csv(arr) {
    // Basic CSV escaping: wrap each cell in quotes and double any internal quotes
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var cell = String(arr[i]);
      cell = cell.replace(/"/g, '""');
      out.push('"' + cell + '"');
    }
    return out.join(",");
  }

  function round(x) {
    var n = Number(x);
    if (isNaN(n)) return x;
    return Math.round(n * 100) / 100;
  }

  function timestamp() {
    var d = new Date();
    function pad(n){ return (n<10?"0":"") + n; }
    return d.getFullYear() + "-" + pad(d.getMonth()+1) + "-" + pad(d.getDate()) + "_" +
           pad(d.getHours()) + "-" + pad(d.getMinutes());
  }
})();