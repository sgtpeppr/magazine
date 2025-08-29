/** Utils.jsx – light helpers for logging, JSON, and AppleScript curl */

var Utils = (function(){
  var self = {};

  self.VERSION = "0.1.0";

/** Basic logger: writes to console AND a Desktop file (with simple rotation) */
  self.log = function(){
    var msg = Array.prototype.slice.call(arguments).join(" ");
    var line = "[Solace] " + msg;

    // Console (if visible)
    try { $.writeln(line); } catch (e) {}

    // File logging
    try {
      var LOG_MAX_BYTES = 1024 * 1024; // ~1 MB
      var logFile = new File(Folder.desktop + "/solace_log.txt");
      var bakFile = new File(Folder.desktop + "/solace_log.bak.txt");

      // Rotate if too large
      if (logFile.exists && logFile.length > LOG_MAX_BYTES) {
        if (bakFile.exists) bakFile.remove();
        logFile.copy(bakFile.fsName);
        logFile.remove();
      }

      // Append line with ISO timestamp
      logFile.open("a");
      logFile.writeln(new Date().toISOString() + " " + msg);
      logFile.close();
    } catch (e2) {
      // As a last resort, surface the error once
      try { $.writeln("[Solace] Log write failed: " + e2); } catch (e3) {}
    }
  };
  
  /** Defensive JSON parse (requires json2.js if your host lacks JSON) */
  self.parseJSON = function(str){
    try {
      if (typeof JSON === 'undefined' || !JSON.parse) throw new Error('JSON not available');
      return JSON.parse(str);
    } catch (e) {
      throw new Error("JSON parse failed: " + e + "\nData: " + String(str).substr(0, 300));
    }
  };

  /** AppleScript + curl GET (Mac only). Returns stdout string. */
  self.httpGet = function(url){
    var cmd = 'curl -s -S -L ' + shellQuote(url);
    return runAppleScriptCurl(cmd);
  };
	
  /** AppleScript + curl POST with JSON body */
  self.httpPostJSON = function(url, payloadObj){
    var body = JSON.stringify(payloadObj || {});
    var cmd = 'curl -s -S -L -X POST --data ' + shellQuote(body) + ' ' + shellQuote(url);
    return runAppleScriptCurl(cmd);
  };

  /** Save a URL to a temp file (for images); returns File */
  self.downloadToTemp = function(url, suggestedName){
    var temp = Folder.temp;
    var name = suggestedName || (new Date().getTime() + "_dl");
    var out = File(temp.fsName + "/" + name);
    var cmd = 'curl -s -S -L ' + shellQuote(url) + ' -o ' + shellQuote(out.fsName);
    runAppleScriptCurl(cmd);
    return out;
  };

  /** Quote for shell */
  function shellQuote(s){
    s = String(s);
    // Single-quote safe wrapping for sh
    return "'" + s.replace(/'/g, "'\\''") + "'";
  }

  /** Execute curl via AppleScript */
  function runAppleScriptCurl(cmd){
    var as = 'set r to do shell script "' + cmd.replace(/"/g,'\\"') + '"\nreturn r';
    return app.doScript(as, ScriptLanguage.applescriptLanguage);
  }

  return self;
})();