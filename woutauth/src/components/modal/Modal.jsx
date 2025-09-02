import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useLabels } from "../context/LableContext";
import "./Modal.css";
import Modal from "react-modal";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import api from "../api/Api";


Modal.setAppElement("#root");

const MachineModal = ({ machineId, isOpen, onClose }) => {
  const { labels } = useLabels();
  const navigate = useNavigate();
  const [machineStatus, setMachineStatus] = useState(false);
  const [sensorData, setSensorData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/");
          return;
        }

        const sensorResponse = await api.get(
          `/sensordata/sensor-data/${machineId}/current`
        );

        if (
          sensorResponse.data.data &&
          Object.keys(sensorResponse.data.data).length > 0
        ) {
          setSensorData(sensorResponse.data.data);
          setMachineStatus(sensorResponse.data.data.machine_status || false);
        } else {
          setSensorData(null);
        }
        setError(null);
        setLoading(false);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setSensorData(null);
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
    }
  }, [navigate, machineId]);

  const formattedTimestamp =
    sensorData && sensorData.timestamp
      ? sensorData.timestamp.replace("T", " ").slice(0, 19)
      : "No Data Available";

  const handleOpenLocationModal = () => {
    document.getElementById("root").setAttribute("inert", "true");
    setIsLocationModalOpen(true);
  };

  const handleCloseLocationModal = () => {
    document.getElementById("root").removeAttribute("inert");
    setIsLocationModalOpen(false);
  };

  if (loading) return <div className="loading">Loading...</div>;
  if (error) return <div className="error-message">{error}</div>;

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className="modal"
      overlayClassName="overlay"
    >
      <div className="MachineModal">
        <div className="MachineModal-header">
          <h4 className="machine-title">
            Machine Id:{" "}
            {sensorData && sensorData.machine_id
              ? sensorData.machine_id
              : machineId}
          </h4>
          <button className="close-button" onClick={onClose}>
            X
          </button>
        </div>

        <div className="MachineModal-header">
          <div className="timestamp">{formattedTimestamp}</div>
          <div className="Machine-data">
            <div
              className={`machine-status ${machineStatus ? "active" : "inactive"
                }`}
            >
              Machine Status: {machineStatus ? "Active" : "Inactive"}
            </div>
            <button className="location" onClick={handleOpenLocationModal}>
              Location
            </button>
          </div>
        </div>

        <div className="sensor-grid">
          <div className="data-section">
            <div className="sensor-values">
              {sensorData &&
                Object.entries(sensorData).filter(
                  ([key]) =>
                    key !== "id" &&
                    key !== "timestamp" &&
                    key !== "latitude" &&
                    key !== "longitude" &&
                    key !== "machine_id" &&
                    key !== "machine_status"
                ).length > 0 ? (
                Object.entries(sensorData)
                  .filter(
                    ([key]) =>
                      key !== "id" &&
                      key !== "timestamp" &&
                      key !== "latitude" &&
                      key !== "longitude" &&
                      key !== "machine_id" &&
                      key !== "machine_status"
                  )
                  .sort(([keyA], [keyB]) => {
                    const numA = parseInt(keyA.replace(/\D/g, ""), 10);
                    const numB = parseInt(keyB.replace(/\D/g, ""), 10);
                    return numA - numB;
                  })
                  .map(([key, value]) => (
                    <div className="value-item" key={key}>
                      <span className="key">
                        {labels[machineId] && labels[machineId][key]
                          ? labels[machineId][key]
                          : key}
                      </span>
                      <span className="value">{value}</span>
                    </div>
                  ))
              ) : (
                <div className="no-data">No data found</div>
              )}
            </div>
          </div>
        </div>

        {/* <div className="visualization-section">
          <div className="sensor-cards-container">
            {sensorData &&
              Object.entries(sensorData)
                .filter(
                  ([key]) =>
                    key !== "id" &&
                    key !== "timestamp" &&
                    key !== "latitude" &&
                    key !== "longitude" &&
                    key !== "machine_id" &&
                    key !== "machine_status"
                )
                .sort(([keyA], [keyB]) => {
                  const numA = parseInt(keyA.replace(/\D/g, ""), 10);
                  const numB = parseInt(keyB.replace(/\D/g, ""), 10);
                  return numA - numB;
                })
                .map(([key, value]) => {
                  const isActive = parseFloat(value) !== 0;
                  return (
                    <div key={key} className="sensor-card">
                      <div className="sensor-info">
                        <div className="sensor-label">
                          {labels[machineId] && labels[machineId][key]
                            ? labels[machineId][key]
                            : key}
                        </div>
                      </div>
                      <div
                        className={`sensor-status-circle ${isActive ? "active" : "inactive"
                          }`}
                      />
                    </div>
                  );
                })}
          </div>

        </div> */}

        {/* Modal for Map */}

        <Modal
          isOpen={isLocationModalOpen}
          onRequestClose={handleCloseLocationModal}
          className="location-modal"
          overlayClassName="location-overlay"
        >
          <div className="modal-header">
            <h2 className="modal-header-title">Location Map</h2>
            <button className="close-button" onClick={handleCloseLocationModal}>
              X
            </button>
          </div>

          {sensorData && sensorData.latitude && sensorData.longitude ? (
            <MapContainer
              center={[sensorData.latitude, sensorData.longitude]}
              zoom={14}
              style={{ height: "400px", width: "100%" }}
              whenReady={(map) => {
                setTimeout(() => {
                  map.target.invalidateSize();
                }, 300);
              }}
            >
              <TileLayer url="https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}" />
              <Marker position={[sensorData.latitude, sensorData.longitude]}>
                <Popup>Machine Location</Popup>
              </Marker>
            </MapContainer>
          ) : (
            <p>Location data not available</p>
          )}
        </Modal>
      </div>
    </Modal>
  );
};

export default MachineModal;
