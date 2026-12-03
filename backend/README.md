# CollabSphere Backend

Backend API for CollabSphere: authentication, project collaboration, Markdown notes, file upload/preview, contribution analytics, public project sharing, and Gemini-powered assistance.

## 1. Requirements

- Node.js 20 or newer
- MongoDB Atlas or a local MongoDB instance
- Google AI Studio Gemini API key

## 2. Install

```bash
npm install
```

Copy `.env.example` to `.env` and fill in the values:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=use_a_long_random_secret_at_least_32_characters
JWT_EXPIRES_IN=1d
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
CLIENT_URL=http://localhost:5173
```

Never share or commit `.env`. Do not replace your real values with the example placeholders.

## 3. Run

```bash
npm run dev
```

Open `http://localhost:5000/` to check the server.

## 4. Authentication

Register: `POST /api/auth/register`

```json
{ "name": "Nancy", "email": "nancy@example.com", "password": "nancy12345" }
```

Login: `POST /api/auth/login`

```json
{ "email": "nancy@example.com", "password": "nancy12345" }
```

For protected routes, send this header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Current user: `GET /api/auth/me`

## 5. Projects

All project routes below require a JWT.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/projects` | Create project (`name`, `description`) |
| GET | `/api/projects` | List projects for logged-in user |
| GET | `/api/projects/:projectId` | Project details |
| POST | `/api/projects/:projectId/members` | Add registered member by `email` (owner only) |
| GET | `/api/projects/:projectId/analytics` | Notes/files per member |
| PATCH | `/api/projects/:projectId/sharing` | Enable/disable public sharing (`isPublic: true/false`) |
| PATCH | `/api/projects/:projectId/readme` | Save README (`readme`) |

## 6. Notes

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/projects/:projectId/notes` | Create (`title`, `content`) |
| GET | `/api/projects/:projectId/notes` | List notes |
| GET | `/api/projects/:projectId/notes/:noteId` | Get one note |
| PUT | `/api/projects/:projectId/notes/:noteId` | Update `title` and/or `content` |
| DELETE | `/api/projects/:projectId/notes/:noteId` | Delete note |

## 7. Files

Upload: `POST /api/projects/:projectId/files`

Use multipart form data with the field name `file`. Maximum size is 10 MB. Allowed types include common text/code formats, images, SVG, and PDF.

List: `GET /api/projects/:projectId/files`

Preview: `GET /api/projects/:projectId/files/:fileId/preview`

Delete: `DELETE /api/projects/:projectId/files/:fileId`

Files are stored locally in `server/uploads`. For production, use durable object storage such as Cloudinary or S3; local deployment disks may be ephemeral.

## 8. Gemini

All Gemini routes require a JWT.

| Method | Endpoint | JSON body |
|---|---|---|
| POST | `/api/gemini/explain` | `{ "text": "code or note text" }` |
| POST | `/api/gemini/docs` | `{ "text": "code text" }` |
| POST | `/api/gemini/readme` | `{ "description": "project details" }` |
| POST | `/api/gemini/notes/explain` | `{ "content": "markdown note" }` |
| POST | `/api/gemini/notes/improve` | `{ "content": "markdown note" }` |

## 9. Public share

Enable sharing as the project owner:

`PATCH /api/projects/:projectId/sharing`

```json
{ "isPublic": true }
```

The response includes a share URL. Public read-only data is available at:

`GET /api/public/projects/:shareToken`

Disable sharing by sending `{ "isPublic": false }`. Disabling sharing invalidates the old token.

## Important notes

- Existing user accounts and database records are not automatically deleted by installing this backend.
- If login returns `Invalid email or password`, use the exact email and original password used at registration. The password saved in MongoDB is a hash; never paste that hash into the login request.
- This is a functional starter backend. Before production, add rate limiting, request validation, virus scanning for uploads, durable cloud file storage, logging/monitoring, and deployment-specific CORS settings.
- Public project responses include project notes and file metadata, but not the uploaded file contents or private member email addresses.
