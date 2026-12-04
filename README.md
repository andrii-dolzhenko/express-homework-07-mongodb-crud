# Express Studio · Homework 07 · MongoDB Atlas CRUD

[![CI](https://github.com/andrii-dolzhenko/express-homework-07-mongodb-crud/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/andrii-dolzhenko/express-homework-07-mongodb-crud/actions/workflows/test.yml)
[![GitHub Pages](https://github.com/andrii-dolzhenko/express-homework-07-mongodb-crud/actions/workflows/deploy-pages.yml/badge.svg?branch=main)](https://github.com/andrii-dolzhenko/express-homework-07-mongodb-crud/actions/workflows/deploy-pages.yml)
![Tests](https://img.shields.io/badge/tests-387%20passed-brightgreen)
![Line Coverage](https://img.shields.io/badge/line%20coverage-96.93%25-brightgreen)
![HTML Validation](https://img.shields.io/badge/HTML-0%20errors-brightgreen)
![CSS Validation](https://img.shields.io/badge/CSS-0%20errors-brightgreen)
![Security Audit](https://img.shields.io/badge/vulnerabilities-0-brightgreen)
![Node.js](https://img.shields.io/badge/Node.js-24-339933)
![MongoDB Atlas](https://img.shields.io/badge/MongoDB-Atlas-00ED64)

**[Repository](https://github.com/andrii-dolzhenko/express-homework-07-mongodb-crud) · [Static Demo](https://andrii-dolzhenko.github.io/express-homework-07-mongodb-crud/)**

The GitHub Pages demo is a static preview with sample documents. Run the application locally to access live MongoDB Atlas data, CRUD operations, authentication, and server-side sessions.

## Contents

- [Overview](#overview)
- [Homework Requirements](#homework-requirements)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Installation](#installation)
- [MongoDB Atlas Configuration](#mongodb-atlas-configuration)
- [Running the Application](#running-the-application)
- [Interactive MongoDB Workspace](#interactive-mongodb-workspace)
- [API Reference](#api-reference)
- [Request and Response Examples](#request-and-response-examples)
- [Server-Rendered Database Library](#server-rendered-database-library)
- [Existing REST API](#existing-rest-api)
- [Authentication, Sessions, and Theme](#authentication-sessions-and-theme)
- [Automated Testing](#automated-testing)
- [Quality Assurance](#quality-assurance)
- [Static GitHub Pages Preview](#static-github-pages-preview)
- [Continuous Integration](#continuous-integration)
- [Project Structure](#project-structure)
- [Security and Limitations](#security-and-limitations)
- [License](#license)

## Overview

Express Studio is an educational Express 5 application integrating MongoDB Atlas with an existing REST API, Passport Local authentication, server-side sessions, and server-rendered Pug and EJS pages.

Homework 07 extends the MongoDB integration introduced in Homework 06 with document creation, partial updates, replacement, deletion, search filters, and dynamic field projection using the official MongoDB Node.js Driver.

The interactive database workspace provides a browser-based interface for executing MongoDB operations and inspecting their HTTP requests and responses.

## Homework Requirements

| Requirement | Implementation |
|---|---|
| `insertOne()` | POST `/articles/database` |
| `insertMany()` | POST `/articles/database/many` |
| `updateOne()` | PATCH `/articles/database/:id` |
| `updateMany()` | PATCH `/articles/database/many` |
| `replaceOne()` | PUT `/articles/database/:id` |
| `deleteOne()` | DELETE `/articles/database/:id` |
| `deleteMany()` | DELETE `/articles/database/many` |
| `find()` with filters | GET `/articles/database/search` |
| Dynamic projection | GET `/articles/database/search?fields=...` |
| Route documentation | API Reference and request examples |
| Git publication | GitHub repository |

All seven write operations use the native MongoDB Node.js Driver without an ODM.

## Features

- **MongoDB Atlas integration:** native connectivity to a cloud-hosted document database.
- **MongoDB CRUD:** seven single-document and bulk write operations.
- **Search and projection:** exact-match filters and dynamic field selection.
- **Interactive workspace:** operation selector, JSON request editor, ObjectId input, and confirmation dialogs.
- **HTTP inspector:** displays request methods, endpoints, payloads, response bodies, and status codes.
- **Passport Local authentication:** session-protected MongoDB write operations.
- **Rolling sessions:** 30-minute inactivity timeout with cookie renewal.
- **Input validation:** field allowlists, text length limits, ObjectId validation, and non-empty bulk filters.
- **Data minimization:** safe projections and sanitized document values.
- **Error handling:** controlled HTTP responses without exposing internal database details.
- **Safe write handling:** no automatic application-level retry after an unsuccessful or uncertain write.
- **Existing REST API:** independent in-memory users and articles CRUD operations.
- **Server-side rendering:** responsive Pug and EJS pages.
- **Light/Dark Mode:** cookie-persisted appearance in the live application.
- **Static preview:** GitHub Pages-compatible interface with explicitly labelled sample documents.
- **Automated testing:** 387 tests across 26 test files.
- **Data integrity:** live verification of the original MongoDB documents after CRUD testing.

## Technology Stack

| Technology | Purpose |
|---|---|
| Node.js 24 | JavaScript runtime and native watch mode |
| Express 5 | Web server, routing, and middleware |
| MongoDB Atlas | Cloud document database |
| MongoDB Node.js Driver 7 | Native MongoDB operations |
| Passport / passport-local | Local authentication |
| express-session | Server-side sessions |
| bcryptjs | Password hashing |
| Pug / EJS | Server-side HTML rendering |
| Vanilla JavaScript | Interactive database workspace |
| CSS | Responsive layout and Light/Dark Theme |
| Vitest 5.1.2 / Supertest 7.3.2 | Automated testing |
| JSDOM | Client behaviour tests and static preview |
| Vite 7 | Vitest test infrastructure |
| Yarn Classic | Dependency management |
| GitHub Actions | Continuous integration and static deployment |

The project was verified using Node.js 24.21.0 and Yarn 1.22.22.

## Architecture

```mermaid
flowchart TD
    Browser["Browser / CRUD Workspace"] --> App["Express Application"]
    App --> Router["MongoDB Router"]
    Router --> Read["Public Read Routes"]
    Router --> Auth["Passport Authentication"]
    Auth --> Guard["Write Request Protection"]
    Guard --> Validation["Input Validation"]
    Read --> Controller["MongoDB Controllers"]
    Validation --> Controller
    Controller --> Driver["MongoDB Node.js Driver"]
    Driver --> Atlas["MongoDB Atlas"]
    Controller --> JSON["JSON Response"]
    Controller --> EJS["EJS HTML View"]
    JSON --> Browser
    EJS --> Browser
```

| Component | Location |
|---|---|
| Express application | `src/app.mjs` |
| HTTP server entry point | `src/server.mjs` |
| MongoDB connection | `src/config/database.mjs` |
| Server lifecycle | `src/config/serverLifecycle.mjs` |
| MongoDB router | `src/routes/databaseArticles.mjs` |
| MongoDB write and search controllers | `src/controllers/databaseArticles.mjs` |
| Server-rendered database library | `src/controllers/articles.mjs` |
| MongoDB validation | `src/middlewares/databaseValidation.mjs` |
| Passport configuration | `src/config/passport.mjs` |
| Authentication guard | `src/middlewares/requireAuth.mjs` |
| Session middleware | `src/middlewares/session.mjs` |
| Database workspace template | `src/views/articles/database.ejs` |
| Database workspace client | `src/public/js/database.js` |
| Database workspace stylesheet | `src/public/css/database.css` |

The database connection is initialized before the HTTP server starts and is stored in `app.locals.database`.

The lifecycle module closes MongoClient if HTTP startup fails and provides an idempotent graceful shutdown function.

The Express application can be imported independently without starting an HTTP listener or opening a MongoDB connection.

MongoDB routes are mounted before the legacy article router to avoid routing conflicts.

The original in-memory REST API remains independent of MongoDB Atlas.

## Installation

### Prerequisites

- Node.js 24
- Yarn Classic 1.22+
- MongoDB Atlas account
- Internet access to MongoDB Atlas

Clone the repository and install dependencies:

```bash
git clone https://github.com/andrii-dolzhenko/express-homework-07-mongodb-crud.git
cd express-homework-07-mongodb-crud
yarn install --frozen-lockfile
```

## MongoDB Atlas Configuration

### 1. Create or select a cluster

Sign in to [MongoDB Atlas](https://cloud.mongodb.com/) and create or select a database cluster.

The development environment uses the following configuration:

| Setting | Value |
|---|---|
| Cluster | ExpressStudio |
| Tier | Free |
| Cloud provider | AWS |
| Region | Frankfurt (eu-central-1) |
| Database | express_studio_hw07 |
| Collection | articles |

The cluster name, provider, and region may differ in your own environment.

### 2. Configure network access

Open **Database & Network Access** and add your current public IP address to the IP Access List.

Only trusted IP addresses should be authorized.

Avoid allowing unrestricted access from all IP addresses.

### 3. Create the database and collection

Open **Data Explorer** and create:

- Database: `express_studio_hw07`
- Collection: `articles`

Insert the following sample documents:

```json
[
  {
    "title": "Getting Started with MongoDB Atlas",
    "description": "Connecting a Node.js application to MongoDB Atlas using the official MongoDB Node.js Driver.",
    "category": "Database",
    "author": "Express Studio"
  },
  {
    "title": "Building REST APIs with Express",
    "description": "Creating modular REST API routes with Express.js, middleware, controllers, and input validation.",
    "category": "Backend",
    "author": "Express Studio"
  },
  {
    "title": "Authentication with Passport.js",
    "description": "Implementing Passport Local authentication, secure password hashing, and server-side sessions.",
    "category": "Security",
    "author": "Express Studio"
  }
]
```

MongoDB automatically generates a unique `_id` for each inserted document.

### 4. Create a database user

Create a password-authenticated application database user.

Apply the principle of least privilege:

- Role: `readWrite`
- Database: `express_studio_hw07`
- Cluster access: restrict to the selected application cluster where available.

The application does not require administrative permissions or access to unrelated databases.

Homework 07 uses a separate database and application user from Homework 06.

### 5. Configure environment variables

Open the cluster connection dialog, select **Drivers**, and choose **Node.js**.

Create a local environment file:

```bash
cp .env.example .env
chmod 600 .env
```

Configure the following values:

```dotenv
MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@CLUSTER.mongodb.net/?retryWrites=true&w=majority&authSource=admin
MONGODB_DB_NAME=express_studio_hw07
SESSION_SECRET=replace-with-a-random-secret
```

Replace the placeholders with your own MongoDB Atlas connection details.

Special characters in credentials must be percent-encoded when included in a connection URI.

Generate a secure session secret:

```bash
openssl rand -hex 32
```

If `SESSION_SECRET` is omitted, the application generates a temporary random secret.

Never commit `.env` or share database credentials.

## Running the Application

Start the development server with native Node.js watch mode:

```bash
yarn dev
```

Alternatively, start the application without automatic restart:

```bash
yarn start
```

A successful startup displays:

```text
[DATABASE] MongoDB Atlas connected
Server running at http://127.0.0.1:3000
```

| Page | Local URL |
|---|---|
| Interactive dashboard | http://127.0.0.1:3000/demo |
| Users | http://127.0.0.1:3000/users |
| In-memory articles | http://127.0.0.1:3000/articles |
| MongoDB workspace | http://127.0.0.1:3000/articles/database |
| Favicon preview | http://127.0.0.1:3000/demo/icon |

The local HTTP server binds to `127.0.0.1`.

Use the same hostname throughout authentication and workspace testing so that the browser sends the corresponding session cookie.

The live server requires a valid MongoDB configuration.

Press Ctrl+C to initiate graceful shutdown.

## Interactive MongoDB Workspace

Open `/articles/database` to access the database workspace.

The interface provides:

- Connected database metadata and document cards.
- Passport session status and a link to the authentication dashboard.
- Search filters for title, category, and author.
- Inclusion and exclusion projection.
- A selector for all seven MongoDB write operations.
- Method-specific JSON request examples.
- ObjectId input for single-document operations.
- Confirmation dialogs for replacement, deletion, and bulk updates.
- HTTP request and response inspection.
- A refresh action to reload the document cards after a write.

Public users can search documents.

Write operations require a valid authenticated Passport session.

The interface blocks concurrent submissions while a request is pending and displays explicit feedback when authentication expires or a write outcome is uncertain.

## API Reference

### MongoDB endpoints

| HTTP Method | Endpoint | MongoDB Method | Authentication |
|---|---|---|---|
| GET | `/articles/database` | `find()` | Public |
| GET | `/articles/database/search` | `find()` | Public |
| POST | `/articles/database` | `insertOne()` | Required |
| POST | `/articles/database/many` | `insertMany()` | Required |
| PATCH | `/articles/database/:id` | `updateOne()` | Required |
| PATCH | `/articles/database/many` | `updateMany()` | Required |
| PUT | `/articles/database/:id` | `replaceOne()` | Required |
| DELETE | `/articles/database/:id` | `deleteOne()` | Required |
| DELETE | `/articles/database/many` | `deleteMany()` | Required |

All MongoDB routes are defined in `src/routes/databaseArticles.mjs`.

The `/many` routes are registered before their parameterized equivalents.

### Controller implementation

| MongoDB Method | Controller Function |
|---|---|
| `find()` (HTML) | `listDatabaseArticles` |
| `find()` (JSON) | `searchDatabaseArticles` |
| `insertOne()` | `insertArticle` |
| `insertMany()` | `insertArticles` |
| `updateOne()` | `updateDatabaseArticle` |
| `updateMany()` | `updateDatabaseArticles` |
| `replaceOne()` | `replaceDatabaseArticle` |
| `deleteOne()` | `deleteDatabaseArticle` |
| `deleteMany()` | `deleteDatabaseArticles` |

The HTML library controller is located in `src/controllers/articles.mjs`.

All other controllers listed above are located in `src/controllers/databaseArticles.mjs`.

### Document schema

| Field | Type | Validation |
|---|---|---|
| `_id` | MongoDB ObjectId | Generated by MongoDB |
| `title` | String | 1-120 characters |
| `description` | String | 1-2000 characters |
| `category` | String | 1-60 characters |
| `author` | String | 1-100 characters |

Text is trimmed before validation and persistence. Length limits use JavaScript UTF-16 code units (`String.length`), not grapheme counts.

Full creation and replacement requests require all four text fields.

Partial updates require at least one allowed text field.

Client-supplied identifiers, unexpected fields, nested objects, and MongoDB operators are rejected.

### Authentication and request headers

Register or sign in using `/demo` before executing write operations in the browser.

Programmatic clients must send a valid session cookie and the following headers:

```http
Content-Type: application/json
X-Database-Request: true
```

These headers are required even for a single-document DELETE without a request body.

For command-line examples, create a temporary cookie jar:

```bash
BASE_URL=http://127.0.0.1:3000
COOKIE_JAR="$(mktemp)"
chmod 600 "$COOKIE_JAR"

curl -i \
  -c "$COOKIE_JAR" \
  -H 'Content-Type: application/json' \
  --data '{
    "email": "hw07-api@example.com",
    "password": "ExampleOnly123!"
  }' \
  "$BASE_URL/auth/register"
```

Use a unique test email if the example account already exists, or authenticate through `/auth/login`.

The example password is for local coursework testing only.

Include `-b "$COOKIE_JAR"` in subsequent authenticated requests.

## Request and Response Examples

The following examples use temporary documents. ObjectIds in example responses are illustrative.

Replace them with the identifiers returned by your own insertion requests.

### 1. Create one document - insertOne()

**POST `/articles/database`**

```json
{
  "title": "CRUD example",
  "description": "Example MongoDB document.",
  "category": "Temporary",
  "author": "HW07 Workspace"
}
```

The controller calls:

```javascript
collection.insertOne(validatedArticle)
```

Expected response: **201 Created**

```json
{
  "acknowledged": true,
  "insertedId": "507f1f77bcf86cd799439011"
}
```

### 2. Create multiple documents - insertMany()

**POST `/articles/database/many`**

```json
[
  {
    "title": "Batch article 01",
    "description": "First batch document.",
    "category": "Temporary",
    "author": "HW07 Workspace"
  },
  {
    "title": "Batch article 02",
    "description": "Second batch document.",
    "category": "Temporary",
    "author": "HW07 Workspace"
  }
]
```

The controller calls:

```javascript
collection.insertMany(validatedArticles, { ordered: true })
```

Expected response: **201 Created**

```json
{
  "acknowledged": true,
  "insertedCount": 2,
  "insertedIds": [
    "507f1f77bcf86cd799439012",
    "507f1f77bcf86cd799439013"
  ]
}
```

A batch must contain between 1 and 50 valid documents.

Ordered insertion is not an atomic transaction. Some documents may already have been inserted if the batch fails.

The API includes a warning about possible partial insertion when a batch write fails. Check the current database state before retrying.

### 3. Update one document - updateOne()

**PATCH `/articles/database/507f1f77bcf86cd799439011`**

```json
{
  "title": "Updated CRUD example"
}
```

The controller calls:

```javascript
collection.updateOne(
  { _id: databaseId },
  { $set: validatedUpdate },
  { upsert: false }
)
```

Expected response: **200 OK**

```json
{
  "acknowledged": true,
  "matchedCount": 1,
  "modifiedCount": 1
}
```

Only the specified fields are updated. Other document fields remain unchanged.

### 4. Update multiple documents - updateMany()

**PATCH `/articles/database/many`**

```json
{
  "filter": {
    "category": "Temporary",
    "author": "HW07 Workspace"
  },
  "update": {
    "category": "Updated"
  }
}
```

The controller calls:

```javascript
collection.updateMany(
  validatedFilter,
  { $set: validatedUpdate },
  { upsert: false }
)
```

Expected response after the preceding sample insertions: **200 OK**

```json
{
  "acknowledged": true,
  "matchedCount": 3,
  "modifiedCount": 3
}
```

Bulk filters require at least one exact-match criterion.

A valid filter can affect every matching document. Review the target documents before executing a bulk update.

### 5. Replace one document - replaceOne()

**PUT `/articles/database/507f1f77bcf86cd799439011`**

```json
{
  "title": "Replaced CRUD example",
  "description": "Document fully replaced using replaceOne.",
  "category": "Updated",
  "author": "HW07 Workspace"
}
```

The controller calls:

```javascript
collection.replaceOne(
  { _id: databaseId },
  validatedArticle,
  { upsert: false }
)
```

Expected response: **200 OK**

```json
{
  "acknowledged": true,
  "matchedCount": 1,
  "modifiedCount": 1
}
```

Unlike `updateOne()`, this operation replaces the complete document while preserving its existing MongoDB identifier.

All four required text fields must be provided.

### 6. Delete one document - deleteOne()

**DELETE `/articles/database/507f1f77bcf86cd799439011`**

No request body is required.

The controller calls:

```javascript
collection.deleteOne({ _id: databaseId })
```

Expected response: **200 OK**

```json
{
  "acknowledged": true,
  "deletedCount": 1
}
```

A missing document returns HTTP 404.

### 7. Delete multiple documents - deleteMany()

**DELETE `/articles/database/many`**

```json
{
  "filter": {
    "category": "Updated",
    "author": "HW07 Workspace"
  }
}
```

The controller calls:

```javascript
collection.deleteMany(validatedFilter)
```

Expected response after completing the preceding example sequence: **200 OK**

```json
{
  "acknowledged": true,
  "deletedCount": 2
}
```

Empty filters are rejected.

A bulk deletion that matches no documents returns HTTP 200 with `deletedCount: 0`.

### 8. Retrieve documents - find()

**GET `/articles/database/search`**

Supported query parameters:

| Parameter | Description |
|---|---|
| `title` | Exact title match |
| `category` | Exact category match |
| `author` | Exact author match |
| `fields` | Comma-separated field projection |

Filters can be combined.

Example:

```http
GET /articles/database/search?category=Database
```

The search controller calls:

```javascript
collection
  .find(validatedFilter, {
    sort: { _id: 1 },
    projection: validatedProjection
  })
  .limit(100)
  .toArray()
```

Expected response: **200 OK**

```json
{
  "count": 1,
  "documents": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "title": "Getting Started with MongoDB Atlas",
      "description": "Connecting a Node.js application to MongoDB Atlas using the official MongoDB Node.js Driver.",
      "category": "Database",
      "author": "Express Studio"
    }
  ]
}
```

The JSON search returns up to 100 documents.

The `count` property describes the number of returned documents, not the total collection size.

No matching documents produces:

```json
{
  "count": 0,
  "documents": []
}
```

### 9. Dynamic projection

The `fields` query parameter controls which public document fields are returned.

| Example | Projection |
|---|---|
| `fields=title,author` | Include title, author, and ObjectId |
| `fields=title,-_id` | Include title without ObjectId |
| `fields=-description` | Exclude description |
| `fields=-description,-author,-_id` | Return title and category |
| `fields=_id` | Return only ObjectId |

Example request:

```bash
curl -G 'http://127.0.0.1:3000/articles/database/search' \
  --data-urlencode 'category=Database' \
  --data-urlencode 'fields=title,category,-_id'
```

Expected response: **200 OK**

```json
{
  "count": 1,
  "documents": [
    {
      "title": "Getting Started with MongoDB Atlas",
      "category": "Database"
    }
  ]
}
```

The validated projection passed to MongoDB is:

```javascript
{
  title: 1,
  category: 1,
  _id: 0
}
```

Exclusion requests are converted into safe inclusion projections using the known public document schema.

Unexpected fields, repeated parameters, incompatible inclusion and exclusion combinations, and projections that exclude every public field are rejected.

Returned fields are checked again before serialization. Unexpected non-string text values and unsupported identifier types are omitted.

### HTTP response status codes

| Status | Meaning |
|---|---|
| 200 OK | Successful read, update, replacement, or deletion |
| 201 Created | Successful insertion |
| 400 Bad Request | Invalid identifier, request body, filter, or projection |
| 401 Unauthorized | Authentication required |
| 403 Forbidden | Missing write protection header or rejected cross-site request |
| 404 Not Found | Missing single document or unknown database route |
| 409 Conflict | Duplicate document conflict |
| 413 Payload Too Large | Request exceeds the configured body limit |
| 415 Unsupported Media Type | JSON Content-Type required or unsupported encoding |
| 500 Internal Server Error | Unexpected application failure |
| 503 Service Unavailable | Database unavailable or database operation failed |

Single-document updates and replacements return HTTP 404 if no document matches.

A matched document that does not require any changes returns HTTP 200 with `modifiedCount: 0`.

Bulk operations may return zero matching or affected documents without being considered an error.

Request parsing errors are handled by the global Express error handler and may use plain-text responses.

After command-line testing, log out and remove the temporary cookie jar:

```bash
curl -i -b "$COOKIE_JAR" \
  -X POST "$BASE_URL/auth/logout"

rm -f "$COOKIE_JAR"
```

### Executable CRUD smoke test

Run this Bash script against the local Express server and a disposable coursework database. It requires `curl` and Node.js. It creates a uniquely labelled group of temporary articles, checks the HTTP status of each request, and deletes only that group. Stop on any error; if a write fails, inspect the database for the printed author before retrying. Do not run against production data.

```bash
bash <<'BASH'
set -euo pipefail
BASE=http://127.0.0.1:3000
ROUTE="$BASE/articles/database"
COOKIE_JAR=$(mktemp)
RESPONSE=$(mktemp)
trap 'rm -f "$COOKIE_JAR" "$RESPONSE"' EXIT
chmod 600 "$COOKIE_JAR" "$RESPONSE"
RUN_ID=$(node -e 'console.log(require("node:crypto").randomUUID())')
AUTHOR="HW07 smoke $RUN_ID"
printf 'Temporary author: %s\n' "$AUTHOR"

request() {
  local expected="$1" method="$2" url="$3" status
  shift 3
  status=$(curl -sS --max-time 30 -o "$RESPONSE" -w '%{http_code}' \
    -b "$COOKIE_JAR" -c "$COOKIE_JAR" -X "$method" \
    -H 'Content-Type: application/json' \
    -H 'X-Database-Request: true' "$@" "$url")
  cat "$RESPONSE" >&2
  printf '\nHTTP %s\n' "$status" >&2
  test "$status" = "$expected"
}

request 201 POST "$BASE/auth/register" --data \
  "{\"email\":\"hw07-$RUN_ID@example.com\",\"password\":\"ExampleOnly123!\"}"

# insertOne
request 201 POST "$ROUTE" --data \
  "{\"title\":\"Smoke one\",\"description\":\"Temporary article\",\"category\":\"Temporary\",\"author\":\"$AUTHOR\"}"
ID=$(node -e 'const r=JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")); if (!/^[a-f0-9]{24}$/i.test(r.insertedId)) process.exit(1); console.log(r.insertedId)' "$RESPONSE")

# insertMany
request 201 POST "$ROUTE/many" --data \
  "[{\"title\":\"Smoke two\",\"description\":\"Temporary article\",\"category\":\"Temporary\",\"author\":\"$AUTHOR\"},{\"title\":\"Smoke three\",\"description\":\"Temporary article\",\"category\":\"Temporary\",\"author\":\"$AUTHOR\"}]"

# updateOne
request 200 PATCH "$ROUTE/$ID" --data '{"title":"Smoke updated"}'

# updateMany
request 200 PATCH "$ROUTE/many" --data \
  "{\"filter\":{\"author\":\"$AUTHOR\",\"category\":\"Temporary\"},\"update\":{\"category\":\"Updated\"}}"

# replaceOne
request 200 PUT "$ROUTE/$ID" --data \
  "{\"title\":\"Smoke replacement\",\"description\":\"Replacement article\",\"category\":\"Updated\",\"author\":\"$AUTHOR\"}"

# find and projection
curl -fsS --max-time 30 -G "$ROUTE/search" \
  --data-urlencode "author=$AUTHOR" \
  --data-urlencode 'fields=title,category,-_id'
printf '\n'

# deleteOne
request 200 DELETE "$ROUTE/$ID"

# deleteMany (only this run's documents)
request 200 DELETE "$ROUTE/many" --data \
  "{\"filter\":{\"author\":\"$AUTHOR\"}}"

# Verify cleanup
curl -fsS --max-time 30 -G "$ROUTE/search" \
  --data-urlencode "author=$AUTHOR" -o "$RESPONSE"
node -e 'const r=JSON.parse(require("node:fs").readFileSync(process.argv[1],"utf8")); require("node:assert/strict").deepEqual(r,{count:0,documents:[]}); console.log("Cleanup: PASS")' "$RESPONSE"
request 204 POST "$BASE/auth/logout"
BASH
```

Expected successful write results are shown in the examples above. The script checks HTTP statuses and final cleanup; it is not a substitute for the automated regression suite.

## Server-Rendered Database Library

**GET `/articles/database`**

The HTML route retrieves documents using a fixed field projection and renders the database workspace using EJS.

The page displays the connected database name, document count, title, description, category, author, and MongoDB ObjectId.

Unexpected or missing document values receive safe display fallbacks.

An empty collection displays an informative empty state.

Database values are escaped by EJS before rendering.

Both HTML and JSON reads return up to 100 documents ordered by ObjectId. Counts describe displayed or returned documents, not the total collection size.

`find()` returns a cursor. `toArray()` materializes its results in memory and is convenient for these bounded educational result sets. Larger workloads can use cursor iteration or pagination instead.

## Existing REST API

The original in-memory REST API remains available.

| Method | Path | Description |
|---|---|---|
| GET | `/` | Root endpoint |
| GET | `/demo` | Interactive dashboard |
| GET | `/demo/icon` | Favicon preview |
| GET | `/users` | Users collection or HTML page |
| POST | `/users` | Create a user |
| GET | `/users/:userId` | Read a user |
| PUT | `/users/:userId` | Update a user |
| DELETE | `/users/:userId` | Delete a user |
| POST | `/users/strict` | Strict-access demo |
| GET | `/articles` | In-memory articles or HTML page |
| POST | `/articles` | Create an in-memory article |
| GET | `/articles/:articleId` | Read an article |
| PUT | `/articles/:articleId` | Update an article |
| DELETE | `/articles/:articleId` | Delete an article |
| POST | `/articles/strict` | Strict-access demo |

These routes are independent of the MongoDB workspace and do not modify documents stored in Atlas.

In-memory users and articles receive UUID-based identifiers generated with `node:crypto`.

## Authentication, Sessions, and Theme

| Method | Path | Description |
|---|---|---|
| POST | `/auth/register` | Register and authenticate |
| POST | `/auth/login` | Authenticate with Passport Local |
| GET | `/auth/me` | Return the authenticated user |
| POST | `/auth/logout` | Destroy the authenticated session |
| GET | `/protected` | Passport-protected endpoint |
| GET | `/session` | Increment the session counter |
| DELETE | `/session` | Reset the session counter |
| GET | `/theme` | Read the selected theme |
| POST | `/theme` | Update the selected theme |

Registration validates email format and password length.

Both registration and login enforce bcrypt's 72-byte UTF-8 password limit.

Concurrent registrations for the same normalized email cannot overwrite an existing account within the single-process in-memory implementation.

Successful authentication regenerates the session identifier.

Logout invalidates the authenticated session. Resetting the visit counter preserves authentication.

### Session configuration

| Setting | Value |
|---|---|
| Cookie name | `hw07.sid` |
| Inactivity timeout | 30 minutes |
| Rolling renewal | Enabled |
| HttpOnly | Enabled |
| SameSite | Lax |
| Secure | Enabled in production mode |
| Session storage | Express MemoryStore |

Active sessions are renewed on subsequent HTTP requests.

The browser client disables write operations when an authentication failure is detected and prompts the user to sign in again.

Accounts and sessions are stored in memory and do not survive application restarts.

## Automated Testing

Run the complete test suite:

```bash
yarn test
```

Run the tests in watch mode:

```bash
yarn test:watch
```

Generate a coverage report:

```bash
yarn test:coverage
```

### Verified test results

| Test group | Passed |
|---|---:|
| Existing HW06 regression tests | 171 |
| MongoDB create operations | 32 |
| MongoDB update and replace operations | 48 |
| MongoDB delete operations | 39 |
| MongoDB search and projection | 48 |
| MongoDB security hardening | 10 |
| Database workspace rendering | 8 |
| Session and UX improvements | 8 |
| Database client behaviour | 23 |
| **Total** | **387** |
| **Test files** | **26** |

### Homework 07 test files

| Test file | Scope |
|---|---|
| `hw07-mongodb-create.test.js` | Single and bulk insertion |
| `hw07-mongodb-update.test.js` | Partial updates and replacement |
| `hw07-mongodb-delete.test.js` | Single and bulk deletion |
| `hw07-mongodb-search.test.js` | Filters and dynamic projection |
| `hw07-mongodb-security.test.js` | Payload limits, safe output, and error handling |
| `hw07-database-workspace.test.js` | Workspace HTML and assets |
| `hw07-session-ux.test.js` | Session lifetime and renewal |
| `hw07-database-client.test.js` | JavaScript client behaviour |

The automated MongoDB tests use mocked database dependencies.

The browser client tests use the actual JavaScript source, server-rendered HTML, JSDOM, and mocked HTTP responses.

No real Atlas connection, database password, or `.env` file is required to run the automated test suite.

## Quality Assurance

### Code coverage

Coverage verified on December 4, 2026 using Vitest 5.1.2 with the V8 provider:

| Metric | Coverage |
|---|---:|
| Statements | 95.74% |
| Branches | 90.85% |
| Functions | 100.00% |
| Lines | 96.93% |

### Key MongoDB modules

| Module | Statements | Branches | Functions | Lines |
|---|---:|---:|---:|---:|
| Database router | 100% | 100% | 100% | 100% |
| Database controller | 96.80% | 92.59% | 100% | 96.77% |
| Database validation | 99.31% | 99.11% | 100% | 100% |
| Database configuration | 100% | 100% | 100% | 100% |
| Session middleware | 100% | 100% | 100% | 100% |

These results apply to the files included in the Vitest coverage report.

Client-side behaviour is additionally verified through 23 dedicated tests.

### HTML and CSS validation

| Validation | Result |
|---|---|
| W3C Nu HTML Checker - 10 generated HTML pages | 0 errors |
| W3C CSS Validator - 3 stylesheets | 0 errors |
| JavaScript syntax validation | Passed |
| Static preview validation | 10 HTML pages passed |
| Automated regression suite | 387/387 passed |

Final HTML/CSS validation was performed on December 4, 2026, after pre-submission hardening. All 10 generated HTML pages passed the W3C Nu HTML Checker, and all three stylesheets were manually verified using the W3C CSS Validator.

### Live MongoDB verification

Live testing was performed using the interactive workspace connected to MongoDB Atlas.

On December 4, 2026, the executable CRUD smoke test documented in this README was successfully run against MongoDB Atlas. All seven write operations, dynamic projection, authentication, logout, and temporary document cleanup produced the expected results.

A subsequent independent read-only verification confirmed that all three original documents retained their exact ObjectIds and field values, with no unexpected or temporary documents remaining.

The scenario covered:

- Public document search and dynamic projection.
- Passport registration and authenticated access.
- Single and bulk insertion.
- Single and bulk updates.
- Full document replacement.
- Single and bulk deletion.
- Restoration of the original collection state.

A separate read-only native-driver verification confirmed:

| Data integrity check | Result |
|---|---|
| Atlas connection | Passed |
| Original documents | 3/3 |
| Original ObjectIds | Preserved |
| Original field values | Preserved |
| Temporary test documents | 0 |
| MongoDB connection cleanup | Passed |

The original collection contents were verified using strict equality against the initial sample documents.

### Dependency security

Run the production and full dependency audits:

```bash
yarn audit --groups dependencies
yarn audit
```

Verified on December 4, 2026:

| Audit | Packages audited | Reported vulnerabilities |
|---|---:|---:|
| Production dependencies | 141 | 0 |
| All dependencies | 301 | 0 |

Dependency audit results reflect the advisory database at the time of verification and do not guarantee the absence of undiscovered vulnerabilities.

## Static GitHub Pages Preview

The project includes a static preview generated from Express-rendered HTML.

GitHub Pages: [Express Studio · Homework 07](https://andrii-dolzhenko.github.io/express-homework-07-mongodb-crud/)

Build and validate the preview locally:

```bash
node scripts/build-pages-preview.mjs
node scripts/check-pages-preview.mjs
```

The generated `.pages-dist` directory contains 10 validated HTML pages.

The build uses synthetic database fixtures and does not connect to MongoDB Atlas.

| Feature | Live Express | Static Preview |
|---|---|---|
| Real MongoDB documents | Yes | No |
| Sample database documents | Optional seed data | Yes |
| MongoDB search and projection | Yes | Disabled |
| MongoDB write operations | Yes | Disabled |
| Passport authentication | Yes | Disabled |
| Server-side sessions | Yes | Disabled |
| REST API mutations | Yes | Disabled |
| Light/Dark switching | Yes | Client-side preview |
| Server-side theme cookies | Yes | No |

Static database documents are explicitly labelled as sample data.

GitHub Pages cannot execute Express or access MongoDB through the server-side driver.

Run the application locally to verify the complete interactive functionality.

## Continuous Integration

GitHub Actions workflows are configured to:

- Install dependencies using the frozen Yarn lockfile.
- Check JavaScript syntax.
- Run the complete automated test suite.
- Build and validate the static preview.
- Deploy the static preview to GitHub Pages when configured.

The CI and static preview workflows do not require MongoDB Atlas credentials.

## Project Structure

```text
express-homework-07-mongodb-crud/
├── .github/
│   └── workflows/
│       ├── test.yml
│       └── deploy-pages.yml
├── scripts/
│   ├── build-pages-preview.mjs
│   ├── check-pages-preview.mjs
│   └── pages-preview.js
├── src/
│   ├── __test__/
│   │   ├── hw07-database-client.test.js
│   │   ├── hw07-database-workspace.test.js
│   │   ├── hw07-mongodb-create.test.js
│   │   ├── hw07-mongodb-delete.test.js
│   │   ├── hw07-mongodb-search.test.js
│   │   ├── hw07-mongodb-security.test.js
│   │   ├── hw07-mongodb-update.test.js
│   │   ├── hw07-session-ux.test.js
│   │   └── ... (existing regression tests)
│   ├── config/
│   │   ├── database.mjs
│   │   ├── passport.mjs
│   │   ├── serverLifecycle.mjs
│   │   └── theme.mjs
│   ├── controllers/
│   │   ├── articles.mjs
│   │   ├── databaseArticles.mjs
│   │   └── ...
│   ├── data/
│   ├── middlewares/
│   │   ├── databaseValidation.mjs
│   │   ├── requireAuth.mjs
│   │   ├── session.mjs
│   │   └── ...
│   ├── public/
│   │   ├── css/
│   │   │   ├── database.css
│   │   │   ├── demo.css
│   │   │   └── styles.css
│   │   ├── js/
│   │   │   ├── database.js
│   │   │   └── demo.js
│   │   ├── favicon.ico
│   │   └── favicon.svg
│   ├── routes/
│   │   ├── databaseArticles.mjs
│   │   ├── index.mjs
│   │   └── ...
│   ├── utils/
│   ├── views/
│   │   ├── articles/
│   │   │   ├── database.ejs
│   │   │   ├── details.ejs
│   │   │   └── list.ejs
│   │   ├── users/
│   │   ├── demo.pug
│   │   └── demo-icon.pug
│   ├── app.mjs
│   └── server.mjs
├── .env.example
├── .gitignore
├── .prettierrc
├── package.json
├── README.md
├── vitest.config.js
├── vitest.setup.js
└── yarn.lock
```

The tree highlights the main project components.

## Security and Limitations

- Database credentials are stored in local environment variables.
- The MongoDB application user has database-scoped readWrite permissions.
- Atlas network access is restricted to authorized IP addresses.
- The local server binds to the loopback interface.
- MongoDB write operations require Passport authentication.
- Write routes require JSON and a custom request header as CSRF mitigation.
- Requests identified as cross-site by Fetch Metadata are rejected.
- MongoDB request payloads are omitted from request logs.
- Internal database errors and credentials are not exposed in API responses.
- Field allowlists prevent arbitrary MongoDB operators and mass assignment.
- ObjectIds must contain exactly 24 hexadecimal characters.
- Bulk filters cannot be empty.
- Updates and replacements explicitly disable upserts: creation belongs to POST routes, while missing single-document targets return HTTP 404.
- MongoDB JSON request bodies are limited to 1 MB.
- Bulk insertion is limited to 50 documents per request.
- JSON search responses are limited to 100 documents.
- Ordered batch insertion can partially succeed before an error occurs.
- Multi-document operations are not transactional.
- The application does not automatically repeat unsuccessful write requests. The MongoDB driver may retry eligible writes according to its `retryWrites=true` configuration. Check the database before manually retrying an uncertain write.
- The local `.env` file is excluded from version control.
- EJS escapes database values before rendering.
- Passwords are hashed using bcryptjs.
- Authentication accounts and sessions remain in memory.
- Express MemoryStore is used for educational purposes only.
- Authenticated users share the same coursework database workspace.
- The application does not implement per-document ownership or role-based access control.
- Legacy Basic authorization middleware is a coursework demonstration.
- The HTML article library displays up to 100 documents, ordered by ObjectId.
- Production deployment would require persistent account and session storage, HTTPS, stronger authorization, rate limiting, and additional security controls.
- GitHub Pages is a static visual preview, not a live backend deployment.

## License

This project is an educational homework submission.

Copyright © 2026 Andrii Dolzhenko. All Rights Reserved.
