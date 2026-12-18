
import { useEffect, useState } from "react";
import { CalendarDays, Clock, Users, RefreshCw } from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const role = user?.role?.toUpperCase();
  const isOrganizer = role === "ORGANIZER";

  const fetchMeetings = async () => {
    setLoading(true);
    setError("");

    try {
      let response;

      if (isOrganizer) {
        response = await api.get("/api/meetings/my-meetings");
      } else {
        response = await api.get("/api/meetings");
      }

      setMeetings(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load meetings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMeetings();
  }, [isOrganizer]);

  const joinMeeting = async (meetingId) => {
    setMessage("");
    setError("");

    try {
      await api.post(`/api/participations/${meetingId}/join`);

      setMessage("Successfully joined the meeting!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to join this meeting."
      );
    }
  };

  const formatDate = (date) => {
    if (!date) return "Date not available";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  return (
    <div className="dashboard">
      <Navbar />

      <main className="dashboard-content">
        <div className="dashboard-welcome">
          <div>
            <p className="welcome-label">OVERVIEW</p>
            <h1>Welcome, {user?.name || "User"}!</h1>
            <p>
              Manage your meetings and stay connected with your team.
            </p>
          </div>

          <span className="role-badge">
            {role || "USER"}
          </span>
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <CalendarDays size={25} />
            <div>
              <h3>{meetings.length}</h3>
              <p>{isOrganizer ? "My Meetings" : "Available Meetings"}</p>
            </div>
          </div>

          <div className="stat-card">
            <Users size={25} />
            <div>
              <h3>{isOrganizer ? "Organizer" : "Participant"}</h3>
              <p>Your account role</p>
            </div>
          </div>
        </div>

        <section className="meetings-section">
          <div className="section-heading">
            <div>
              <h2>{isOrganizer ? "My Meetings" : "Available Meetings"}</h2>
              <p>
                {isOrganizer
                  ? "Meetings you have organized"
                  : "Explore meetings and join the ones you need"}
              </p>
            </div>

            <button className="refresh-button" onClick={fetchMeetings}>
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {message && <div className="success-message">{message}</div>}
          {error && <div className="error-message">{error}</div>}

          {loading ? (
            <p className="loading-text">Loading meetings...</p>
          ) : meetings.length === 0 ? (
            <div className="empty-state">
              <CalendarDays size={42} />
              <h3>No meetings found</h3>
              <p>There are currently no meetings to display.</p>
            </div>
          ) : (
            <div className="meeting-grid">
              {meetings.map((meeting) => (
                <div className="meeting-card" key={meeting.id}>
                  <div className="meeting-card-icon">
                    <CalendarDays size={22} />
                  </div>

                  <h3>{meeting.title}</h3>

                  <p className="meeting-description">
                    {meeting.description || "No description provided."}
                  </p>

                  <div className="meeting-detail">
                    <Clock size={16} />
                    <span>Starts: {formatDate(meeting.startTime)}</span>
                  </div>

                  <div className="meeting-detail">
                    <Clock size={16} />
                    <span>Ends: {formatDate(meeting.endTime)}</span>
                  </div>

                  {!isOrganizer && (
                    <button
                      className="join-button"
                      onClick={() => joinMeeting(meeting.id)}
                    >
                      Join Meeting
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
