/** Config.jsx – static configuration */

var here = File($.fileName).parent.parent;         // folder of bootstrap.jsx
var templatesFolder = new Folder(here + "/templates");

var CONFIG = {
  BASE_URL: 'https://staging-api.cbislands.com:3000',

  TEMPLATE_MAP: {
    '1 Listing 2 Pages' : templatesFolder.fsName + '/1 listing 2 pages.indt',
    '1 Listing 1 Page'  : templatesFolder.fsName + '/1 listing 1 page.indt',
    '2 Listings 1 Page' : templatesFolder.fsName + '/2 listings 1 page.indt',
    '8 Listings 1 Page' : templatesFolder.fsName + '/8 listings 1 page.indt'
  },

  TEMPLATE_COUNTS: {
    '1 Listing 2 Pages': 1,
    '1 Listing 1 Page':  1,
    '2 Listings 1 Page': 2,
    '8 Listings 1 Page': 8
  },

  // 👇 NEW: per-template max lengths for API truncation
  MAX_LENGTHS: {
    '1 Listing 2 Pages': { line1: 120, line2: 120, description: 800 },
    '1 Listing 1 Page' : { line1: 100, line2: 100, description: 400 },
    '2 Listings 1 Page': { line1: 80,  line2: 80,  description: 300 },
    '8 Listings 1 Page': { line1: 50,  line2: 50,  description: 160 }
  },

  // Fallback if template key is missing
  DEFAULT_MAX_LENGTHS: { line1: 100, line2: 100, description: 400 },

  OUTPUT_FOLDER: Folder.desktop.fsName
};