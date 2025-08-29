#target "InDesign"

#include "json2.js";

const SOLACE_MAGAZINE_API = "https:/staging-api.cbislands.com:3000/magazine/listings";

const response = fetch(
	SOLACE_MAGAZINE_API, { 
		method: "POST", body: JSON.stringify(
			{ listings: ["XXXXX"] }) 
		});

const data = response.json();

// --- Use the JSON ---
alert("Got " + data.items.length + " items");
