import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLabels } from "../context/LableContext";
import "./Machine.css";
import Modal from "react-modal";
import "leaflet/dist/leaflet.css";
import api from "../api/Api";


Modal.setAppElement("#root");

const MachineData = ({ machineId, isOpen, onClose }) => {
  const { labels } = useLabels();
  const navigate = useNavigate();
  const [machineData, setMachineData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [Status, setStatus] = useState(false);


  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/");
          return;
        }

        const sensorResponse = await api.get("/machine/machines/data/live/latest/", {
          // params: {
          //   machine_id: machineId,
          // },
        });

        if (
          sensorResponse &&
          Object.keys(sensorResponse.data.latest_live_data).length > 0
        ) {
          setMachineData(sensorResponse.data.latest_live_data);
          setStatus(sensorResponse.data.latest_live_data.cam_status || false);
        } else {
          setMachineData(null);
        }
        setError(null);
        setLoading(false);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setMachineData(null);
          setError(null);
        } else {
          console.error("Error fetching data:", err);
          setError("Failed to fetch data.");
        }
        setLoading(false);
      }
    };

    if (machineId) {
      fetchData();
      const interval = setInterval(fetchData, 3000);
      return () => clearInterval(interval);
    }
  }, [navigate, machineId]);


  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading machine data...</p>
      </div>
    );
  }
  if (error) return <div className="error-message">{error}</div>;

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className="machinemodal"
      overlayClassName="machineoverlay"
    >
      <div className="MachineData">

        <div className="MachineData-header">
          {machineData && Object.keys(machineData).length > 0 ? (
            <>
              <h4 className="MachineData-title">
                Machine Id : {machineData.machine_id}
              </h4>
            </>
          ) : (
            <h2 className="no-data">No data found</h2>
          )}
          <button className="close-button" onClick={onClose}>
            X
          </button>
        </div>

        <div className="MachineData-head">
          <div className="MachineData-data">
            {machineData && Object.keys(machineData).length > 0 ? (
              <>
                <h1 className="Machine-id">
                  Username : {machineData.user_name}
                </h1>
                <h1 className="Machine-id">Model : {machineData.model}</h1>
                <h1 className="Machine-id">
                  Time : {machineData.current_timestamp.replace("T", " ")}
                </h1>
                <div className={`camera-status ${Status ? "active" : "inactive"}`}>
                  Camera Status: {Status ? "Active" : "Inactive"}
                </div>
              </>
            ) : (
              <h2 className="no-data">No data found</h2>
            )}
          </div>
        </div>

        <div className="machine-grid">
          <div className="machine-section">
            <h1 className="input">Input Status</h1>
            <div className="machine-values">
              {inputKeys.length > 0 ? (
                inputKeys.map((key) => (
                  <div key={key} className="machine-card">
                    <div className="machine-info">
                      <div className="machine-label">
                        {labels[machineId] && labels[machineId][key] ? labels[machineId][key] : key}
                      </div>
                    </div>
                    <div className={`machine-status-circle ${machineData[key] ? "active" : "inactive"}`} />
                  </div>
                ))
              ) : (
                <div className="no-data">No input data found</div>
              )}
            </div>
          </div>

          <div className="machine-section">
            <h1 className="output">Output Status</h1>
            <div className="machine-values">
              {outputKeys.length > 0 ? (
                outputKeys.map((key) => (
                  <div key={key} className="machine-card">
                    <div className="machine-info">
                      <div className="machine-label">
                        {labels[machineId] && labels[machineId][key] ? labels[machineId][key] : key}
                      </div>
                    </div>
                    <div className={`machine-status-circle ${machineData[key] ? "active" : "inactive"}`} />
                  </div>
                ))
              ) : (
                <div className="no-data">No output data found</div>
              )}
            </div>
          </div>


          <div className="total-count">
            {machineData && Object.keys(machineData).length > 0 ? (
              <div>
                <h1 className="count">Total Quantity</h1>
                <span>{machineData.total_quantity}</span>
              </div>
            ) : (
              <h2 className="no-data">No data found</h2>
            )}
          </div>
        </div>

      </div>
    </Modal>
  );
};

export default MachineData;
