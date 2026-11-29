const fs = require("node:fs");
const path = require("node:path");

const sourceRoot = process.argv[2];
if (!sourceRoot) {
  throw new Error("Usage: node prepare-source.js <cloned-repository-path>");
}

function replaceExpected(filePath, oldValue, newValue, expectedCount = 1) {
  const contents = fs.readFileSync(filePath, "utf8");
  const count = contents.split(oldValue).length - 1;
  if (count !== expectedCount) {
    throw new Error(
      `Expected ${expectedCount} occurrence(s) of ${JSON.stringify(oldValue)} in ${filePath}, found ${count}`,
    );
  }
  fs.writeFileSync(filePath, contents.split(oldValue).join(newValue));
}

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(entryPath) : [entryPath];
  });
}

const frontendSource = path.join(sourceRoot, "frontend", "src");
let replacedApiUrls = 0;
for (const filePath of walk(frontendSource).filter((file) => /\.(js|jsx)$/.test(file))) {
  const contents = fs.readFileSync(filePath, "utf8");
  const count = contents.split("http://localhost:5000").length - 1;
  if (count > 0) {
    fs.writeFileSync(
      filePath,
      contents.split("http://localhost:5000").join("/api"),
    );
    replacedApiUrls += count;
  }
}
if (replacedApiUrls === 0) {
  throw new Error("No expected localhost API URLs found in the frontend source");
}

const backendRoot = path.join(sourceRoot, "backend2");
replaceExpected(
  path.join(backendRoot, "server.js"),
  'const key="idiot";',
  "const key=process.env.JWT_SECRET;",
);
replaceExpected(
  path.join(backendRoot, "middleware", "Auth.js"),
  'const key="idiot";',
  "const key=process.env.JWT_SECRET;",
);
replaceExpected(
  path.join(backendRoot, "server.js"),
  'mongoose.connect("mongodb://localhost:27017/bookstore")',
  'mongoose.connect(process.env.MONGODB_URI || "mongodb://localhost:27017/bookstore")',
);

console.log(`Prepared source: redirected ${replacedApiUrls} frontend API URL(s) to /api`);
