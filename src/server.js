// Test fixture: deliberately calls vulnerable package APIs with request input.
const http = require("http");
const _ = require("lodash");
const axios = require("axios");
const minimist = require("minimist");

const args = minimist(process.argv.slice(2));

// lodash 4.17.15: _.template with user-controlled options (CVE-2021-23337)
function renderGreeting(query) {
  const compiled = _.template("Hello <%= name %>", { variable: query.variable });
  return compiled({ name: query.name });
}

// axios 0.21.0: outbound fetch of a user-supplied URL through the env proxy
// (NO_PROXY matching and native proxy agent advisories)
async function fetchPreview(url) {
  const res = await axios.get(url, { proxy: false, timeout: 5000 });
  return String(res.data).slice(0, 200);
}

http
  .createServer(async (req, res) => {
    const u = new URL(req.url, "http://localhost");
    const query = Object.fromEntries(u.searchParams);
    try {
      if (u.pathname === "/greet") return res.end(renderGreeting(query));
      if (u.pathname === "/preview") return res.end(await fetchPreview(query.url));
      res.statusCode = 404;
      res.end("not found");
    } catch (err) {
      res.statusCode = 500;
      res.end(String(err));
    }
  })
  .listen(args.port || 3000);
