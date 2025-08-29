/** UIManager.jsx – template selection and listing ID collection (no Output section) */

var UIManager = (function(){
  function UIManager(){}

  var BASE_WIDTH   = 400;
  var BASE_HEIGHT  = 150;
  var ROW_HEIGHT   = 30;
  var BOTTOM_PAD   = 80;

  UIManager.prototype.promptRunConfig = function(){
    var dlg = new Window('dialog', 'Solace – Build from Listing IDs');
    dlg.orientation   = 'column';
    dlg.alignChildren = 'fill';
    dlg.onResizing = dlg.onResize = function(){ this.layout.resize(); };

    // --- Template chooser ---
    var pTemplate = dlg.add('panel', undefined, 'Choose Template');
    pTemplate.orientation   = 'column';
    pTemplate.alignChildren = 'left';

    var templateNames = [
      '1 Listing 2 Pages',
      '1 Listing 1 Page',
      '2 Listings 1 Page',
      '8 Listings 1 Page'
    ];
    var dd = pTemplate.add('dropdownlist', undefined, templateNames);
    dd.selection = 0;

    // --- IDs panel ---
    var pIDs = dlg.add('panel', undefined, 'Listing IDs');
    pIDs.orientation   = 'column';
    pIDs.alignChildren = 'fill';

    var idFields = [];

    // --- replace ensureSizeFor() with this version ---
    function ensureSizeFor(count){
      // Compute explicit size so buttons are always visible
      var h = BASE_HEIGHT + Math.max(0, (count - 1) * ROW_HEIGHT) + BOTTOM_PAD;
      var w = BASE_WIDTH;
		
      // Enforce min size (ScriptUI honors minimumSize more reliably than preferredSize)
      dlg.minimumSize = [w, h];
      dlg.size        = [w, h];     // force actual window size
      dlg.layout.layout(true);
      dlg.layout.resize();
		
      try { dlg.center(); } catch (e) {}
    }
	
    function rebuildIdInputs(){
      while (pIDs.children.length > 0) pIDs.remove(pIDs.children[0]);
      idFields = [];

      var chosenName = dd.selection ? dd.selection.text : templateNames[0];
      var count = CONFIG.TEMPLATE_COUNTS[chosenName] || 1;

      for (var j=0; j<count; j++){
        var g = pIDs.add('group');
        g.orientation = 'row';
        g.alignChildren = ['left','center'];
        g.add('statictext', undefined, 'Listing ID ' + (j+1) + ':');
        var fld = g.add('edittext', undefined, '');
        fld.characters = 24;
        idFields.push(fld);
      }
      dlg.layout.layout(true);
      ensureSizeFor(count);
    }

    dd.onChange = rebuildIdInputs;
    rebuildIdInputs();
    dlg.onShow = function(){
      var chosenName = dd.selection ? dd.selection.text : templateNames[0];
      var count = CONFIG.TEMPLATE_COUNTS[chosenName] || 1;
      ensureSizeFor(count);
    };

    // --- Buttons ---
    // var btns = dlg.add('group');
    // btns.alignment = 'right';
    // var ok     = btns.add('button', undefined, 'Run');
    // var cancel = btns.add('button', undefined, 'Cancel');
    var btns = dlg.add('group');
    btns.orientation = 'row';
    btns.alignment   = 'center';   // <-- center horizontally (use 'right' if you prefer)
    btns.margins     = [0, 8, 0, 12];

    var ok     = btns.add('button', undefined, 'Run');
    var cancel = btns.add('button', undefined, 'Cancel');

    ok.minimumSize     = [90, 26];
    cancel.minimumSize = [90, 26];
	
    var result = null;
    ok.onClick = function(){
      var chosenName = dd.selection ? dd.selection.text : templateNames[0];
      var ids = [];
      for (var i=0; i<idFields.length; i++){
        var v = String(idFields[i].text || '').replace(/\s+/g,'');
        if (!v){ alert('Listing ID ' + (i+1) + ' is required.'); return; }
        ids.push(v);
      }
      result = {
        templateName: chosenName,
        templatePath: CONFIG.TEMPLATE_MAP[chosenName],
        listingIds:   ids,
        outputFolder: CONFIG.OUTPUT_FOLDER   // 👈 pulled from config
      };
      dlg.close(1);
    };
    cancel.onClick = function(){ dlg.close(0); };

    var r = dlg.show();
    if (r !== 1) return null;
    return result;
  };

  return UIManager;
})();