// Simple InDesign Script to Create a JSON Object
// Save as: createJSON.jsx



(function () {
    // Create a basic JavaScript object
    var data = {
        title: "Example Document",
        author: "John Doe",
//        created: new Date().toISOString(),
        pages: 12
    };

    // Convert the object to a JSON string
    var jsonString = JSON.stringify(data, null, 4);

    // Show the JSON in an alert dialog
    alert("Generated JSON:\n" + jsonString);

    // (Optional) Save JSON to file on Desktop
    var jsonFile = new File(Folder.desktop + "/example.json");
    jsonFile.open("w");
    jsonFile.write(jsonString);
    jsonFile.close();

    alert("JSON file saved to Desktop.");
})();