import { useState } from "react";
import api from "../api/Api";
import "./Setting.css";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Settings = () => {
  const [machineId, setMachineId] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAddMachine = async () => {
    setLoading(true);

    try {
      const apiKey = "T0wn@force";
      const payload = { machine_id: machineId };

      await api.post("/machine/machines", payload, {
        headers: { "api-key": apiKey },
      });

      setMachineId("");
      toast.success("Machine added successfully!", {
        position: "top-center",
      });
    } catch (err) {
      if (
        err.response?.data?.detail === "Invalid or Expired Token" ||
        err.response?.data?.detail === "Token is invalid or does not match user"
      ) {
        navigate("/");
        return;
      }
      toast.error(
        err.response?.data?.detail ||
          "Failed to add machine. Please try again.",
        { position: "top-center" }
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-page">
      <h1 className="title">Settings</h1>
      <div className="settings-section">
        <div className="add-section">
          <h2 className="heading">Add Machine</h2>
          <div className="machine-group">
            <label>Machine ID</label>
            <input
              type="text"
              value={machineId}
              onChange={(e) => setMachineId(e.target.value)}
              placeholder="Enter machine ID"
            />
          </div>
          <button className="btn" onClick={handleAddMachine} disabled={loading}>
            {loading ? "Adding..." : "Add Machine"}
          </button>
        </div>
      </div>
      <ToastContainer />
    </div>
  );
};

export default Settings;
