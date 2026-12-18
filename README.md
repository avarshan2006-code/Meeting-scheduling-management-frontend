# MeetFlow — Meeting Scheduling Management Frontend

A React + Vite frontend application for **MeetFlow**, a role-based meeting scheduling and management platform. Organizers can create and manage meetings, while Participants can browse and join available meetings.

## Repositories

- **Frontend:** https://github.com/avarshan2006-code/Meeting-scheduling-management-frontend
- **Backend:** https://github.com/avarshan2006-code/Meeting-scheduling-management-backend
- **Live Backend API:** `https://meeting-scheduling-management-backend.onrender.com`

## Features

- **Authentication & Authorization**
  - User registration and login with JWT authentication
  - Automatic JWT token attachment to protected API requests via Axios interceptors
  - Role normalization (`ROLE_ORGANIZER` / `ORGANIZER`) with JWT payload fallback in `AuthContext`
- **Organizer Dashboard**
  - View total count of organized meetings under **My Meetings**
  - **Create Meeting** form (title, description, start time, end time) with client-side date validation
  - Automatic refresh of **My Meetings** after creating a new meeting
- **Participant Dashboard**
  - Browse all available meetings with formatted date/time details
  - Join meetings directly from the dashboard

## Tech Stack

- **Framework:** React + Vite
- **HTTP Client:** Axios
- **Icons:** Lucide React
- **Styling:** CSS (`App.css`, `index.css`)
- **State Management:** React Context API (`AuthContext`)

## Project Structure

```text
src/
├── assets/
├── components/
│   └── Navbar.jsx
├── context/
│   └── AuthContext.jsx
├── pages/
│   ├── Dashboard.jsx
│   ├── Login.jsx
│   └── Register.jsx
├── services/
│   └── api.jsx
├── App.css
├── App.jsx
├── index.css
└── main.jsx
```

## API Endpoints Used

| Action | Method | Endpoint | Access |
| --- | --- | --- | --- |
| Login | `POST` | `/api/auth/login` | Public |
| Register | `POST` | `/api/auth/register` | Public |
| Create Meeting | `POST` | `/api/meetings` | Organizer |
| Get My Meetings | `GET` | `/api/meetings/my-meetings` | Organizer |
| Get All Meetings | `GET` | `/api/meetings` | Participant |
| Join Meeting | `POST` | `/api/participations/{meetingId}/join` | Participant |

## Getting Started (Local Setup)

1. **Clone the repository**
   ```bash
   git clone [https://github.com/avarshan2006-code/Meeting-scheduling-management-frontend.git](https://github.com/avarshan2006-code/Meeting-scheduling-management-frontend.git)
   cd Meeting-scheduling-management-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```
   Open the local URL shown in your terminal (typically `http://localhost:5173`).

4. **Build for production**
   ```bash
   npm run build
   ```

## Notes

- The Axios instance in `src/services/api.jsx` points directly to the deployed Render backend (`https://meeting-scheduling-management-backend.onrender.com`).
- On Render's free tier, the first API request after inactivity may take a few seconds while the backend service wakes up.