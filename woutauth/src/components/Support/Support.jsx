import { useState, useEffect } from "react";
import api from "../api/Api";
import "./Support.css";
import { useLabels } from "../context/LableContext";
import { Trash2, SquarePen, Eye, X, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Support = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [machines, setMachines] = useState([]);
  const [selectedMachineId, setSelectedMachineId] = useState("");
  const [selectedMachineissue, setSelectedMachineissue] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [userName, setUserName] = useState("");
  const [issue, setIssue] = useState("");
  const [message, setMessage] = useState("");
  const [issueTypes, setIssueTypes] = useState([]);
  const [ticket, setTicket] = useState([]);
  const { userData } = useLabels();
  const userRole = userData?.role;
  const [editId, setEditId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [closeReason, setCloseReason] = useState("");
  const [closeMode, setCloseMode] = useState("");
  const [closingTicketId, setClosingTicketId] = useState(null);
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [totalItems, setTotalItems] = useState(0);
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const getFormattedDateTime = () => {
    const now = new Date();
    return now.toISOString().replace("T", " ").substring(0, 19);
  };

  useEffect(() => {
    const fetchdata = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const machineres = await api.get("/machine/machines/");
        const issueres = await api.get("/issue/");
        const ticketres = await api.get("/ticket/", {
          params: {
            limit: itemsPerPage,
            offset: (currentPage - 1) * itemsPerPage,
          },
        });
        setMachines(machineres.data.machines || []);
        setIssueTypes(issueres.data || []);
        setTicket(ticketres.data.tickets || []);
        setTotalItems(ticketres.data.total_count || 0);
      } catch (err) {
        console.error("Error fetching :", err);
        setError(err.response?.data?.detail || "Failed to fetch data");
        if (
          err.response.data.detail === "Invalid or Expired Token" ||
          err.response.data.detail === "Token is invalid or does not match user"
        ) {
          navigate("/");
          return;
        } else {
          setError("Failed to fetch data");
        }
      }
    };

    fetchdata();
    const interval = setInterval(fetchdata, 3000);
    return () => clearInterval(interval);
  }, [navigate, itemsPerPage, currentPage]);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");

    if (
      !selectedMachineId ||
      !selectedMachineissue ||
      !userName.trim() ||
      !selectedOption ||
      !message.trim()
    ) {
      setError("All fields are required.");
      toast.error("Please fill out all fields before submitting.", {
        position: "top-center",
      });
      setLoading(false);
      return;
    }

    try {
      const apiKey = "T0wn@force";

      const payload = {
        machine_id: selectedMachineId,
        issue_id: selectedMachineissue,
        user_name: userName,
        priority: selectedOption,
        message: message,
        date: getFormattedDateTime(),
      };

      await api.post("/ticket/", payload, {
        headers: {
          "api-key": apiKey,
        },
      });

      setSelectedMachineId("");
      setSelectedMachineissue("");
      setUserName("");
      setSelectedOption("");
      setMessage("");

      toast.success("Ticket submitted successfully!", {
        position: "top-center",
      });
    } catch (err) {
      console.error("Error submitting ticket:", err);
      toast.error("Failed to submit ticket", {
        position: "top-center",
      });
      setError("Failed to submit ticket");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitIssue = async () => {
    setLoading(true);
    setError("");

    if (!issue.trim()) {
      setError("Issue name cannot be empty.");
      toast.error("Please enter a valid issue name.", {
        position: "top-center",
      });
      setLoading(false);
      return;
    }

    try {
      const payload = { issue };

      if (editId) {
        await api.put(`/issue/${editId}/`, payload, {
          headers: { "api-key": "T0wn@force" },
        });
      } else {
        await api.post("/issue/", payload, {
          headers: { "api-key": "T0wn@force" },
        });
      }

      setIssue("");
      setEditId(null);

      const res = await api.get("/issue/");
      setIssueTypes(res.data);

      toast.success(
        editId ? "Issue updated successfully!" : "Issue created successfully!",
        { position: "top-center" }
      );
    } catch (err) {
      console.error("Failed to save issue", err);
      toast.error(
        editId ? "Failed to update issue" : "Failed to create issue",
        { position: "top-center" }
      );
      setError("Failed to save issue.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (event) => {
    setSelectedOption(event.target.value);
  };

  const handleEdit = (id) => {
    const selected = issueTypes.find((i) => i.id === id);
    setIssue(selected.issue);
    setEditId(id);
  };

  const handleDelete = async (id) => {
    toast(
      <div>
        <span>Are you sure you want to delete this issue?</span>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "10px",
          }}
        >
          <button
            onClick={async () => {
              try {
                await api.delete(`/issue/${id}/`, {
                  headers: { "api-key": "T0wn@force" },
                });
                setIssueTypes(issueTypes.filter((i) => i.id !== id));
                if (editId === id) {
                  setIssue("");
                  setEditId(null);
                }
                toast.dismiss();
                toast.success("Issue deleted successfully!", {
                  position: "top-center",
                });
              } catch (err) {
                console.error("Failed to delete issue", err);
                toast.dismiss();
                toast.error("Failed to delete issue", {
                  position: "top-center",
                });
              }
            }}
            style={{
              backgroundColor: "#28a745",
              color: "white",
              padding: "5px 10px",
              border: "none",
              cursor: "pointer",
            }}
          >
            Yes
          </button>
          <button
            onClick={() => toast.dismiss()}
            style={{
              backgroundColor: "#dc3545",
              color: "white",
              padding: "5px 10px",
              border: "none",
              cursor: "pointer",
            }}
          >
            No
          </button>
        </div>
      </div>,
      {
        position: "top-center",
        autoClose: false,
        closeOnClick: false,
        draggable: false,
      }
    );
  };

  const handleView = (ticket) => {
    setSelectedTicket(ticket);
    setIsModalOpen(true);
  };

  const handleOpen = async (id) => {
    try {
      const payload = {
        open_date: getFormattedDateTime(),
      };
      await api.put(`/ticket/status/${id}`, payload);
      toast.success("Ticket opened!", { position: "top-center" });
    } catch (err) {
      console.error("Error open ticket:", err);
      setError("Failed to open ticket.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async () => {
    setError("");

    if (!closeReason.trim()) {
      setError("Please provide a reason for closing the ticket.");
      toast.error("Reason is required", { position: "top-center" });
      return;
    }

    if (!closeMode.trim()) {
      setError("Please select a mode of visit.");
      toast.error("Mode of visit is required", { position: "top-center" });
      return;
    }

    try {
      setLoading(true);

      const payload = {
        close_date: getFormattedDateTime(),
        mode_of_visit: closeMode,
        reason: closeReason,
      };

      await api.put(`/ticket/status/${closingTicketId}`, payload);
      toast.success("Ticket closed!", { position: "top-center" });

      setShowCloseModal(false);
      setCloseReason("");
      setCloseMode("");
    } catch (err) {
      console.error("Error closing ticket:", err);
      toast.error("Failed to close ticket", { position: "top-center" });
      setError("Failed to close ticket.");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseClick = (id) => {
    setClosingTicketId(id);
    setShowCloseModal(true);
  };

  return (
    <div className="support-page">
      <h1 className="title">Support</h1>
      {userRole === "supervisor" && (
        <>
          <div className="support-section">
            <div className="add-section">
              <h2 className="heading">Raise Ticket</h2>

              {/* First Row: Machine ID + Issue Type */}
              <div className="input-row">
                <div className="support-group">
                  <label>Machine ID:</label>
                  <select
                    value={selectedMachineId}
                    onChange={(e) => setSelectedMachineId(e.target.value)}
                    required
                  >
                    <option value="">- Select Machine -</option>
                    {machines.map((machine) => (
                      <option key={machine.id} value={machine.machine_id}>
                        {machine.machine_id}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="support-group">
                  <label>Select Issue:</label>
                  <select
                    value={selectedMachineissue}
                    onChange={(e) => setSelectedMachineissue(e.target.value)}
                    required
                  >
                    <option value="">-- Select Issue --</option>
                    {issueTypes && issueTypes.length > 0 ? (
                      issueTypes.map((issue) => (
                        <option key={issue.id} value={issue.id}>
                          {issue.issue}
                        </option>
                      ))
                    ) : (
                      <option>No issues available</option>
                    )}
                  </select>
                </div>
              </div>

              {/* Second Row: Username + Priority + Message */}
              <div className="input-row">
                <div className="Ticket-group">
                  <label>User name</label>
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    required
                  />
                </div>

                <div className="priority-section">
                  <label className="priority-label">Priority:</label>
                  <div className="radio-row">
                    <label>
                      <input
                        type="radio"
                        name="rad3"
                        value="high"
                        checked={selectedOption === "high"}
                        onChange={handleChange}
                      />
                      <span>High</span>
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="rad3"
                        value="medium"
                        checked={selectedOption === "medium"}
                        onChange={handleChange}
                      />
                      <span>Medium</span>
                    </label>
                    <label>
                      <input
                        type="radio"
                        name="rad3"
                        value="low"
                        checked={selectedOption === "low"}
                        onChange={handleChange}
                      />
                      <span>Low</span>
                    </label>
                  </div>
                </div>

                <div className="message-group">
                  <label>Message</label>
                  <textarea
                    rows="4"
                    placeholder="Type your message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="button">
                <button
                  className="btn"
                  onClick={handleSubmit}
                  disabled={loading}
                >
                  {loading ? "Submitting..." : "Submit"}
                </button>
              </div>
            </div>
          </div>

          <div className="support-section">
            <div className="add-section">
              <h2 className="heading">Ticket Status</h2>

              <div className="ticket-list">
                {ticket.length > 0 ? (
                  ticket
                    .filter((t) => t.status !== "completed")
                    .map((t) => (
                      <div key={t.id} className="ticket-card">
                        <h3 className="ticket-data">
                          Ticket Id : {t.ticket_number}
                        </h3>
                        <h3 className="ticket-data">
                          Machine Id : {t.machine_id}
                        </h3>
                        <h3 className="ticket-data">Issue : {t.issue}</h3>
                        <h3 className="ticket-data">Message : {t.message}</h3>
                        <h3 className="ticket-data">Status : {t.status}</h3>
                      </div>
                    ))
                ) : (
                  <p className="no-data">No Tickets available.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {userRole === "admin" && (
        <>
          <div className="ticket-section">
            <div className="ticket-issue">
              <h2 className="heading">Ticket List</h2>
              {issueTypes.length > 0 ? (
                <table className="ticket-table">
                  <thead>
                    <tr>
                      <th>Ticket ID</th>
                      <th>Machine ID</th>
                      <th>Username</th>
                      <th>Issue</th>
                      <th>Timestamp</th>
                      <th>Priority</th>
                      <th>View</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {ticket.map((t) => (
                      <tr key={t.id}>
                        <td>{t.ticket_number}</td>
                        <td>{t.machine_id}</td>
                        <td>{t.user_name}</td>
                        <td>{t.issue}</td>
                        <td>{t.date.replace("T", " ")}</td>
                        <td>{t.priority}</td>
                        <td>
                          <div className="action-buttons">
                            <button onClick={() => handleView(t)}>
                              <Eye className="view-icon" />
                            </button>
                          </div>
                        </td>
                        <td>
                          <div className="action-buttons">
                            {t.status === "pending" && (
                              <button
                                className="open-icon"
                                onClick={() => handleOpen(t.id)}
                              >
                                Open
                              </button>
                            )}
                            {t.status === "onprogress" && (
                              <button
                                className="close-icon"
                                onClick={() => handleCloseClick(t.id)}
                              >
                                Close
                              </button>
                            )}
                            {t.status === "completed" && (
                              <span className="status-success">Done</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="no-data">No tickets available.</p>
              )}
            </div>
            <div className="support-pagination">
              <div className="select">
                <select
                  className="pagination-select"
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                >
                  <option value={5}>5</option>
                  <option value={10}>10</option>
                  <option value={30}>30</option>
                  <option value={100}>50</option>
                </select>
                <span> per page</span>
              </div>
              <div className="page">
                <button
                  onClick={() => setCurrentPage(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
                <span>
                  {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(currentPage + 1)}
                  disabled={currentPage === totalPages || totalPages === 0}
                >
                  Next
                </button>
              </div>
            </div>
            {isModalOpen && selectedTicket && (
              <div className="modal-overlay">
                <div className="modal-content">
                  <h2 className="modal-head">Ticket Details</h2>
                  <table className="modal-table">
                    <tbody>
                      <tr>
                        <th>Ticket ID</th>
                        <th>Machine ID</th>
                        <th>User Name</th>
                        <th>Issue</th>
                        <th>Date</th>
                        <th>Priority</th>
                        <th>Message</th>
                        <th>Status</th>
                        <th>Open Date</th>
                        <th>Close Date</th>
                        <th>Mode of Visit</th>
                        <th>Remarks</th>
                      </tr>
                      <tr>
                        <td>{selectedTicket.ticket_number}</td>
                        <td>{selectedTicket.machine_id}</td>
                        <td>{selectedTicket.user_name}</td>
                        <td>{selectedTicket.issue}</td>
                        <td>{selectedTicket.date.replace("T", " ")}</td>
                        <td>{selectedTicket.priority}</td>
                        <td>{selectedTicket.message}</td>
                        <td>{selectedTicket.status}</td>
                        <td>{selectedTicket.open_date}</td>
                        <td>{selectedTicket.close_date}</td>
                        <td>{selectedTicket.mode_of_visit}</td>
                        <td>{selectedTicket.reason}</td>
                      </tr>
                    </tbody>
                  </table>
                  <button
                    className="close-button"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Close
                  </button>
                </div>
              </div>
            )}

            {showCloseModal && (
              <div className="close-overlay">
                <div className="close-content">
                  <h3 className="close-head">Close Ticket</h3>
                  <label>
                    Mode of Visit:
                    <select
                      value={closeMode}
                      onChange={(e) => setCloseMode(e.target.value)}
                      required
                    >
                      <option value="">-- Select Mode --</option>
                      <option value="By Call">By Call</option>
                      <option value="By Email">By Email</option>
                      <option value="By Person">By Person</option>
                    </select>
                  </label>
                  <label>
                    Remarks:
                    <textarea
                      value={closeReason}
                      onChange={(e) => setCloseReason(e.target.value)}
                      placeholder="Enter remarks"
                      required
                    />
                  </label>
                  <div className="close-actions">
                    <button className="submit-button" onClick={handleClose}>
                      Submit
                    </button>
                    <button
                      className="cancel-button"
                      onClick={() => setShowCloseModal(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="issue-section">
            <div className="add-issue">
              <h2 className="heading">Issue List</h2>
              {issueTypes.length > 0 ? (
                <table className="issue-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Issue</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {issueTypes.map((t, index) => (
                      <tr key={t.id}>
                        <td>{index + 1}</td>
                        <td>{t.issue}</td>
                        <td>
                          <div className="action-buttons">
                            <button onClick={() => handleEdit(t.id)}>
                              <SquarePen className="edit-icon" />
                            </button>
                            <button onClick={() => handleDelete(t.id)}>
                              <Trash2 className="delete-icon" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="no-data">No Issues available.</p>
              )}
            </div>
            <div className="add-issue">
              <h2 className="heading">{editId ? "Edit Issue" : "Add Issue"}</h2>
              <div className="input-row">
                <div className="issue-group">
                  <label>Issue</label>
                  <input
                    type="text"
                    placeholder="Type your issue"
                    value={issue}
                    onChange={(e) => setIssue(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="button">
                <button
                  className="btn"
                  onClick={handleSubmitIssue}
                  disabled={loading}
                >
                  {loading
                    ? editId
                      ? "Updating..."
                      : "Adding..."
                    : editId
                    ? "Update Issue"
                    : "Add Issue"}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {error && <div className="error-message">{error}</div>}
      <ToastContainer />
    </div>
  );
};

export default Support;
