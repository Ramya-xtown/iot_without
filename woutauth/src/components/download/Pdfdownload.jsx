// FilteredPDFDownload.jsx
import React, { useState } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "./Pdf.css";


const downloadFilteredDataAsPDF = async ({ limit = 100, offset = 0, filters = {} }) => {
  let allData = [];
  let keepFetching = true;

  while (keepFetching) {
    const res = await axios.get("/machine/machines/data/", {
      params: { limit, offset, ...filters },
      headers: {
        Authorization: `Bearer ${localStorage.getItem("token")}`, // remove if not needed
      },
    });

    const pageData = res.data.data || res.data;
    allData = [...allData, ...pageData];

    if (pageData.length < limit) {
      keepFetching = false;
    } else {
      offset += limit;
    }
  }

  const doc = new jsPDF();
  doc.text("Filtered Machine Data Report", 14, 15);

  const columns = ["ID", "Machine Id", "Date", "Model", "Username", "Quantity"];
  const rows = allData.map((item) => [
    item.id,
    item.machine_id,
    item.date,
    item.model,
    item.user_name,
    item.total_quantity,
  ]);

  autoTable(doc, {
    startY: 20,
    head: [columns],
    body: rows,
    styles: { fontSize: 8 },
    margin: { top: 20 },
  });

  doc.save("filtered_data.pdf");
};

const FilteredPDFDownload = () => {
  const [limit, setLimit] = useState(100);
  const [offset, setOffset] = useState(0);
  const [model, setModel] = useState("");
  const [date, setDate] = useState("");

  const handleDownload = () => {
    downloadFilteredDataAsPDF({
      limit: Number(limit),
      offset: Number(offset),
      filters: {
        ...(model && { model }),
        ...(date && { date }),
      },
    });
  };

  return (
    <div className="download-container">
      <h2 className="title">Download Machine Data</h2>

      <div className="form-group">
        <label>Limit:</label>
        <input
          type="number"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Offset:</label>
        <input
          type="number"
          value={offset}
          onChange={(e) => setOffset(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Model:</label>
        <input
          type="text"
          value={model}
          onChange={(e) => setModel(e.target.value)}
        />
      </div>

      <div className="form-group">
        <label>Date:</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <button className="download-button" onClick={handleDownload}>
        Download PDF
      </button>
    </div>
  );
};

export default FilteredPDFDownload;
