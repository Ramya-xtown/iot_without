// import React, { useState, useEffect } from "react";
// import { useLabels, } from "../context/LableContext";
// import api from "../api/Api";
// import "./Template.css";
// import { toast, ToastContainer } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const MachineSensorLabelEditor = () => {
//   const { labels, updateLabel } = useLabels();
//   const [machines, setMachines] = useState([]);
//   const [MachineId, setMachineId] = useState("");
//   const [updatedLabels, setUpdatedLabels] = useState({});

//   useEffect(() => {
//     const fetchMachines = async () => {
//       try {
//         const response = await api.get("/machine/machines/");
//         setMachines(response.data.machines || []);
//       } catch (error) {
//         console.error("Error fetching machines:", error);
//       }
//     };
//     fetchMachines();
//   }, []);

//   useEffect(() => {
//     if (MachineId) {
//       setUpdatedLabels({});
//       const fetchLabels = async () => {
//         try {
//           let templateData = {};
//           try {
//             const templateRes = await api.get(`/machine/template`, {
//               params: { machine_id: MachineId },
//             });

//             templateData = templateRes.data || {};
//           } catch (err) {
//             console.warn("No template data found:", err);
//           }


//           let liveData = {};
//           try {
//             const liveRes = await api.get(
//               "/machine/machines/data/live/latest/",
//               { params: { machine_id: MachineId } }
//             );
//             liveData = liveRes.data.latest_live_data || {};
//           } catch (err) {
//             console.warn("No live data found for this machine:", err?.response?.data);
//           }

//           const sourceData = Object.keys(templateData).length ? templateData : liveData;

//           const sensorKeys = Object.keys(sourceData).filter((key) => key.startsWith("v"));


//           const initialLabels = sensorKeys.reduce((acc, key) => {
//             acc[key] = labels[MachineId]?.[key] || key;
//             return acc;
//           }, {});

//           setUpdatedLabels(initialLabels);
//         } catch (error) {
//           console.error("Error fetching labels:", error);
//           setUpdatedLabels({});
//         }
//       };
//       fetchLabels();
//     } else {
//       setUpdatedLabels({});
//     }
//   }, [MachineId, labels]);

//   const handleLabelChange = (key, value) => {
//     setUpdatedLabels((prev) => ({
//       ...prev,
//       [key]: value,
//     }));
//   };

//   // const handleSave = async () => {
//   //   if (!MachineId) {
//   //     toast.error("Please select a machine first", { position: "top-center" });
//   //     return;
//   //   }

//   //   const originalLabels = labels[MachineId] || {};
//   //   const isChanged = Object.keys(updatedLabels).some(
//   //     (key) => updatedLabels[key] !== originalLabels[key]
//   //   );

//   //   if (!isChanged) {
//   //     toast.info("No changes detected.", { position: "top-center" });
//   //     return;
//   //   }

//   //   const payload = {};
//   //   Object.keys(updatedLabels).forEach((key) => {
//   //     if (key.startsWith("v")) {
//   //       const number = key.replace("v", "");
//   //       payload[`variable${number}`] = updatedLabels[key];
//   //     }
//   //   });
//   //   console.log("   Payload to be sent:", payload);



//   //   try {
//   //     await api.patch(`/machine/template`, payload, {

//   //     });

//   //     toast.success("Labels updated successfully!", { position: "top-center" });
//   //   } catch (error) {
//   //     console.error("Error updating labels:", error);
//   //     toast.error("Failed to update labels. Please try again.", {
//   //       position: "top-center",
//   //     });
//   //   }
//   // };

//   const handleSave = async () => {
//     if (!MachineId) {
//       toast.error("Please select a machine first", { position: "top-center" });
//       return;
//     }

//     const originalLabels = labels[MachineId] || {};
//     const isChanged = Object.keys(updatedLabels).some(
//       (key) => updatedLabels[key] !== originalLabels[key]
//     );

//     if (!isChanged) {
//       toast.info("No changes detected.", { position: "top-center" });
//       return;
//     }

//     const payload = {};
//     Object.keys(updatedLabels).forEach((key) => {
//       if (key.startsWith("v")) {
//         const number = key.replace("v", "");
//         payload[`variable${number}`] = updatedLabels[key];
//       }
//     });

//     console.log("Machine Id", MachineId);

//       try {
//         await api.patch(`/machine/template/${MachineId}`, payload);

//         toast.success("Labels updated successfully!", { position: "top-center" });
//       } catch (error) {
//       console.error("Error updating labels:", error);
//       toast.error("Failed to update labels. Please try again.", {
//         position: "top-center",
//       });
//     }
//   };

//   return (
//     <div className="template-label-editor">
//       <h2 className="head">Update IO Data Label</h2>

//       <div className="template-group">
//         <label>Select Machine ID:</label>
//         <select
//           value={MachineId}
//           onChange={(e) => setMachineId(e.target.value)}
//         >
//           <option value="">-- Select Machine --</option>
//           {machines.map((machine) => (
//             <option key={machine.id} value={machine.machine_id}>
//               {machine.machine_id}
//             </option>
//           ))}
//         </select>
//       </div>

//       {MachineId && (
//         <div className="template-cards-container">
//           <h2 className="sensor-title">IO Labels</h2>
//           {Object.keys(updatedLabels).length > 0 ? (
//             <>
//               <div className="template-cards">
//                 {Object.keys(updatedLabels)
//                   .sort((a, b) => {
//                     const numA = parseInt(a.slice(1), 10);
//                     const numB = parseInt(b.slice(1), 10);
//                     return numA - numB;
//                   })
//                   .map((key) => (
//                     <div className="template-card" key={key}>
//                       <div className="template-card-header">
//                         <h2 className="card-head">{key}</h2>
//                       </div>
//                       <div className="template-card-body">
//                         <input
//                           type="text"
//                           value={updatedLabels[key]}
//                           onChange={(e) =>
//                             handleLabelChange(key, e.target.value)
//                           }
//                         />
//                       </div>
//                     </div>
//                   ))}
//               </div>
//               <div className="template-cards-save">
//                 <button onClick={handleSave}>Save All</button>
//               </div>
//             </>
//           ) : (
//             <p className="empty-data">No sensor data found for this machine.</p>
//           )}
//         </div>
//       )}

//       <ToastContainer />
//     </div>
//   );
// };

// export default MachineSensorLabelEditor;




import React, { useState, useEffect } from "react";
import { useLabels } from "../context/LableContext";
import api from "../api/Api";
import "./Template.css";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const MachineSensorLabelEditor = () => {
  const { labels } = useLabels();
  const [machines, setMachines] = useState([]);
  const [MachineId, setMachineId] = useState("");
  const [updatedLabels, setUpdatedLabels] = useState({});

  useEffect(() => {
    const fetchMachines = async () => {
      try {
        const response = await api.get("/machine/machines/");
        setMachines(response.data.machines || []);
      } catch (error) {
        console.error("Error fetching machines:", error);
      }
    };
    fetchMachines();
  }, []);

  useEffect(() => {
    if (MachineId) {
      setUpdatedLabels({});
      const fetchLabels = async () => {
        try {
          let templateData = {};
          try {
            const templateRes = await api.get(`/machine/template`, {
              params: { machine_id: MachineId },
            });
            templateData = templateRes.data || {};
          } catch (err) {
            console.warn("No template data found:", err);
          }

          const keysToMap = Object.keys(templateData).filter(
            (key) => key !== "id" && key !== "machine_id"
          );

          const initialLabels = keysToMap.reduce((acc, key) => {
            acc[key] = templateData[key] || "";
            return acc;
          }, {});

          setUpdatedLabels(initialLabels);
        } catch (error) {
          console.error("Error fetching labels:", error);
          setUpdatedLabels({});
        }
      };
      fetchLabels();
    } else {
      setUpdatedLabels({});
    }
  }, [MachineId]);

  const handleLabelChange = (key, value) => {
    setUpdatedLabels((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    if (!MachineId) {
      toast.error("Please select a machine first", { position: "top-center" });
      return;
    }

    if (Object.keys(updatedLabels).length === 0) {
      toast.info("No labels to update.", { position: "top-center" });
      return;
    }

    try {
      await api.patch(`/machine/template/${MachineId}`, updatedLabels);
      toast.success("Labels updated successfully!", { position: "top-center" });
    } catch (error) {
      console.error("Error updating labels:", error);
      toast.error("Failed to update labels. Please try again.", {
        position: "top-center",
      });
    }
  };

  return (
    <div className="template-label-editor">
      <h2 className="head">Update IO Data Label</h2>

      <div className="template-group">
        <label>Select Machine ID:</label>
        <select
          value={MachineId}
          onChange={(e) => setMachineId(e.target.value)}
        >
          <option value="">-- Select Machine --</option>
          {machines.map((machine) => (
            <option key={machine.id} value={machine.machine_id}>
              {machine.machine_id}
            </option>
          ))}
        </select>
      </div>

      {MachineId && (
        <div className="template-cards-container">
          <h2 className="sensor-title">IO Labels</h2>
          {Object.keys(updatedLabels).length > 0 ? (
            <>
              <div className="template-cards">
                {Object.keys(updatedLabels)
                  .sort((a, b) => {
                    const numA = parseInt(a.match(/\d+/)?.[0] || 0, 10);
                    const numB = parseInt(b.match(/\d+/)?.[0] || 0, 10);
                    return numA - numB;
                  })
                  .map((key) => (
                    <div className="template-card" key={key}>
                      <div className="template-card-header">
                        <h2 className="card-head">{key}</h2>
                      </div>
                      <div className="template-card-body">
                        <input
                          type="text"
                          value={updatedLabels[key]}
                          onChange={(e) =>
                            handleLabelChange(key, e.target.value)
                          }
                        />
                      </div>
                    </div>
                  ))}
              </div>
              <div className="template-cards-save">
                <button onClick={handleSave}>Save All</button>
              </div>
            </>
          ) : (
            <p className="empty-data">No sensor data found for this machine.</p>
          )}
        </div>
      )}

      <ToastContainer />
    </div>
  );
};

export default MachineSensorLabelEditor;