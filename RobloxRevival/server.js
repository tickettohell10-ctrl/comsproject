
const http = require("http");
const fs = require("fs");
const crypto = require("crypto");

const accountsFile = "accounts.json";

if (!fs.existsSync(accountsFile)) {
    fs.writeFileSync(accountsFile, "[]");
}

function getAccounts() {
    return JSON.parse(fs.readFileSync(accountsFile, "utf8"));
}

function saveAccounts(accounts) {
    fs.writeFileSync(accountsFile, JSON.stringify(accounts, null, 2));
}

function hashPassword(password, salt) {
    return crypto.scryptSync(password, salt, 64).toString("hex");
}

const server = http.createServer((req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        res.writeHead(204);
        return res.end();
    }

    if (req.url === "/api/status" && req.method === "GET") {
        res.writeHead(200, { "Content-Type": "application/json" });
        return res.end(JSON.stringify({ online: true }));
    }

    if (req.method === "POST" &&
        (req.url === "/api/register" || req.url === "/api/login")) {

        let body = "";

        req.on("data", chunk => body += chunk);

        req.on("end", () => {
            try {
                const { username, password } = JSON.parse(body);
                const accounts = getAccounts();

                if (typeof username !== "string" ||
                    typeof password !== "string") {
                    throw new Error("Invalid input.");
                }

                const name = username.trim();

                if (!/^[a-zA-Z0-9_]{3,20}$/.test(name) ||
                    password.length < 8 || password.length > 128) {
                    throw new Error("Invalid username or password format.");
                }

                const existing = accounts.find(
                    a => a.username.toLowerCase() === name.toLowerCase()
                );

                if (req.url === "/api/register") {
                    if (existing) throw new Error("Username already taken.");

                    const salt = crypto.randomBytes(16).toString("hex");

                    accounts.push({
                        username: name,
                        salt,
                        passwordHash: hashPassword(password, salt)
                    });

                    saveAccounts(accounts);

                    res.writeHead(201, { "Content-Type": "application/json" });
                    return res.end(JSON.stringify({ message: "Account created!" }));
                }

                if (!existing ||
                    hashPassword(password, existing.salt) !== existing.passwordHash) {
                    throw new Error("Incorrect username or password.");
                }

                res.writeHead(200, { "Content-Type": "application/json" });
                return res.end(JSON.stringify({ message: "Login successful!" }));

            } catch (error) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end(JSON.stringify({ error: error.message }));
            }
        });

        return;
    }

    res.writeHead(404);
    res.end("Not found");
});

server.listen(3000, "127.0.0.1", () => {
    console.log("COM'S REVIVAL SERVER ONLINE");
    console.log("http://127.0.0.1:3000");
});
