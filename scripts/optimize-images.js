const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const dir = path.join(__dirname, "..", "assets", "images", "routes");
const files = fs.readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f));

(async () => {
  for (const file of files) {
    const name = path.parse(file).name;
    const src = path.join(dir, file);
    const before = fs.statSync(src).size;

    const big = await sharp(src).rotate()
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 72 })
      .toFile(path.join(dir, name + ".webp"));

    const small = await sharp(src).rotate()
      .resize({ width: 740, withoutEnlargement: true })
      .webp({ quality: 70 })
      .toFile(path.join(dir, name + "-740.webp"));

    console.log(
      `${file}: ${(before / 1024).toFixed(0)} KB -> ` +
      `${(big.size / 1024).toFixed(0)} KB (1200) / ${(small.size / 1024).toFixed(0)} KB (740)`
    );
  }
})();