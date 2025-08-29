#target "InDesign"

// --- helper ---
function findByLabel(label, doc) {
  doc = doc || (app.documents.length ? app.activeDocument : null);
  if (!doc) { throw new Error("No active document."); }
  var items = doc.allPageItems;
  for (var i = 0; i < items.length; i++) {
    try {
      if (items[i].label === label) return items[i];
    } catch (_) {}
  }
  return null; // not found
}

// --- usage example ---
var LABEL = "TopField";              // exactly as set in Script Label panel
var NEW_TEXT = "Every ting irie mon";

var item = findByLabel(LABEL);
if (!item) {
  alert("No page item found with label: " + LABEL);
} else if (item.parentStory && item.constructor && item.constructor.name === "TextFrame") {
  item.parentStory.contents = NEW_TEXT;
  // Optional: select it so you can see which one was updated
  try { app.select(item); } catch (_) {}
  alert("Updated text in frame labeled '" + LABEL + "'.");
} else {
  alert("Found an item labeled '" + LABEL + "', but it's not a TextFrame.");
}