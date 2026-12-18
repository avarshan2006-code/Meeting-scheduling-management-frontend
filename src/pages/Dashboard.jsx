import { useEffect, useState } from "react";
import { CalendarDays, Clock, Users, RefreshCw, Plus, X } from "lucide-react";
import Navbar from "../components/Navbar";
import api, { createMeeting, getMyMeetings } from "../services/api";
import { useAuth } from "../context/AuthContext";

function Dashboard() {
  const { user } = useAuth();

  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Create Meeting form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startTime: "",
    endTime: "",
  });

  const role = user?.role?.toUpperCase();
  const isOrganizer = role === "ORGANIZER";

  const fetchMeetings = async () => {
    setLoading(true);
    setError("");

    try {
      let response;

      if (isOrganizer) {
        response = await getMyMeetings();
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreateMeeting = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (new Date(formData.endTime) <= new Date(formData.startTime)) {
      setError("End time must be after start time.");
      return;
    }

    setCreating(true);
    try {
      await createMeeting({
        title: formData.title.trim(),
        description: formData.description.trim(),
        startTime: formData.startTime,
        endTime: formData.endTime,
      });

      setMessage("Meeting created successfully!");
      setFormData({
        title: "",
        description: "",
        startTime: "",
        endTime: "",
      });
      setShowCreateForm(false);
      await fetchMeetings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create meeting. Please check your inputs and try again."
      );
    } finally {
      setCreating(false);
    }
  };

  const joinMeeting = async (meetingId) => {
    setMessage("");
    setError("");

    try {
      await api.post(`/api/participations/${meetingId}/join`);

      setMessage("Successfully joined the meeting!");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to join this meeting."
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

          <span className="role-badge">{role || "USER"}</span>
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

            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              {isOrganizer && (
                <button
                  className="join-button"
                  style={{ display: "flex", alignItems: "center", gap: "6px", width: "auto", marginTop: 0 }}
                  onClick={() => {
                    setShowCreateForm((prev) => !prev);
                    setError("");
                    setMessage("");
                  }}
                >
                  {showCreateForm ? <X size={16} /> : <Plus size={16} />}
                  {showCreateForm ? "Cancel" : "Create Meeting"}
                </button>
              )}

              <button className="refresh-button" onClick={fetchMeetings}>
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>
          </div>

          {message && <div className="success-message">{message}</div>}
          {error && <div className="error-message">{error}</div>}

          {isOrganizer && showCreateForm && (
            <form
              onSubmit={handleCreateMeeting}
              style={{
                background: "#fff",
                padding: "20px",
                borderRadius: "12px",
                marginBottom: "24px",
                boxShadow: "0 2px 10px rgba(0, 0, 0, 0.06)",
                display: "grid",
                gap: "14px",
              }}
            >
              <h3 style={{ margin: 0 }}>Create a New Meeting</h3>

              <div style={{ display: "grid", gap: "6px" }}>
                <label htmlFor="title">Meeting Title</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  required
                  placeholder="e.g., Sprint Planning"
                  value={formData.title}
                  onChange={handleInputChange}
                  style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                />
              </div>

              <div style={{ display: "grid", gap: "6px" }}>
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  rows={3}
                  placeholder="Add an agenda or short description..."
                  value={formData.description}
                  onChange={handleInputChange}
                  style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div style={{ display: "grid", gap: "6px" }}>
                  <label htmlFor="startTime">Start Time</label>
                  <input
                    id="startTime"
                    name="startTime"
                    type="datetime-local"
                    required
                    value={formData.startTime}
                    onChange={handleInputChange}
                    style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                  />
                </div>

                <div style={{ display: "grid", gap: "6px" }}>
                  <label htmlFor="endTime">End Time</label>
                  <input
                    id="endTime"
                    name="endTime"
                    type="datetime-local"
                    required
                    value={formData.endTime}
                    onChange={handleInputChange}
                    style={{ padding: "10px", borderRadius: "8px", border: "1px solid #d1d5db" }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={creating}
                className="join-button"
                style={{ width: "fit-content", padding: "10px 20px", marginTop: "4px" }}
              >
                {creating ? "Creating..." : "Save Meeting"}
              </button>
            </form>
          )}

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