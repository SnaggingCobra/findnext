const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const { URL } = require("node:url");

const root = __dirname;
const port = Number(process.env.PORT) || 3000;
const envFiles = [".env", ".env.local"];

for (const file of envFiles.reverse()) {
    const filePath = path.join(root, file);

    if (!fs.existsSync(filePath)) continue;

    for (const line of fs.readFileSync(filePath, "utf8").split(/\r?\n/)) {
        const match = line.match(/^([A-Za-z_][A-Za-z0-9_]*)=(.*)$/);
        if (match && process.env[match[1]] === undefined) {
            process.env[match[1]] = match[2].trim();
        }
    }
}

const movieHandler = require("./api/movies");
const mimeTypes = {
    ".css": "text/css",
    ".html": "text/html",
    ".js": "text/javascript",
    ".json": "application/json",
};

function sendJson(res, statusCode, body) {
    res.writeHead(statusCode, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
}

const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, `http://${req.headers.host}`);

    if (url.pathname === "/api/movies") {
        const query = Object.fromEntries(url.searchParams);
        const apiResponse = {
            status(code) {
                apiResponse.statusCode = code;
                return apiResponse;
            },
            json(body) {
                sendJson(res, apiResponse.statusCode || 200, body);
            },
        };

        try {
            await movieHandler({ method: req.method, query }, apiResponse);
        } catch (error) {
            console.error(error);
            sendJson(res, 500, { message: "Unable to fetch movie" });
        }
        return;
    }

    let requestedPath = decodeURIComponent(url.pathname);
    if (requestedPath === "/") requestedPath = "/index.html";

    const filePath = path.resolve(root, `.${requestedPath}`);
    if (!filePath.startsWith(`${root}${path.sep}`)) {
        res.writeHead(403);
        res.end("Forbidden");
        return;
    }

    fs.readFile(filePath, (error, content) => {
        if (error) {
            res.writeHead(404, { "Content-Type": "text/plain" });
            res.end("Not found");
            return;
        }

        res.writeHead(200, {
            "Content-Type": mimeTypes[path.extname(filePath)] || "application/octet-stream",
        });
        res.end(content);
    });
});

server.listen(port, "0.0.0.0", () => {
    console.log(`FindNext running at http://localhost:${port}`);
});
