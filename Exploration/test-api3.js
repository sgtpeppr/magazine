#target "InDesign"
#include "json2.js"

(function () {
    var url = "https://staging-api.cbislands.com:3000/magazine/listings";

    // Data you want to send in the POST body
    var postData = {
        listings: ["127063"]
    };

    // Convert to JSON and escape quotes for AppleScript
    var jsonPayload = JSON.stringify(postData).replace(/"/g, '\\"');

    var as = [
        'set theURL to "' + url.replace(/"/g, '\\"') + '"',
        'set theData to "' + jsonPayload + '"',
        'set cmd to "/usr/bin/curl -sS -L --fail --compressed -X POST " & ' +
            ' "-H " & quoted form of "Content-Type: application/json" & ' +
            ' " -d " & quoted form of theData & ' +
            ' " " & quoted form of theURL',
        'try',
        '  set r to do shell script cmd',
        '  return r',
        'on error errMsg number errNum',
        '  return "{\\"applescript_error\\":{\\"number\\":" & errNum & ",\\"message\\":\\"" & errMsg & "\\"}}"',
        'end try'
    ].join("\n");

    var raw = app.doScript(as, ScriptLanguage.applescriptLanguage);

    // Error check
    if (/^\{\s*"applescript_error"/.test(raw)) {
        alert("Shell call failed:\n" + raw);
        return;
    }

    // Parse JSON
    var data;
    try {
        data = JSON.parse(raw);
    } catch (e) {
        alert("JSON parse failed:\n" + e + "\n\nResponse snippet:\n" + raw.substr(0, 500));
        return;
    }

    alert("POST returned: " + JSON.stringify(data, null, 2));
})();
