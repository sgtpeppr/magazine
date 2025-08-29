/** App.jsx – main coordinator (IDs-based flow) */

var App = (function(){
  var self = {};

  self.run = function(){
    Utils.log('App starting v' + (Utils.VERSION || '0'));

    var ui = new UIManager();
    var cfg = ui.promptRunConfig();
    if (!cfg) { alert('Canceled.'); return; }
    if (!cfg.templatePath){
      alert('No template configured for: ' + cfg.templateName);
      return;
    }

    // Resolve maxLengths for this template
    var max = (CONFIG.MAX_LENGTHS && CONFIG.MAX_LENGTHS[cfg.templateName]) || CONFIG.DEFAULT_MAX_LENGTHS;

    var api = new SolaceAPI({ baseUrl: CONFIG.BASE_URL });
    var listings = api.fetchListingsByIds(cfg.listingIds, { maxLengths: max });
    if (!listings.length){
      alert('No listings returned for IDs: ' + cfg.listingIds.join(', '));
      return;
    }

    var dm  = new DocManager({ templatePath: cfg.templatePath });
    var doc = dm.openFromTemplate();

    var n = CONFIG.TEMPLATE_COUNTS[cfg.templateName] || 1;
    if (n === 1) {
      dm.fillListings(doc, [listings[0]], 1);
    } else {
      dm.fillListings(doc, listings.slice(0, n), 1);
    }

    var base  = 'Listings_' + cfg.listingIds.join('_');
    var saved = dm.saveINDD(doc, base);
    var pdf   = dm.exportPDF(doc, base);

    alert(
      'Done!\n' +
      'Template: ' + cfg.templateName + '\n' +
      'IDs: ' + cfg.listingIds.join(', ') + '\n' +
      'MaxLengths: ' + JSON.stringify(max) + '\n\n' +
      'Output: ' + ((CONFIG && CONFIG.OUTPUT_FOLDER) ? CONFIG.OUTPUT_FOLDER : Folder.desktop.fsName) + '\n' +
      'INDD: ' + saved.fsName + '\n' +
      'PDF: ' + pdf.fsName
    );
  };

  return self;
})();