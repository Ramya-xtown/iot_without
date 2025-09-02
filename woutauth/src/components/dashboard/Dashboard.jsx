
// import { useState, useEffect, useMemo } from "react";
// import { Line } from "react-chartjs-2";
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   LineElement,
//   PointElement,
//   Title,
//   Tooltip,
//   Legend,
// } from "chart.js";
// import api from "../api/Api";
// import "./Dashboard.css";
// import { useNavigate } from "react-router-dom";

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   LineElement,
//   PointElement,
//   Title,
//   Tooltip,
//   Legend
// );

// const Dashboard = () => {
//   const navigate = useNavigate();
//   const [machines, setMachines] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [data, setData] = useState([]);
//   const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

//   const yearOptions = useMemo(() => {
//     const current = new Date().getFullYear();
//     return Array.from({ length: 5 }, (_, i) => current - i);
//   }, []);

//   const months = useMemo(
//     () =>
//       Array.from({ length: 12 }, (_, i) => {
//         const m = (i + 1).toString().padStart(2, "0");
//         return `${selectedYear}-${m}`;
//       }),
//     [selectedYear]
//   );

//   const [selectedMonth, setSelectedMonth] = useState(() => {
//     const y = new Date().getFullYear();
//     const m = (new Date().getMonth() + 1).toString().padStart(2, "0");
//     return `${y}-${m}`;
//   });

//   useEffect(() => {
//     const m = (new Date().getMonth() + 1).toString().padStart(2, "0");
//     setSelectedMonth(`${selectedYear}-${m}`);
//   }, [selectedYear]);

//   const currentTime = new Date().toLocaleString();

//   useEffect(() => {
//     const fetchMachines = async () => {
//       try {
//         // const token = localStorage.getItem("token");
//         // if (!token) {
//         //   navigate("/");
//         //   return;
//         // }

//         const response = await api.get("/machine/machines/", {
//           // headers: {
//           //   token: `Bearer ${localStorage.getItem("token")}`,
//           // },
//         });
//         setMachines(response.data.machines || []);
//         setError(null);

//         try {
//           const machineresponse = await api.get("/machine/machines/data/live/latest", {
//             params: { machine_id },
//           });
//           setData(machineresponse.data.data || []);
//         } catch (err) {
//           if (err.response?.status === 404) {
//             console.warn("data not found. Displaying machines only.");
//             setData([]);
//           } else {
//             throw err;
//           }
//         }
//       } catch (err) {
//         console.error("Error fetching machines:", err);
//         setError("Failed to fetch data");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchMachines();
//     const interval = setInterval(fetchMachines, 3000);
//     return () => clearInterval(interval);
//   }, [navigate]);

//   const generateColor = (index) => {
//     const hue = (index * 137) % 360;
//     return `hsl(${hue}, 70%, 50%)`;
//   };

//   const chartData = useMemo(() => {
//     if (!selectedMonth) return { labels: [], datasets: [] };

//     const [year, month] = selectedMonth.split("-").map(Number);
//     const isCurrentMonth =
//       year === new Date().getFullYear() &&
//       month === new Date().getMonth() + 1;

//     const daysInMonth = new Date(year, month, 0).getDate();
//     const today = new Date().getDate();
//     const days = Array.from(
//       { length: isCurrentMonth ? today : daysInMonth },
//       (_, i) => i + 1
//     );

//     const filtered = (data || []).filter(
//       (d) => typeof d?.date === "string" && d.date.startsWith(selectedMonth)
//     );

//     const machineIds = Array.from(
//       new Set(filtered.map((d) => d.machine_id))
//     ).sort();

//     const datasets = machineIds.map((mid, idx) => ({
//       label: mid,
//       data: days.map((day) => {
//         const rec = filtered.find(
//           (d) =>
//             d.machine_id === mid &&
//             typeof d?.date === "string" &&
//             Number(d.date.slice(8, 10)) === day
//         );
//         return rec ? rec.total_quantity ?? rec.totalcount : 0;
//       }),
//       borderColor: generateColor(idx),
//       backgroundColor: generateColor(idx) + "50",
//       fill: false,
//       pointRadius: 3,
//       tension: 0.3,
//     }));

//     return { labels: days, datasets };
//   }, [data, selectedMonth]);

//   const chartOptions = {
//     responsive: true,
//     maintainAspectRatio: true,
//     plugins: {
//       legend: {
//         position: "right",
//         labels: { boxWidth: 20, boxHeight: 20, usePointStyle: true },
//       },
//     },
//     scales: {
//       x: { title: { display: true, text: "Day of Month" } },
//       y: { title: { display: true, text: "Total Quantity" } },
//     },
//   };

//   if (loading) {
//     return (
//       <div className="loading-container">
//         <div className="spinner"></div>
//         <p>Loading machine data...</p>
//       </div>
//     );
//   }
//   if (error) return <div className="error-message">{error}</div>;

//   return (
//     <div className="dashboard">
//       <div className="dashboard-header">
//         <h4 className="title">Dashboard</h4>
//         <h5 className="date">{currentTime.replace(",", "").slice(0, 22)}</h5>
//       </div>

//       {/* Machine Details */}
//       <div className="machine-grid">
//         {machines.length > 0 ? (
//           machines.map((machine) => {
//             const machineDetail = data.find(
//               (d) => d.machine_id === machine.machine_id
//             );

//             return (
//               <div key={machine.id} className="machine-detail-card">
//                 {/* Machine Header */}
//                 <div className="machine-header">
//                   <h3>Machine Id: {machine.machine_id}</h3>
//                   <div className="header-info">
//                     <span>Username: {machineDetail?.user_name || "N/A"}</span>
//                     <span>Model: {machineDetail?.model || "N/A"}</span>
//                     <span>Time: {machineDetail?.current_timestamp || "N/A"}</span>
//                     <span
//                       className={`camera-status ${machineDetail?.cam_status ? "active" : "inactive"
//                         }`}
//                     >
//                       Camera Status: {machineDetail?.cam_status ? "Active" : "Inactive"}
//                     </span>
//                   </div>
//                 </div>

//                 {/* Status Sections */}
//                 <div className="status-grid">
//                   {/* Input Status */}
//                   <div className="status-section">
//                     <h4>Input Status</h4>
//                     {Array.from({ length: 8 }, (_, i) => {
//                       const key = `v${i + 1}`;
//                       return (
//                         <div key={key} className="status-item">
//                           <span>{key.toUpperCase()}</span>
//                           <span
//                             className={`status-dot ${machineDetail?.[key] ? "green" : "red"
//                               }`}
//                           ></span>
//                         </div>
//                       );
//                     })}
//                   </div>

//                   {/* Output Status */}
//                   <div className="status-section">
//                     <h4>Output Status</h4>
//                     {Array.from({ length: 7 }, (_, i) => {
//                       const key = `v${i + 9}`;
//                       return (
//                         <div key={key} className="status-item">
//                           <span>{key.toUpperCase()}</span>
//                           <span
//                             className={`status-dot ${machineDetail?.[key] ? "green" : "red"
//                               }`}
//                           ></span>
//                         </div>
//                       );
//                     })}
//                   </div>
//                   <div className="image-card">
//                     <h4>Image</h4>
//                     {machineDetail?.image ? (
//                       <img
//                         src={`data:image/jpeg;base64,${machineDetail.image}`}
//                         alt="Machine"
//                         style={{
//                           width: "100%",
//                           height: "auto",
//                           borderRadius: "8px",
//                           objectFit: "cover",
//                         }}
//                       />
//                     ) : (
//                       <p>No image available</p>
//                     )}


//                     {/* Total Quantity */}
//                     <div className="total-quantity-card">
//                       <h4>Total Quantity</h4>
//                       <p>{machineDetail?.total_quantity ?? 0}</p>
//                       <div className="rejected-quantity-card">
//                         <h4>Rejected Quantity</h4>
//                         <p>{machineDetail?.rejected_quantity ?? 0}</p>
//                       </div>
//                     </div>
//                   </div>


//                 </div>
//               </div>
//             );
//           })
//         ) : (
//           <p>No machines available.</p>
//         )}
//       </div>

//       {/* Chart Section */}
//       <div className="graph">
//         <div className="line-chart-container">
//           {months.length > 0 && (
//             <div className="chart-filter">
//               <select
//                 value={selectedYear}
//                 onChange={(e) => setSelectedYear(parseInt(e.target.value))}
//               >
//                 {yearOptions.map((y) => (
//                   <option key={y} value={y}>
//                     {y}
//                   </option>
//                 ))}
//               </select>

//               <select
//                 value={selectedMonth}
//                 onChange={(e) => setSelectedMonth(e.target.value)}
//               >
//                 {months.map((m) => (
//                   <option key={m} value={m}>
//                     {new Date(m + "-01").toLocaleString("default", {
//                       month: "long",
//                     })}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           )}
//           {chartData.datasets.length > 0 ? (
//             <Line data={chartData} options={chartOptions} />
//           ) : (
//             <p className="no-data">No data available for this month.</p>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;

//-------------------//-------------//


// import { useState, useEffect, useMemo } from "react";
// import { useLabels } from "../context/LableContext";
// import { Line } from "react-chartjs-2";
// import {
//   Chart as ChartJS,
//   CategoryScale,
//   LinearScale,
//   LineElement,
//   PointElement,
//   Title,
//   Tooltip,
//   Legend,
// } from "chart.js";
// import api from "../api/Api";
// import "./Dashboard.css";
// import { useNavigate } from "react-router-dom";
// import { Tag } from 'antd';

// ChartJS.register(
//   CategoryScale,
//   LinearScale,
//   LineElement,
//   PointElement,
//   Title,
//   Tooltip,
//   Legend
// );

// const Dashboard = () => {
//   const navigate = useNavigate();
//   const { labels } = useLabels();
//   const [machines, setMachines] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [data, setData] = useState([]);
//   const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

//   const yearOptions = useMemo(() => {
//     const current = new Date().getFullYear();
//     return Array.from({ length: 5 }, (_, i) => current - i);
//   }, []);

//   const months = useMemo(
//     () =>
//       Array.from({ length: 12 }, (_, i) => {
//         const m = (i + 1).toString().padStart(2, "0");
//         return `${selectedYear}-${m}`;
//       }),
//     [selectedYear]
//   );

//   const [selectedMonth, setSelectedMonth] = useState(() => {
//     const y = new Date().getFullYear();
//     const m = (new Date().getMonth() + 1).toString().padStart(2, "0");
//     return `${y}-${m}`;
//   });

//   useEffect(() => {
//     const m = (new Date().getMonth() + 1).toString().padStart(2, "0");
//     setSelectedMonth(`${selectedYear}-${m}`);
//   }, [selectedYear]);

//   const currentTime = new Date().toLocaleString();

//   useEffect(() => {
//     const fetchMachines = async () => {
//       try {
//         const response = await api.get("/machine/machines/");
//         const machineList = response.data.machines || [];
//         setError(null);


//         const liveDataPromises = machineList.map((machine) =>
//           api
//             .get("/machine/machines/data/live/latest/", 
//               {
//               params: { machine_id: machine.machine_id },}
//             )
//             .then((r) => {
//               // If API gives live data, return it
//               if (r.data?.latest_live_data) {
//                 return {
//                   ...r.data.latest_live_data,
//                   machine_id: machine.machine_id,
//                 };
//               }
//               return null;
//             })
//             .catch(() => null)
//         );

//         const liveResults = await Promise.all(liveDataPromises);


//         const combinedData = liveResults.filter(Boolean);
//         setMachines(combinedData.map((d) => ({ machine_id: d.machine_id })));
//         setData(combinedData);

//       } catch (err) {
//         console.error("Error fetching machines:", err);
//         setError("Failed to fetch data");
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchMachines();
//     const interval = setInterval(fetchMachines, 3000);
//     return () => clearInterval(interval);
//   }, [navigate]);


//   const generateColor = (index) => {
//     const hue = (index * 137) % 360;
//     return `hsl(${hue}, 70%, 50%)`;
//   };

//   const chartData = useMemo(() => {
//     if (!selectedMonth) return { labels: [], datasets: [] };

//     const [year, month] = selectedMonth.split("-").map(Number);
//     const isCurrentMonth =
//       year === new Date().getFullYear() &&
//       month === new Date().getMonth() + 1;

//     const daysInMonth = new Date(year, month, 0).getDate();
//     const today = new Date().getDate();
//     const days = Array.from(
//       { length: isCurrentMonth ? today : daysInMonth },
//       (_, i) => i + 1
//     );

//     const filtered = (data || []).filter(
//       (d) => typeof d?.date === "string" && d.date.startsWith(selectedMonth)
//     );

//     const machineIds = Array.from(
//       new Set(filtered.map((d) => d.machine_id))
//     ).sort();

//     const datasets = machineIds.map((mid, idx) => ({
//       label: mid,
//       data: days.map((day) => {
//         const rec = filtered.find(
//           (d) =>
//             d.machine_id === mid &&
//             typeof d?.date === "string" &&
//             Number(d.date.slice(8, 10)) === day
//         );
//         return rec ? rec.total_quantity ?? rec.totalcount : 0;
//       }),
//       borderColor: generateColor(idx),
//       backgroundColor: generateColor(idx) + "50",
//       fill: false,
//       pointRadius: 3,
//       tension: 0.3,
//     }));

//     return { labels: days, datasets };
//   }, [data, selectedMonth]);



//   const chartOptions = {
//     responsive: true,
//     maintainAspectRatio: true,
//     plugins: {
//       legend: {
//         position: "right",
//         labels: { boxWidth: 20, boxHeight: 20, usePointStyle: true },
//       },
//     },
//     scales: {
//       x: { title: { display: true, text: "Day of Month" } },
//       y: { title: { display: true, text: "Total Quantity" } },
//     },
//   };

//   if (loading) {
//     return (
//       <div className="loading-container">
//         <div className="spinner"></div>
//         <p>Loading machine data...</p>
//       </div>
//     );
//   }
//   if (error) return <div className="error-message">{error}</div>;

//   return (
//     <div className="dashboard">
//       <div className="dashboard-header">
//         <h4 className="title">Dashboard</h4>
//         <h5 className="date">{currentTime.replace(",", "").slice(0, 22)}</h5>
//       </div>

//       {/* Machine Details */}
//       <div className="machine-grid">
//         {machines.length > 0 ? (
//           machines.map((machine) => {
//             const machineDetail = data.find(
//               (d) => d.machine_id === machine.machine_id
//             );



//             return (
//               <div key={machine.machine_id} className="machine-detail-card">
//                 {/* Machine Header */}
//                 <div className="machine-header">
//                   <h3>Machine Id: {machine.machine_id}</h3>
//                   <div className="header-info">
//                     <span>Username: {machineDetail?.user_name || "N/A"}</span>
//                     <span>Model: {machineDetail?.model || "N/A"}</span>
//                     <Tag
//                       // className="camera-status"
//                       color={machineDetail?.cam_status ? "green" : "red"}>
//                       Camera Status: {machineDetail?.cam_status ? "Active" : "Inactive"}
//                     </Tag>
//                     <span className="camera-read-value">
//                       Camera Read Value: {machineDetail?.camera_read_value ?? "N/A"}
//                     </span>

//                   </div>
//                 </div>

//                 {/* Status Sections */}
//                 <div className="status-grid">
//                   {/* Input Status */}

//                   <div className="status-section">
//                     <h4>Input Status</h4>
//                     {Object.keys(machineDetail.sensors || {})
//                       .filter((key) => key.startsWith("v") && Number(key.slice(1)) <= 8)
//                       .map((key) => (
//                         <div key={key} className="status-item">
//                           <span>
//                             {labels[machineDetail?.machine_id]?.[key] || key.toUpperCase()}
//                           </span>
//                           <span
//                             className={`status-dot ${machineDetail.sensors?.[key] ? "green" : "red"}`}
//                           ></span>
//                         </div>
//                       ))}
//                   </div>


//                   {/* Output Status */}
//                   <div className="status-section">
//                     <h4>Output Status</h4>
//                     {Object.keys(machineDetail.sensors || {})
//                       .filter(
//                         (key) => key.startsWith("v") && Number(key.slice(1)) >= 9 // v9–v15
//                       )
//                       .map((key) => (
//                         <div key={key} className="status-item">
//                           <span>{key.toUpperCase()}</span>
//                           <span
//                             className={`status-dot ${machineDetail.sensors?.[key] ? "green" : "red"
//                               }`}
//                           ></span>
//                         </div>
//                       ))}
//                   </div>

//                   {/* Image */}
//                   <div className="image-card">
//                     <h4>Image</h4>
//                     {machineDetail?.image_base64 ? (
//                       <img
//                         src={`data:image/jpeg;base64,${machineDetail.image_base64}`}
//                         alt="Machine"
//                         style={{
//                           width: "90%",
//                           height: "auto",
//                           marginTop: "6px",
//                           borderRadius: "8px",
//                           objectFit: "cover",
//                         }}
//                       />
//                     ) : (
//                       <p>No image available</p>
//                     )}

//                     {/* Total Quantity */}
//                     <div className="total-quantity-card">
//                       <h4>Total Quantity</h4>
//                       <p>{machineDetail?.total_quantity ?? 0}</p>
//                       <div className="rejected-quantity-card">
//                         <h4>Rejected Quantity</h4>
//                         <p>{machineDetail?.rejected_quantity ?? 0}</p>
//                       </div>
//                     </div>
//                   </div>
//                 </div>

//               </div>
//             );
//           })
//         ) : (
//           <p>No machines available.</p>
//         )}
//       </div>

//       {/* Chart Section */}
//       <div className="graph">
//         <div className="line-chart-container">
//           {months.length > 0 && (
//             <div className="chart-filter">
//               <select
//                 value={selectedYear}
//                 onChange={(e) => setSelectedYear(parseInt(e.target.value))}
//               >
//                 {yearOptions.map((y) => (
//                   <option key={y} value={y}>
//                     {y}
//                   </option>
//                 ))}
//               </select>

//               <select
//                 value={selectedMonth}
//                 onChange={(e) => setSelectedMonth(e.target.value)}
//               >
//                 {months.map((m) => (
//                   <option key={m} value={m}>
//                     {new Date(m + "-01").toLocaleString("default", {
//                       month: "long",
//                     })}
//                   </option>
//                 ))}
//               </select>
//             </div>
//           )}
//           {chartData.datasets.length > 0 ? (
//             <Line data={chartData} options={chartOptions} />
//           ) : (
//             <p className="no-data">No data available for this month.</p>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default Dashboard;
//-------------------//-------------//



import { useState, useEffect, useMemo } from "react";
import { useLabels } from "../context/LableContext";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import api from "../api/Api";
import "./Dashboard.css";
import { useNavigate } from "react-router-dom";
import { Tag } from "antd";

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

const Dashboard = () => {
  const navigate = useNavigate();
  const { labels } = useLabels();
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [data, setData] = useState([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const yearOptions = useMemo(() => {
    const current = new Date().getFullYear();
    return Array.from({ length: 5 }, (_, i) => current - i);
  }, []);

  const months = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => {
        const m = (i + 1).toString().padStart(2, "0");
        return `${selectedYear}-${m}`;
      }),
    [selectedYear]
  );

  const [selectedMonth, setSelectedMonth] = useState(() => {
    const y = new Date().getFullYear();
    const m = (new Date().getMonth() + 1).toString().padStart(2, "0");
    return `${y}-${m}`;
  });

  useEffect(() => {
    const m = (new Date().getMonth() + 1).toString().padStart(2, "0");
    setSelectedMonth(`${selectedYear}-${m}`);
  }, [selectedYear]);

  const currentTime = new Date().toLocaleString();

  useEffect(() => {
    const fetchMachines = async () => {
      try {
        const response = await api.get("/machine/machines/data/live/latest/");
        const machineList = response.data?.all_machines || [];

        const liveResults = machineList
          .map((entry) => {
            if (entry.latest_live_data) {
              return {
                ...entry.latest_live_data,
                machine_id: entry.machine_id,
              };
            }
            return null;
          })
          .filter(Boolean);

        setError(null);
        setMachines(liveResults.map((d) => ({ machine_id: d.machine_id })));
        setData(liveResults);
      } catch (err) {
        console.error("Error fetching machines:", err);
        setError("Failed to fetch data");
      } finally {
        setLoading(false);
      }
    };

    fetchMachines();
    const interval = setInterval(fetchMachines, 3000);
    return () => clearInterval(interval);
  }, [navigate]);

  const generateColor = (index) => {
    const hue = (index * 137) % 360;
    return `hsl(${hue}, 70%, 50%)`;
  };

  const chartData = useMemo(() => {
    if (!selectedMonth) return { labels: [], datasets: [] };

    const [year, month] = selectedMonth.split("-").map(Number);
    const isCurrentMonth =
      year === new Date().getFullYear() &&
      month === new Date().getMonth() + 1;

    const daysInMonth = new Date(year, month, 0).getDate();
    const today = new Date().getDate();
    const days = Array.from(
      { length: isCurrentMonth ? today : daysInMonth },
      (_, i) => i + 1
    );

    const filtered = (data || []).filter(
      (d) => typeof d?.date === "string" && d.date.startsWith(selectedMonth)
    );

    const machineIds = Array.from(
      new Set(filtered.map((d) => d.machine_id))
    ).sort();

    const datasets = machineIds.map((mid, idx) => ({
      label: mid,
      data: days.map((day) => {
        const rec = filtered.find(
          (d) =>
            d.machine_id === mid &&
            typeof d?.date === "string" &&
            Number(d.date.slice(8, 10)) === day
        );
        return rec ? rec.total_quantity ?? rec.totalcount : 0;
      }),
      borderColor: generateColor(idx),
      backgroundColor: generateColor(idx) + "50",
      fill: false,
      pointRadius: 3,
      tension: 0.3,
    }));

    return { labels: days, datasets };
  }, [data, selectedMonth]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: "right",
        labels: { boxWidth: 20, boxHeight: 20, usePointStyle: true },
      },
    },
    scales: {
      x: { title: { display: true, text: "Day of Month" } },
      y: { title: { display: true, text: "Total Quantity" } },
    },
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
    <div className="dashboard">
      <div className="dashboard-header">
        <h4 className="title">Dashboard</h4>
        <h5 className="date">{currentTime.replace(",", "").slice(0, 22)}</h5>
      </div>

      {/* Machine Details */}
      <div className="machine-grid">
        {machines.length > 0 ? (
          machines.map((machine) => {
            const machineDetail = data.find(
              (d) => d.machine_id === machine.machine_id
            );

            return (
              <div key={machine.   machine_id} className="machine-detail-card">
                {/* Machine Header */}
                <div className="machine-header">
                  <h3>Machine Id: {machine.machine_id}</h3>
                  <div className="header-info">
                    <span>Username: {machineDetail?.user_name || "N/A"}</span>
                    <span>Model: {machineDetail?.model || "N/A"}</span>
                    <Tag
                      color={machineDetail?.cam_status ? "green" : "red"}
                    >
                      Camera Status: {machineDetail?.cam_status ? "Active" : "Inactive"}
                    </Tag>
                    <span className="camera-read-value">
                      Camera Read Value: {machineDetail?.camera_read_value ?? "N/A"}
                    </span>
                  </div>
                </div>

                {/* Status Sections */}
                <div className="status-grid">
                  {/* Input Status */}
                  <div className="status-section">
                    <h4>Input Status</h4>
                    {Object.keys(machineDetail.sensors || {})
                      .slice(0, 8)
                      .map((key) => (
                        <div key={key} className="status-item">
                          <span>
                            {labels[machineDetail?.machine_id]?.[key] || key.toUpperCase()}
                          </span>
                          <span
                            className={`status-dot ${machineDetail.sensors?.[key] ? "green" : "red"}`}
                          ></span>
                        </div>
                      ))}
                  </div>

                  {/* Output Status */}
                  <div className="status-section">
                    <h4>Output Status</h4>
                    {Object.keys(machineDetail.sensors || {})
                      .slice(8)
                      .map((key) => (
                        <div key={key} className="status-item">
                          <span>
                            {labels[machineDetail?.machine_id]?.[key] || key.toUpperCase()}
                          </span>
                          <span
                            className={`status-dot ${machineDetail.sensors?.[key] ? "green" : "red"}`}
                          ></span>
                        </div>
                      ))}
                  </div>


                  {/* Image */}
                  <div className="image-card">
                    <h4>Image</h4>
                    {machineDetail?.image_base64 ? (
                      <img
                        src={`data:image/jpeg;base64,${machineDetail.image_base64}`}
                        alt="Machine"
                        style={{
                          width: "90%",
                          height: "auto",
                          marginTop: "6px",
                          borderRadius: "8px",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      <p>No image available</p>
                    )}

                    {/* Total Quantity */}
                    <div className="total-quantity-card">
                      <h4>Total Quantity</h4>
                      <p>{machineDetail?.total_quantity ?? 0}</p>
                      <div className="rejected-quantity-card">
                        <h4>Rejected Quantity</h4>
                        <p>{machineDetail?.rejected_quantity ?? 0}</p>
                      </div>

                    </div>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <p>No machines available.</p>
        )}
      </div>

      {/* Chart Section */}
      <div className="graph">
        <div className="line-chart-container">
          {months.length > 0 && (
            <div className="chart-filter">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>

              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              >
                {months.map((m) => (
                  <option key={m} value={m}>
                    {new Date(m + "-01").toLocaleString("default", {
                      month: "long",
                    })}
                  </option>
                ))}
              </select>
            </div>
          )}
          {chartData.datasets.length > 0 ? (
            <Line data={chartData} options={chartOptions} />
          ) : (
            <p className="no-data">No data available for this month.</p>
          )}
        </div>
      </div>
    </div >
  );
};

export default Dashboard;
