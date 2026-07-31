const fs = require("fs");
const path = require("path");
const http = require("http");

const filePath = path.join(__dirname, "books.json");

const server = http.createServer((req, res) => {
    const url = req.url;
    const method = req.method;

    res.setHeader("Content-Type", "application/json");

    if (method === "GET" && url === "/books") {
        fs.readFile(filePath, "utf-8", (err, data) => {
            if (err) {
                res.writeHead(500);
                return res.end(JSON.stringify({ message: "error reading file" }));
            }

            res.writeHead(200);
            return res.end(data);
        });
    }

    else if (method === "POST" && url === "/books") {
        let body = "";

        req.on("data", (chunk) => {
            body += chunk;
        });

        req.on("end", () => {
            let bookData;
            try {
                bookData = JSON.parse(body);
            } catch {
                res.writeHead(400);
                return res.end(JSON.stringify({ message: "invalid JSON" }));
            }

            fs.readFile(filePath, "utf-8", (err, data) => {
                if (err) {
                    res.writeHead(500);
                    return res.end(JSON.stringify({ message: "error reading file" }));
                }

                const books = JSON.parse(data || "[]");
                const newId = books.length > 0 ? books[books.length - 1].id + 1 : 1;

                const newBook = {
                    id: newId,
                    title: bookData.title,
                    author: bookData.author,
                    price: bookData.price,
                    available: bookData.available !== undefined ? bookData.available : true
                };

                books.push(newBook);

                fs.writeFile(filePath, JSON.stringify(books, null, 2), (err) => {
                    if (err) {
                        res.writeHead(500);
                        return res.end(JSON.stringify({ message: "error saving file" }));
                    }

                    res.writeHead(201);
                    return res.end(JSON.stringify(newBook));
                });
            });
        });
    }

    else if (method === "DELETE" && url.startsWith("/books/")) {
        const idString = url.split("/")[2];
        const bookId = parseInt(idString, 10);

        fs.readFile(filePath, "utf-8", (err, data) => {
            if (err) {
                res.writeHead(500);
                return res.end(JSON.stringify({ message: "error reading file" }));
            }

            const books = JSON.parse(data || "[]");
            const bookIndex = books.findIndex((b) => b.id === bookId);

            if (bookIndex === -1) {
                res.writeHead(404);
                return res.end(JSON.stringify({ message: "Book not found" }));
            }

            const deletedBook = books.splice(bookIndex, 1)[0];

            fs.writeFile(filePath, JSON.stringify(books, null, 2), (err) => {
                if (err) {
                    res.writeHead(500);
                    return res.end(JSON.stringify({ message: "error saving file" }));
                }

                res.writeHead(200);
                return res.end(JSON.stringify({ message: "Book deleted successfully", deletedBook }));
            });
        });
    }

    else {
        res.writeHead(404);
        res.end(JSON.stringify({ message: "Route not found" }));
    }
});

server.listen(5000, () => {
    console.log("Server is running");
});