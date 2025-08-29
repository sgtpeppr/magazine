#target "InDesign"

#include "json2.js";

// --- API endpoint ---
var url = "https://staging-api.cbislands.com:3000/magazine/listings"; // must return JSON

// --- AppleScript to run curl ---
var as = 'set cmd to "curl -s -S -L ';

as += url + '"\n' +
      'set r to do shell script cmd\n' +
      'return r';

// --- Run and parse ---
var raw = app.doScript(as, ScriptLanguage.applescriptLanguage);
var data = JSON.parse(raw);

// --- Use the JSON ---
alert("Got " + data.items.length + " items");
