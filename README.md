# WanderLust

**Node.js 24.x · Express 5.x · MongoDB Atlas · EJS**

A full-stack stay and travel listing web application built with Node.js,
Express, MongoDB, and EJS. Users can browse and search property
listings, create accounts, publish and manage their own stays with
uploaded photos and map locations, and leave reviews.

## Overview

WanderLust follows the MVC (Model-View-Controller) pattern with
server-rendered EJS templates. Listings and user accounts are persisted
in MongoDB Atlas via Mongoose, uploaded listing images are stored in
Cloudinary, and property locations are geocoded and displayed using
Geoapify.

### Session Management

User sessions are managed using `express-session` with `connect-mongo` as the persistent session store. Session data is stored in a separate MongoDB Atlas collection named `sessions`, rather than the default in-memory store.

Sessions have a configured lifetime of 14 days, allowing users to remain logged in across server restarts, provided their session remains valid.

In local development, configuration is loaded from a `.env` file via
`dotenv`. In production (`NODE_ENV=production`), `dotenv` is skipped and
the application reads configuration directly from the hosting platform’s
environment variables.

## Key Features

- **User Authentication & Authorization:** Account signup, login, and
  logout using Passport (`passport-local` and
  `passport-local-mongoose`). Listing routes use login and ownership
  middleware. Review deletion includes review-author middleware.
- **Listings CRUD & Search:** Browse all listings, view detailed listing
  pages, search stays via `/listings/search`, and create, update, or
  delete listings (using `method-override` for `PUT` and `DELETE`
  requests).
- **Reviews:** Logged-in users can post reviews on listings and delete
  their own reviews.
- **Image Uploads & Storage:** Images (`png`, `jpg`, `jpeg`) are
  uploaded with Multer and stored in Cloudinary via
  `multer-storage-cloudinary`, with fallback display handling in
  `utils/listingImage.js`.
- **Maps & Geocoding:** Location geocoding and interactive map rendering
  powered by Geoapify.
- **Validation & Error Handling:** Server-side request validation with
  Joi (`schema.js`), flash notifications (`connect-flash`), and
  centralized async error handling (`wrapAsync` and `ExpressError`).

## Technology Stack

| Layer                    | Technologies                                                                                  |
|--------------------------|-----------------------------------------------------------------------------------------------|
| **Backend**              | Node.js (`v24.x`), Express `5.x` (CommonJS)                                                   |
| **Frontend / Views**     | EJS, `ejs-mate`, HTML, CSS, vanilla JavaScript (`public/`)                                    |
| **Database**             | MongoDB Atlas, Mongoose `9.x`                                                                 |
| **Auth & Sessions**      | Passport.js (`passport-local`, `passport-local-mongoose`), `express-session`, `connect-mongo`, `connect-flash` |
| **Validation & Uploads** | Joi, Multer, `multer-storage-cloudinary`                                                      |
| **External Services**    | Cloudinary (image storage), Geoapify (geocoding & maps)                                       |
| **Tooling**              | `dotenv`, `nodemon`, `method-override`                                                        |

## Project Structure

``` text
WanderLust/
├── app.js                 # Express setup, env validation, session/Passport config, DB startup
├── cloudConfig.js         # Cloudinary & Multer storage configuration
├── middleware.js          # Authentication, ownership, and Joi validation middleware
├── schema.js              # Joi validation schemas for listings and reviews
├── controllers/           # Route handlers (listings.js, reviews.js, users.js)
├── models/                # Mongoose schemas (listing.js, reviews.js, user.js)
├── routes/                # Express routers (listing.js, review.js, user.js)
├── views/                 # EJS templates (layouts, includes, listings, users)
├── public/                # Static assets (css/, js/, default.jpg)
├── utils/                 # ExpressError.js, wrapAsync.js, listingImage.js
├── init/                  # Sample seed data (data.js) and seed script (index.js)
├── .env.example           # Environment variable template (placeholders only)
├── .gitignore             # Excludes node_modules/, .env, and .DS_Store
└── package.json           # Dependencies and npm scripts
```

## Prerequisites

Before running WanderLust locally, make sure you have:

- **Node.js** (`v24.22.1`) and **npm** (`11.19.1`) — versions used
  during the recorded local checks
- A **MongoDB Atlas** cluster and connection string
- A **Cloudinary** account for image uploads
- A **Geoapify** account and API key for geocoding and map rendering

## Local Setup

1.  **Clone the repository:**

    ``` bash
    git clone <your-repository-url>
    cd WanderLust
    ```

2.  **Install dependencies:**

    ``` bash
    npm install
    ```

3.  **Create your local `.env` file:** Copy the template file and
    replace every placeholder with your own credentials (never commit
    `.env` to Git):

    ``` bash
    cp .env.example .env
    ```

4.  **Start the application:**

    - **Development mode** (auto-restarts on file changes with
      `nodemon`):

      ``` bash
      npm run dev
      ```

    - **Standard / production-style start** (runs `node app.js`):

      ``` bash
      npm start
      ```

5.  **Open the app in your browser:** Navigate to
    `http://localhost:8080/listings` (or the custom `PORT` set in your
    `.env`).

    > **Note:** The root route (`/`) currently returns a plain text
    > placeholder response (`"Hi this is root!!!"`). Browse the app
    > starting at `/listings`.

## Environment Variables

WanderLust requires the following environment variables. All values
below are **placeholders** — copy them from `.env.example` into your
local `.env` (or configure them in your hosting platform’s environment
settings for production).

| Variable           | Placeholder                      | Purpose                                                                      | Missing Behavior                                                |
|--------------------|----------------------------------|------------------------------------------------------------------------------|-----------------------------------------------------------------|
| `NODE_ENV`         | `development`                    | Controls runtime mode. Loads `.env` via `dotenv` unless set to `production`. | Treated as non-production (loads `.env`).                       |
| `PORT`             | `8080`                           | Port the Express server listens on.                                          | Defaults to `8080`.                                             |
| `ATLAS_URL`        | `your_mongodb_connection_string` | MongoDB Atlas connection URI used by Mongoose.                               | **Required:** logs error and exits (`exit 1`).                  |
| `SECRET`           | `your_session_secret`            | Secret string used by `express-session` to sign session cookies.             | **Required:** logs error and exits (`exit 1`).                  |
| `CLOUD_NAME`       | `your_cloudinary_cloud_name`     | Cloudinary account cloud name for image storage.                             | Optional at startup: logs a warning; uploads won’t work.        |
| `CLOUD_API_KEY`    | `your_cloudinary_api_key`        | Cloudinary API key for authenticating uploads.                               | Optional at startup: logs a warning; uploads won’t work.        |
| `CLOUD_API_SECRET` | `your_cloudinary_api_secret`     | Cloudinary API secret for signing requests.                                  | Optional at startup: logs a warning; uploads won’t work.        |
| `MAP_KEY`          | `your_geoapify_api_key`          | Geoapify API key for geocoding and rendering listing maps.                   | Optional at startup: logs a warning; maps/geocoding won’t work. |

### Where to Get Each Value

- **`ATLAS_URL`:** In MongoDB Atlas, create a cluster, add a database
  user, allowlist your IP address, and copy the Node.js driver
  connection string.
- **`SECRET`:** Generate any strong, random string locally (for example,
  `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
- **`CLOUD_NAME`, `CLOUD_API_KEY`, `CLOUD_API_SECRET`:** Copy these from
  your Cloudinary Dashboard under **Account Details**.
- **`MAP_KEY`:** Create a project in the Geoapify Console and copy your
  API key. Because `views/listings/show.ejs` passes `MAP_KEY` to the
  browser for map rendering, consider adding domain/usage restrictions
  in Geoapify for production.

### Example `.env` Template

``` env
NODE_ENV=development
PORT=8080
ATLAS_URL=your_mongodb_connection_string
SECRET=your_session_secret
CLOUD_NAME=your_cloudinary_cloud_name
CLOUD_API_KEY=your_cloudinary_api_key
CLOUD_API_SECRET=your_cloudinary_api_secret
MAP_KEY=your_geoapify_api_key
```

## Screenshots

Screenshots are not included yet. Add genuine screenshots after
capturing the current application UI. Suggested views are the listings
index, listing detail page with map and reviews, create/edit listing
forms, and signup/login pages.

## Known Follow-up Work

The application has been tested locally, but it has **not yet been deployed**. The following items remain to be reviewed or completed:

- Move `nodemon` from `dependencies` to `devDependencies` and review the `main` field, which currently points to `index.js` while the app is started through `app.js`.
- Configure secure cookie settings (`httpOnly`, `secure`, and `sameSite`) before public deployment.
- Correct the `process.env.ATLAS_URl` casing in `init/index.js` if that seed script is still intended to be used.
- Consider environment-specific Cloudinary upload folders instead of the current `WanderLust_DEV` folder.
- Decide whether `/` should redirect to `/listings`; it currently returns a plain-text placeholder.
- Add log and temporary-file patterns to `.gitignore` where appropriate.
- Add an automated test suite; the current `npm test` script is only a placeholder.
- Complete a direct backend test proving that a user cannot delete another user's review.
- Review error handling for failed or empty Geoapify geocoding responses and Cloudinary upload failures.
- Configure the hosting platform, production environment variables, Atlas network access, and production service restrictions before deployment.
