const fs = require("fs");
const path = require("path");

function readJsonFileSafe(fileName) {
  const filePath = path.join(__dirname, fileName);
  try {
    if (!fs.existsSync(filePath)) {
      console.error(`File not found: ${fileName}`);
      return null;
    }
    const content = fs.readFileSync(filePath, "utf8");
    if (!content || content.trim().length === 0) {
      console.error(`File is empty: ${fileName}`);
      return null;
    }
    return JSON.parse(content);
  } catch (error) {
    console.error(`Failed to read or parse ${fileName}:`, error.message);
    return null;
  }
}

const test1 = readJsonFileSafe("test1.json");
const test2 = readJsonFileSafe("test2.json");

function decodeShares(jsonData) {
  let shares = [];
  for (let key in jsonData) {
    if (key !== "keys") {
      let x = parseInt(key); // x is the index
      let base = parseInt(jsonData[key].base);
      let value = jsonData[key].value;
      let y = parseInt(value, base); // decode y from given base
      shares.push([x, y]);
    }
  }
  return shares;
}

function lagrangeInterpolationAtZero(points, k) {
  let result = 0;

  for (let i = 0; i < k; i++) {
    let [xi, yi] = points[i];
    let term = yi;

    for (let j = 0; j < k; j++) {
      if (i !== j) {
        let [xj] = points[j];
        term *= (0 - xj) / (xi - xj);
      }
    }
    result += term;
  }

  return Math.round(result); 
}

// Main function
function findSecret(jsonData) {
  let k = jsonData.keys.k;
  let shares = decodeShares(jsonData);


  let points = shares.slice(0, k);

  return lagrangeInterpolationAtZero(points, k);
}

if (test1) {
  console.log(" test1:", findSecret(test1));
}
if (test2) {
  console.log(" test2:", findSecret(test2));
}
