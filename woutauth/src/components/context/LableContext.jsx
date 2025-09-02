import React, { createContext, useContext, useEffect, useState } from "react";
import api from "../api/Api";

const LabelContext = createContext();

export const useLabels = () => {
  const context = useContext(LabelContext);
  if (!context) {
    throw new Error('useLabels must be used within a LabelProvider');
  }
  return context;
};

export const LabelProvider = ({ children }) => {

  const [labels, setLabels] = useState(() => {
    const savedLabels = localStorage.getItem("labels");
    return savedLabels ? JSON.parse(savedLabels) : {};
  });


  const updateLabel = (machineId, updatedLabels) => {
    const newLabels = {
      ...labels,
      [machineId]: updatedLabels,
    };
    setLabels(newLabels);

    localStorage.setItem("labels", JSON.stringify(newLabels));
  };

  const [userData, setuserData] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token"));

  useEffect(() => {
    if (!token) return;

    const fetchUserData = async () => {
      try {
        const userResponse = await api.get("/user/me", {
          headers: {
            token: `Bearer ${token}`,
          },
        });
        setuserData(userResponse.data);
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, [token]);

  const handleLoginSuccess = (newToken) => {
    localStorage.setItem("token", newToken);
    setToken(newToken);
  };

  return (
    <LabelContext.Provider value={{ labels, updateLabel, userData, handleLoginSuccess}}>
      {children}
    </LabelContext.Provider>
  );
};
