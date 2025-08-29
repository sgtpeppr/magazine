/** SolaceAPI.jsx – client for magazine endpoints (IDs-based) */

var SolaceAPI = (function(){
  function SolaceAPI(opts){
    opts = opts || {};
    this.baseUrl = opts.baseUrl || CONFIG.BASE_URL;
  }

  /**
   * Fetch listings by explicit IDs.
   * @param {Array<string|number>} idArray
   * @param {Object=} opts  e.g., { maxLengths: { line1: n, line2: n, description: n } }
   */
  SolaceAPI.prototype.fetchListingsByIds = function(idArray, opts){
    if (!idArray || !idArray.length) throw new Error('At least one listing ID is required');
    opts = opts || {};

    // Normalize IDs to strings without whitespace
    var ids = [];
    for (var i=0; i<idArray.length; i++) ids.push(String(idArray[i]).replace(/\s+/g,''));

    var url = this.baseUrl + '/magazine/listings';
    var payload = { listings: ids };

    // Attach maxLengths only if provided
    if (opts.maxLengths) {
      // Ensure numbers (ExtendScript sometimes passes strings)
      var ml = opts.maxLengths;
      payload.maxLengths = {
        line1: Number(ml.line1),
        line2: Number(ml.line2),
        description: Number(ml.description)
      };
    }

    Utils.log('POST', url, 'payload.listings=', ids.join(','), 'max=', JSON.stringify(payload.maxLengths || {}));
    var raw = Utils.httpPostJSON(url, payload);
    Utils.log('RAW (first 500):', String(raw).substr(0, 500));

    var data  = Utils.parseJSON(raw);
    var items = (data && data.items) ? data.items : (data || []);
    return Listing.fromArray(items);
  };

  return SolaceAPI;
})();