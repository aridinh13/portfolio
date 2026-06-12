# Portfolio Launch

This is a Node-based portfolio website with signup/login (`/api/register`, `/api/login`) and a static frontend served from `server.js`.

## Run locally

```powershell
npm install
npm start
```

Then open `http://localhost:3000`.

## Deploy to Render / Railway / similar Node host

1. Create a GitHub repository for this project.
2. Push the project files to the repo.
3. On Render, Railway, or another Node-friendly host, create a new Web Service.
4. Connect the service to your GitHub repo.
5. Set the start command to:

```bash
node server.js
```

6. Make sure the platform provides a `PORT` environment variable.
   The server already uses `process.env.PORT || 3000`.
7. Deploy.

The platform will give you a public URL you can open from your phone.

## Notes

- This project stores users in `data/users.json` on the server.
- For long-term hosting and permanent signups, you should later replace it with a real database.
- Static-only hosts like GitHub Pages will not support the login/register API.
