#target "InDesign"

// Workaround for ExtendScript weirdness:
// If JSON exists but is not useful, delete it so json2.js can redefine it.

try {
  if (typeof JSON !== 'undefined') {
    JSON = undefined;
  }
} catch(e) {
  // ignore
}

function safeEval(path){
  var f = File(path);
  if (!f.exists) { alert("Missing file: " + f.fsName); throw new Error("Missing file: " + f.fsName); }
  try {
    $.evalFile(f);
  } catch (e) {
    alert("Failed to evalFile:\n" + f.fsName + "\n\n" + e);
    throw e;
  }
}

/**
 * Simple bootstrap to run the app from anywhere.
 * Adjust the relative paths as needed.
 */

(function bootstrap(){
  var here = File($.fileName).parent; // folder containing this file
  // Include order matters: utils → models → services → managers → app
  safeEval(File(here + "/vendor/json2.js"));
  $.evalFile(File(here + "/lib/Config.jsx"));
  $.evalFile(File(here + "/lib/Utils.jsx"));
  $.evalFile(File(here + "/models/Listing.jsx"));
  $.evalFile(File(here + "/services/SolaceAPI.jsx"));
  $.evalFile(File(here + "/managers/DocManager.jsx"));
  $.evalFile(File(here + "/managers/UIManager.jsx"));
  $.evalFile(File(here + "/App.jsx"));

  // Run
  try {
    App.run();
  } catch (e) {
    $.writeln("[FATAL] " + e + "\n" + e.stack);
    alert("Fatal error: " + e);
  }
})();

