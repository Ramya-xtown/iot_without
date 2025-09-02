import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Report.css";
import api from "../api/Api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Report = () => {
  const navigate = useNavigate();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(5);
  const [totalItems, setTotalItems] = useState(0);
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const [filters, setFilters] = useState({
    sortOrder: "desc",
    machineId: "",
    fromDate: "",
    toDate: "",
  });

  const [machineIds, setMachineIds] = useState([]);
  const [downloadSettings, setDownloadSettings] = useState({
    machineId: "",
    limit: 100,
    offset: 0,
    fromDate: "",
    toDate: "",
  });

  const [showDownloadModal, setShowDownloadModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/");
          return;
        }

        const queryParams = new URLSearchParams({
          limit: itemsPerPage,
          offset: (currentPage - 1) * itemsPerPage,
          page: currentPage,
          order: filters.sortOrder,
        });

        if (filters.machineId) {
          queryParams.set("machine_id", filters.machineId);
        }
        if (filters.fromDate) queryParams.set("from_date", filters.fromDate);
        if (filters.toDate) queryParams.set("to_date", filters.toDate);
        const response = await api.get(
          `/machine/machines/data?${queryParams}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );

        if (!response.data || response.data.data.length === 0) {
          setData([]);
          setTotalItems(0);
        } else {
          setData(response.data.data);
          setTotalItems(response.data.count);
        }

        setLoading(false);
      } catch (err) {
        console.error("Error fetching data:", err);

        if (err.response?.status === 404) {
          setData([]);
          setTotalItems(0);
        } else {
          setError(err.response?.data?.detail || "Failed to fetch data");
          if (
            err.response?.data?.detail === "Invalid or Expired Token" ||
            err.response?.data?.detail ===
              "Token is invalid or does not match user"
          ) {
            navigate("/");
            return;
          }
        }

        setLoading(false);
      }
    };

    fetchData();

    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, [
    itemsPerPage,
    currentPage,
    filters.sortOrder,
    filters.machineId,
    filters.fromDate,
    filters.toDate,
    navigate,
  ]);

  useEffect(() => {
    const fetchMachineIds = async () => {
      try {
        const machineresponse = await api.get("/machine/machines/");
        if (machineresponse.data) {
          setMachineIds(machineresponse.data.machines);
        }
      } catch (error) {
        console.error("Error fetching machine IDs:", error);
      }
    };
    fetchMachineIds();
  }, []);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleDownloadPDF = async () => {
    try {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams({
        limit: downloadSettings.limit,
        offset: downloadSettings.offset,
        from_date: downloadSettings.fromDate,
        to_date: downloadSettings.toDate,
      });

      if (downloadSettings.machineId) {
        params.set("machine_id", downloadSettings.machineId);
      }

      const response = await api.get(`/machine/machines/data?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const pdfData = response.data.data || [];

      const doc = new jsPDF();
      doc.text("Machine Report", 14, 15);

      const tableData = pdfData.map((item, index) => [
        index + 1,
        item.date?.split("T")[0] || "",
        item.machine_id || "",
        item.model || "",
        item.user_name || "",
        item.total_quantity || "",
      ]);

      autoTable(doc, {
        head: [["S.No", "Date", "Machine ID", "Model", "Username", "Quantity"]],
        body: tableData,
        startY: 25,
      });

      const now = new Date();

      const pad = (num) => String(num).padStart(2, "0");

      const dateStr =
        [
          pad(now.getFullYear() % 100),
          pad(now.getMonth() + 1),
          pad(now.getDate()),
        ].join("-") +
        "_" +
        [
          pad(now.getHours()),
          pad(now.getMinutes()),
          pad(now.getSeconds()),
        ].join(":");

      const fileName = downloadSettings.machineId
        ? `MC-${downloadSettings.machineId}-${dateStr}.pdf`
        : `MC-All-${dateStr}.pdf`;

      doc.save(fileName);
    } catch (error) {
      console.error("PDF generation error:", error);
      toast.error("Failed to generate PDF. Please try again.", {
        position: "top-center",
      });
    }
  };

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
    <div className="report">
      <div className="report-head">
        <h4 className="title">Report:</h4>
        <button
          className="download-button"
          onClick={() => setShowDownloadModal(true)}
        >
          Download Report
        </button>
      </div>

      {/* Main Filters */}
      <div className="report-header">
        <form className="report-filter-form">
          <div className="report-filter-group">
            <div className="report-filter-item">
              <label className="report-filter-label">Machine ID</label>
              <select
                name="machineId"
                value={filters.machineId}
                onChange={handleSelectChange}
              >
                <option value="">All Machines</option>
                {machineIds.map((machine) => (
                  <option key={machine.machine_id} value={machine.machine_id}>
                    {machine.machine_id}
                  </option>
                ))}
              </select>
            </div>
            <div className="report-filter-item">
              <label className="report-filter-label">Order by</label>
              <select
                name="sortOrder"
                value={filters.sortOrder}
                onChange={handleFilterChange}
              >
                <option value="desc">Newest</option>
                <option value="asc">Oldest</option>
              </select>
            </div>

            <div className="report-filter-item">
              <label className="report-filter-label">From</label>
              <input
                type="date"
                name="fromDate"
                value={filters.fromDate || ""}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    fromDate: e.target.value,
                  }))
                }
              />
              <label
                className="report-filter-label"
                style={{ marginLeft: "5px" }}
              >
                To
              </label>
              <input
                type="date"
                name="toDate"
                value={filters.toDate || ""}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    toDate: e.target.value,
                  }))
                }
              />
            </div>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="report-table">
        <table>
          <thead>
            <tr>
              <th>S.No</th>
              <th>Date</th>
              <th>Machine Id</th>
              <th>Model</th>
              <th>Username</th>
              <th>Quantity</th>
            </tr>
          </thead>
          <tbody>
            {data.length > 0 ? (
              data.map((item, index) => (
                <tr key={item.id}>
                  <td>{(currentPage - 1) * itemsPerPage + index + 1}</td>
                  <td>{item.date.split("T")[0]}</td>
                  <td>{item.machine_id}</td>
                  <td>{item.model}</td>
                  <td>{item.user_name}</td>
                  <td>{item.total_quantity}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "center" }}>
                  No data available in database
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showDownloadModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <form className="modal-form">
              <h4 className="heading">Download Report as PDF</h4>
              <div className="modal-form-group">
                <div className="modal-form-item">
                  <label>Machine ID</label>
                  <select
                    name="machineId"
                    value={downloadSettings.machineId}
                    onChange={(e) =>
                      setDownloadSettings((prev) => ({
                        ...prev,
                        machineId: e.target.value,
                      }))
                    }
                  >
                    <option value="">All Machines</option>
                    {machineIds.map((machine) => (
                      <option
                        key={machine.machine_id}
                        value={machine.machine_id}
                      >
                        {machine.machine_id}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="modal-form-item">
                  <label className="report-filter-label">From Date</label>
                  <input
                    type="date"
                    name="fromDate"
                    value={downloadSettings.fromDate || ""}
                    onChange={(e) =>
                      setDownloadSettings((prev) => ({
                        ...prev,
                        fromDate: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="modal-form-item">
                  <label className="report-filter-label">To Date</label>
                  <input
                    type="date"
                    name="toDate"
                    value={downloadSettings.toDate || ""}
                    onChange={(e) =>
                      setDownloadSettings((prev) => ({
                        ...prev,
                        toDate: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="modal-form-item">
                  <label>Limit</label>
                  <input
                    type="number"
                    value={downloadSettings.limit}
                    onChange={(e) =>
                      setDownloadSettings((prev) => ({
                        ...prev,
                        limit: Number(e.target.value),
                      }))
                    }
                  />
                </div>

                <div className="modal-form-item">
                  <label>Offset</label>
                  <input
                    type="number"
                    value={downloadSettings.offset}
                    onChange={(e) =>
                      setDownloadSettings((prev) => ({
                        ...prev,
                        offset: Number(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="download-btn"
                  onClick={() => {
                    handleDownloadPDF();
                    setShowDownloadModal(false);
                  }}
                >
                  Download PDF
                </button>
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowDownloadModal(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Pagination */}
      <div className="pagination">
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
            <option value={50}>50</option>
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
      <ToastContainer />
    </div>
  );
};

export default Report;
