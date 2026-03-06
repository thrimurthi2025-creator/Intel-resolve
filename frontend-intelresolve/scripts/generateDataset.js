const fs = require("fs");
const path = require("path");

const dataDir = path.join(__dirname, "..", "public", "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Generate a dummy dataset of 20000 locations for performance testing
const states = ["Kerala", "Karnataka", "Tamil Nadu", "Maharashtra", "Delhi"];
const districts = [
  "Kasaragod",
  "Kannur",
  "Wayanad",
  "Kozhikode",
  "Malappuram",
  "Palakkad",
  "Thrissur",
  "Ernakulam",
  "Idukki",
  "Kottayam",
  "Alappuzha",
  "Pathanamthitta",
  "Kollam",
  "Thiruvananthapuram",
];
const types = ["city", "town", "village", "suburb", "locality"];

const generateLocations = (count) => {
  const locations = [];

  // Always include Cheemeni to support the exact user example
  locations.push({
    name: "Cheemeni",
    state: "Kerala",
    district: "Kasaragod",
    lat: 12.3498,
    lon: 75.0932,
    type: "village",
  });

  for (let i = 0; i < count; i++) {
    locations.push({
      name: `Location_${i}`,
      state: states[Math.floor(Math.random() * states.length)],
      district: districts[Math.floor(Math.random() * districts.length)],
      lat: 8 + Math.random() * 10,
      lon: 74 + Math.random() * 5,
      type: types[Math.floor(Math.random() * types.length)],
    });
  }
  return locations;
};

const locations = generateLocations(50000);
const filePath = path.join(dataDir, "india_locations.min.json");

fs.writeFileSync(filePath, JSON.stringify(locations));
console.log(
  `Generated mock offline dataset with ${locations.length} locations at ${filePath}`,
);
