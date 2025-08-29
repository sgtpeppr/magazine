/** DocManager.jsx – open template, place data, save/export (ListingXX-Field labels) */

var DocManager = (function(){
  function DocManager(opts){
    opts = opts || {};
    this.templatePath = opts.templatePath || '';
	// Always use the configured output folder (fallback = Desktop)
    this.outputFolder = (CONFIG && CONFIG.OUTPUT_FOLDER) ? CONFIG.OUTPUT_FOLDER : Folder.desktop.fsName;
  }

  DocManager.prototype.openFromTemplate = function(){
    if (!this.templatePath) throw new Error('templatePath not set');
    var f = File(this.templatePath);
    if (!f.exists) throw new Error('Template not found: ' + this.templatePath);
    Utils.log('Opening template', f.fsName);
    var doc = app.open(f);
    return doc;
  };

  /**
   * Fill N listings using labels like:
   *   Listing01-Line1, Listing01-Line2, Listing01-Details, Listing01-Price,
   *   Listing01-ListingID, Listing01-Description, Listing01-QRcode
   * And images:
   *   Listing01-Image01, Listing01-Image02, ...
   *
   * @param {Document} doc
   * @param {Listing[]} listings
   * @param {number} startIndex  (1-based; default 1)
   */
  DocManager.prototype.fillListings = function(doc, listings, startIndex){
    if (!doc) throw new Error('doc required');
    listings = listings || [];
    var start = startIndex || 1;

    for (var i = 0; i < listings.length; i++){
      var L = listings[i];
      var idx = start + i;
      var prefix = "Listing" + pad2(idx) + "-";

      // 7 text fields
      setTextByLabel(doc, prefix + "Line1",       L.line1);
      setTextByLabel(doc, prefix + "Line2",       L.line2);
      // setTextByLabel(doc, prefix + "Details",  L.detailsString); // ← remove this
      setDetailsByLabel(doc, prefix + "Details",  L.details, {
        separator: " • ",                    // customize freely (e.g., " | ")
        paragraphStyleName: "Details",       // optional; apply if exists
        separatorStyleName: "DetailsSeparator" // optional; apply if exists
      });
      setTextByLabel(doc, prefix + "Price",       L.price);
      setTextByLabel(doc, prefix + "ListingID",   L.listingId || L.id || "");
      setTextByLabel(doc, prefix + "Description", L.description);
      // QR code is an image URL → place into a rectangle with the QRcode label
      placeImageIfLabeled(doc, prefix + "QRcode", L.qrCodeUrl);

      // Images array → place into frames ListingXX-Image01, Image02, ...
      if (L.images && L.images.length){
        for (var k = 0; k < L.images.length; k++){
          var img = L.images[k];
          var url = img && img.url ? img.url : null;
          if (!url) continue;
          var imgLabel = prefix + "Image" + pad2(k+1);
          placeImageIfLabeled(doc, imgLabel, url);
        }
      }
    }
  };

  /** Helpers */

  function pad2(n){
    n = parseInt(n, 10);
    return (n < 10 ? "0" : "") + n;
  }

  // --- Label helpers ---
  function getLabel(it){
    try {
      // 1) Plain script label (from the Script Label panel)
      if (it.label && String(it.label).length) return String(it.label);
    } catch (e) {}
    try {
      // 2) Key/value label store (fallbacks)
      var v = it.extractLabel('ScriptLabel'); if (v) return String(v);
      v = it.extractLabel('label');           if (v) return String(v);
      v = it.extractLabel('Label');           if (v) return String(v);
    } catch (e2) {}
    return '';
  }
  
  function setTextByLabel(doc, label, value){
    if (value == null) value = "";
    var items = doc.pageItems.everyItem().getElements();
    for (var i=0; i<items.length; i++){
      var it = items[i];
      try {
        if (getLabel(it) === label && it.hasOwnProperty('contents')){
          it.contents = String(value);
        }
      } catch(e){}
    }
  }
 
  // Formats and sets "Details" from an array, with optional styles.
  function setDetailsByLabel(doc, label, arr, opts){
    arr  = arr || [];
    opts = opts || {};
    var sep = (opts.separator != null) ? String(opts.separator) : " • ";
    var pStyleName  = opts.paragraphStyleName || null;      // e.g., "Details"
    var sepStyleName= opts.separatorStyleName || null;       // e.g., "DetailsSeparator"
  
    // Build the string once
    var joined = arr.join(sep);
  
    // Resolve styles if present (optional)
    var pStyle = null, sepStyle = null;
    if (pStyleName) {
      try { pStyle = doc.paragraphStyles.itemByName(pStyleName); if (!pStyle.isValid) pStyle = null; } catch(e){}
    }
    if (sepStyleName) {
      try { sepStyle = doc.characterStyles.itemByName(sepStyleName); if (!sepStyle.isValid) sepStyle = null; } catch(e){}
    }
  
    // Find the target item by label and write + style
    var items = doc.pageItems.everyItem().getElements();
    for (var i=0; i<items.length; i++){
      var it = items[i];
      try {
        if (getLabel(it) === label && it.hasOwnProperty('texts')){
          if (it.hasOwnProperty('contents')) it.contents = joined;
  
          // Apply paragraph style to the whole text (optional)
          if (pStyle) {
            try { it.texts[0].appliedParagraphStyle = pStyle; } catch(e){}
          }
  
          // Style each separator occurrence (optional)
          if (sepStyle && sep && sep.length){
            try {
              var txt = it.texts[0];
              var start = 0, idx;
              while ((idx = txt.contents.indexOf(sep, start)) !== -1){
                var rng = txt.characters.itemByRange(idx, idx + sep.length - 1);
                rng.appliedCharacterStyle = sepStyle;
                start = idx + sep.length;
              }
            } catch(e){}
          }
        }
      } catch(e){}
    }
  } 
  
  function placeImageIfLabeled(doc, label, url){
    if (!url) return;
    try {
      var file = Utils.downloadToTemp(url, sanitizeName(label) + getExt(url));
      var rects = doc.rectangles.everyItem().getElements();
      for (var i=0; i<rects.length; i++){
        var r = rects[i];
        try {
          if (getLabel(r) === label){
            r.place(file);
            r.fit(FitOptions.PROPORTIONALLY);
            r.fit(FitOptions.CENTER_CONTENT);
          }
        } catch(e){}
      }
    } catch (err){
      Utils.log('Image placement failed for', label, url, err);
    }
  }
  
  function sanitizeName(s){
    return String(s).replace(/[^A-Za-z0-9._-]+/g, "_");
  }

  function getExt(url){
    var m = String(url).match(/\\.(png|jpg|jpeg|gif|tif|tiff)(\\?|$)/i);
    return m ? ('.' + m[1]) : '.img';
  }

  DocManager.prototype.saveINDD = function(doc, outName){
    var folder = new Folder(this.outputFolder);
    if (!folder.exists) folder.create();
    var outFile = new File(folder.fsName + '/' + (outName || ('Listings_' + (new Date().getTime()))) + '.indd');
    Utils.log('Saving', outFile.fsName);
    doc.save(outFile);
    return outFile;
  };

  DocManager.prototype.exportPDF = function(doc, outName){
    var folder = new Folder(this.outputFolder);
    if (!folder.exists) folder.create();
    var outFile = new File(folder.fsName + '/' + (outName || ('Listings_' + (new Date().getTime()))) + '.pdf');
    Utils.log('Exporting PDF', outFile.fsName);
    var pdfPreset = app.pdfExportPresets.firstItem(); // or itemByName('YourPreset')
    doc.exportFile(ExportFormat.PDF_TYPE, outFile, false, pdfPreset);
    return outFile;
  };

  return DocManager;
})();