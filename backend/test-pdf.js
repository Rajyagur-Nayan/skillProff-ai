const pdfParse = require("pdf-parse");

console.log("Type:", typeof pdfParse);
console.log("Keys:", JSON.stringify(Object.keys(pdfParse), null, 2));

try {
  const mainCjs = require("pdf-parse/dist/pdf-parse/cjs/index.cjs");
  console.log("CJS Type:", typeof mainCjs);
  console.log("CJS Keys:", JSON.stringify(Object.keys(mainCjs), null, 2));
} catch (e) {
  console.log("Could not require cjs path directly");
}
