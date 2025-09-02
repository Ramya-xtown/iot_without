import { useState, useEffect } from "react";
import api from "../api/Api";
import "./User.css";
import { useNavigate } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const User = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [contact, setContact] = useState("");
  const [role, setRole] = useState("");
  const [user, setUser] = useState([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const [formErrors, setFormErrors] = useState({});

  useEffect(() => {
    const fetchdata = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const issueres = await api.get("/user/users");
        setUser(issueres.data || []);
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
  }, [navigate]);

  const handleAddUser = async () => {
    const errors = {};

    if (!username.trim()) errors.username = "Username is required";
    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Invalid email format";
    }

    if (!password.trim()) errors.password = "Password is required";

    if (!contact.trim()) {
      errors.contact = "Contact number is required";
    } else if (!/^\d{10}$/.test(contact)) {
      errors.contact = "Contact must be 10 digits";
    }

    if (!role) errors.role = "Role is required";

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    setFormErrors({});
    setLoading(true);
    try {
      const payload = {
        username,
        email,
        password,
        contact_no: contact,
        role,
      };
      await api.post("/user/signup", payload);
      setUsername("");
      setEmail("");
      setPassword("");
      setContact("");
      setRole("");
      setError("");
      toast.success("User added successfully!", { position: "top-center" });
    } catch (err) {
      setError(`Error adding user: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handledelete = async (id) => {
    toast(
      <div>
        <span>Are you sure you want to delete this user?</span>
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
                setUser((prevUsers) =>
                  prevUsers.filter((user) => user.id !== id)
                );

                await api.delete(`/user/users/${id}`);

                toast.success("User deleted successfully!", {
                  position: "top-center",
                });
              } catch (err) {
                setUser((prevUsers) => [...prevUsers, { id }]);

                console.error("Failed to delete user", err);
                toast.error("Failed to delete user", {
                  position: "top-center",
                });
              }
              toast.dismiss();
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

  return (
    <div className="user-page">
      <h1 className="title">User</h1>
      <div className="user-section">
        <div className="add-section">
          <h2 className="heading">Add user</h2>

          <div className="floating-label-group">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              placeholder=" "
            />
            <label>Username</label>
            {formErrors.username && (
              <p className="error-message">{formErrors.username}</p>
            )}
          </div>

          <div className="floating-label-group">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder=" "
            />
            <label>Email</label>
            {formErrors.email && (
              <p className="error-message">{formErrors.email}</p>
            )}
          </div>

          <div className="floating-label-group">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder=" "
            />
            <label>Password</label>
            {formErrors.password && (
              <p className="error-message">{formErrors.password}</p>
            )}
          </div>

          <div className="floating-label-group">
            <input
              type="number"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              required
              placeholder=" "
            />
            <label>Contact No</label>
            {formErrors.contact && (
              <p className="error-message">{formErrors.contact}</p>
            )}
          </div>

          <div className="floating-label-group select-group">
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              required
            >
              <option value="" disabled hidden></option>
              <option value="admin">Admin</option>
              <option value="supervisor">Supervisor</option>
            </select>
            <label className={role ? "float" : ""}>Role</label>
            {formErrors.role && (
              <p className="error-message">{formErrors.role}</p>
            )}
          </div>

          <button className="btn" onClick={handleAddUser} disabled={loading}>
            {loading ? "Adding..." : "Add User"}
          </button>

          {error && <div className="error-message">{error}</div>}
        </div>
      </div>
      <div className="user-list">
        <h2 className="heading">User List</h2>
        {user.length > 0 ? (
          <table className="user-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Username</th>
                <th>Email</th>
                <th>Contact</th>
                <th>Role</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {user.map((t, index) => (
                <tr key={t.id}>
                  <td>{index + 1}</td>
                  <td>{t.username}</td>
                  <td>{t.email}</td>
                  <td>{t.contact_no}</td>
                  <td>{t.role}</td>
                  <td>
                    <div className="action-button">
                      <button onClick={() => handledelete(t.id)}>
                        <Trash2 className="delete-icon" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="no-data">No user available.</p>
        )}
      </div>
      <ToastContainer />
    </div>
  );
};

export default User;
