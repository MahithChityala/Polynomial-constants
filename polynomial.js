const fs = require("fs");
const path = require("path");

// ---------- Utility: Read JSON Safely ----------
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

// ---------- Decode shares ----------
function decodeShares(jsonData) {
  let shares = [];
  for (let key in jsonData) {
    if (key !== "keys") {
      let x = BigInt(key);
      let base = parseInt(jsonData[key].base);
      let value = jsonData[key].value;
      let y = BigInt(parseInt(value, base)); // BigInt for safe handling
      shares.push([x, y]);
    }
  }
  return shares;
}

// ---------- Modular arithmetic helpers ----------
function modInverse(a, m) {
  // Extended Euclidean Algorithm
  let m0 = m;
  let x0 = 0n, x1 = 1n;
  a = ((a % m) + m) % m;

  while (a > 1n) {
    let q = a / m;
    [a, m] = [m, a % m];
    [x0, x1] = [x1 - q * x0, x0];
  }

  if (x1 < 0n) x1 += m0;
  return x1;
}

function lagrangeInterpolationAtZero(points, k, prime) {
  let secret = 0n;
  for (let i = 0; i < k; i++) {
    let [xi, yi] = points[i];
    let term = yi;

    for (let j = 0; j < k; j++) {
      if (i !== j) {
        let [xj] = points[j];
        let numerator = (-xj + prime) % prime;
        let denominator = (xi - xj + prime) % prime;
        term = (term * numerator % prime) * modInverse(denominator, prime) % prime;
      }
    }
    secret = (secret + term + prime) % prime;
  }
  return secret;
}

// ---------- Main function ----------
function findSecret(jsonData) {
  let k = jsonData.keys.k;
  let shares = decodeShares(jsonData);

  // Use a large prime > biggest share (for safety pick 2^127 - 1 like in crypto)
  const prime = 170141183460469231731687303715884105727n;

  // Pick first k shares
  let points = shares.slice(0, k);

  return lagrangeInterpolationAtZero(points, k, prime);
}

// ---------- Run for test1 & test2 ----------
const test1 = readJsonFileSafe("test1.json");
const test2 = readJsonFileSafe("test2.json");

if (test1) {
  console.log("test1:", findSecret(test1).toString());
}
if (test2) {
  console.log("test2:", findSecret(test2).toString());
}
