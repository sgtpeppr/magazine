/** Listing.jsx – model (details as array) */

var Listing = (function(){
  function htmlUnescape(s){
    if (s == null) return s;
    s = String(s)
      .replace(/&amp;/g, '&')
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>');
    s = s.replace(/&#(\d+);/g, function(_, n){ return String.fromCharCode(parseInt(n,10)); });
    return s;
  }

  // Turn details into an array of strings (keep order for known keys)
  function toDetailsArray(details){
    if (!details) return [];
    // If API already provides array of strings, use it
    if (details && typeof details.length === 'number') {
      var out = [];
      for (var i=0; i<details.length; i++){
        var v = details[i];
        if (v != null && String(v).replace(/\s+/g,'') !== '') out.push(String(v));
      }
      return out;
    }
    // Otherwise assume object; pick common fields in order, then extras
    var orderedKeys = ['beds','baths','halfBaths','livingArea','lotSize'];
    var outArr = [];

    for (var k=0; k<orderedKeys.length; k++){
      var key = orderedKeys[k];
      if (details.hasOwnProperty(key) && details[key] != null && String(details[key]).replace(/\s+/g,'') !== ''){
        outArr.push(String(details[key]));
      }
    }
    // Add any extra keys not in orderedKeys
    for (var prop in details) if (details.hasOwnProperty(prop)){
      var skip = false;
      for (var m=0; m<orderedKeys.length; m++){
        if (prop === orderedKeys[m]) { skip = true; break; }
      }
      if (!skip){
        var val = details[prop];
        if (val != null && String(val).replace(/\s+/g,'') !== '') outArr.push(String(val));
      }
    }
	
    return outArr;
  }

  function Listing(raw){
    raw = raw || {};
    this.id          = raw.listingId || raw.id || null;
    this.line1       = raw.line1 || "";
    this.line2       = raw.line2 || "";
    this.details     = toDetailsArray(raw.details);  // ← array
    this.price       = raw.price || "";
    this.listingId   = raw.listingId || "";
    this.description = raw.description || "";
    this.qrCodeUrl   = htmlUnescape(raw.qrCode || null);
    this.images      = raw.images || [];
    this.raw         = raw;
  }

  Listing.fromArray = function(arr){
    var out = [];
    if (!arr || !arr.length) return out;
    for (var i=0; i<arr.length; i++) out.push(new Listing(arr[i]));
    return out;
  };

  return Listing;
})();