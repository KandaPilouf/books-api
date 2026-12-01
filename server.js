import {
  deleteBook,
  getBook,
  replaceBook,
  updateBook,
  listBooks,
  createBook,
} from "./books-controller.js";
import { HttpError, sendJson } from "./http.js";
import http from "node:http";

const port = process.env.PORT ?? 3000;

const routes = [
  { method: "GET", path: "/books", handler: listBooks },
  { method: "POST", path: "/books", handler: createBook },
  { method: "GET", path: "/books/:id", handler: getBook },
  { method: "PUT", path: "/books/:id", handler: replaceBook },
  { method: "PATCH", path: "/books/:id", handler: updateBook },
  { method: "DELETE", path: "/books/:id", handler: deleteBook },
];

function matchPath(pattern, pathname) {
  const patternParts = pattern.split("/");
  const pathParts = pathname.split("/");

  if (patternParts.length !== pathParts.length) {
    return null;
  }

  const params = {};
  for (let i = 0; i < patternParts.length; i++) {
    if (patternParts[i].startsWith(":")) {
      params[patternParts[i].slice(1)] = pathParts[i];
    } else if (patternParts[i] !== pathParts[i]) {
      return null;
    }
  }
  return params;
}

const server = http.createServer(async (req, res) => {
  const { method } = req;
  const { pathname, searchParams } = new URL(req.url, "https://localhost");

  try {
    for (const route of routes) {
      if (route.method === req.method) {
        const params = matchPath(route.path, pathname);
        if (params) {
          req.params = params;
          req.query = Object.fromEntries(searchParams);
          await route.handler(req, res);
          return;
        }
      }
    }

    throw new HttpError(404, "Route not found");
  } catch (err) {
    if (err instanceof HttpError) {
      sendJson(res, err.status, { error: err.message });
      return;
    }

    console.error(err);
    sendJson(res, 500, { error: "Server error" });
  }
});

server.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
