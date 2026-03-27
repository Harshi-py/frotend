import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Dashboard = ({ setIsAuthenticated }) => {
  const navigate = useNavigate();

  const [wifiFile, setWifiFile] = useState(null);
  const [mappingFile, setMappingFile] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");

  // 🔥 Logout
  const handleLogout = () => {
    setIsAuthenticated(false);
    navigate("/login");
  };

  // 🔥 CSV PARSER
  const parseCSV = (text) => {
    const rows = text.split(/\r?\n/).filter((row) => row.trim() !== "");
    const headers = rows[0].split(",").map((h) => h.trim());

    return rows.slice(1).map((row) => {
      const values = row.split(",");
      let obj = {};

      headers.forEach((header, index) => {
        obj[header] = values[index] ? values[index].trim() : "";
      });

      return obj;
    });
  };

  // 🔥 NORMALIZE (USED EVERYWHERE)
  const normalize = (val) =>
    val?.toString().trim().toLowerCase().replace(/\s+/g, "");

  // 🔥 MAIN FUNCTION
  const handleUpload = async () => {
    if (!wifiFile || !mappingFile) {
      alert("Upload both files");
      return;
    }

    const readFile = (file) => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target.result);
        reader.readAsText(file);
      });
    };

    try {
      const wifiText = await readFile(wifiFile);
      const mappingText = await readFile(mappingFile);

      const wifiData = parseCSV(wifiText);
      const mappingData = parseCSV(mappingText);

      console.log("WiFi Data:", wifiData);
      console.log("Mapping Data:", mappingData);

      // 🔥 SHOW ALL EMPLOYEES (MAIN FIX)
      const result = mappingData.map((emp) => {
        const match = wifiData.find(
          (wifi) =>
            normalize(wifi.HostName) === normalize(emp.SerialNumber)
        );

        return {
          name: emp.EmployeeName.trim(),
          loginTime: match ? match.StartTime : "-",
          logoutTime: match ? match.EndTime : "-",
          status: match ? "ONLINE" : "OFFLINE",
        };
      });

      console.log("Final Result:", result);

      setEmployees(result);
    } catch (err) {
      console.error("Error processing files:", err);
      alert("Error processing files");
    }
  };

  // 🔍 SEARCH (FIXED)
  const filteredEmployees = employees.filter((emp) =>
    normalize(emp.name).includes(normalize(search))
  );

  return (
    <div style={{ padding: "20px", background: "#fff", minHeight: "100vh" }}>
      
      {/* HEADER */}
      <div style={headerStyle}>
        <h1>Employee Dashboard</h1>
        <button onClick={handleLogout} style={logoutBtn}>
          Logout
        </button>
      </div>

      {/* SEARCH */}
      <input
        type="text"
        placeholder="Search employee..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={inputStyle}
      />

      {/* UPLOAD */}
      <div style={cardBox}>
        <h3>Upload Files</h3>

        <p>WiFi File: {wifiFile?.name || "None"}</p>
        <input type="file" onChange={(e) => setWifiFile(e.target.files[0])} />

        <p style={{ marginTop: "10px" }}>
          Mapping File: {mappingFile?.name || "None"}
        </p>
        <input type="file" onChange={(e) => setMappingFile(e.target.files[0])} />

        <button onClick={handleUpload} style={buttonStyle}>
          Process Files
        </button>
      </div>

      {/* TABLE */}
      <div style={cardBox}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#eee" }}>
              <th>Name</th>
              <th>Login</th>
              <th>Logout</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filteredEmployees.length > 0 ? (
              filteredEmployees.map((emp, index) => (
                <tr key={index}>
                  <td>{emp.name}</td>
                  <td>{emp.loginTime}</td>
                  <td>{emp.logoutTime}</td>
                  <td>{emp.status}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>
                  No data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// 🎨 Styles
const headerStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "20px",
};

const logoutBtn = {
  padding: "8px 15px",
  background: "#000",
  color: "#fff",
  border: "none",
  cursor: "pointer",
};

const cardBox = {
  background: "#fff",
  padding: "20px",
  border: "1px solid #000",
  marginTop: "20px",
};

const inputStyle = {
  padding: "10px",
  width: "250px",
  marginBottom: "20px",
  border: "1px solid #000",
};

const buttonStyle = {
  marginTop: "15px",
  padding: "10px 15px",
  background: "#000",
  color: "#fff",
  border: "none",
  cursor: "pointer",
};

export default Dashboard;