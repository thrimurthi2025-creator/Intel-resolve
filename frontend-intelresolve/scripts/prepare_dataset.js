const fs = require("fs");
const https = require("https");
const readline = require("readline");
const zlib = require("zlib");
const path = require("path");

const downloadUrl =
  "https://raw.githubusercontent.com/datasets/geonames/master/data/in.csv";
// Alternatively we can use a small mocked version of the dataset so the UI can function smoothly, because downloading GeoNames or full OSM export takes time and is huge.
// Let's create a dataset script that generates a mock file, but the user requested an offline feature so we mock 1,000 localities in Kerala first, or just enough for a very fast demo.
