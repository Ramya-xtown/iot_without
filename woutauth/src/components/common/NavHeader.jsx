import { useState, useRef, useEffect } from "react";
import Profile from "/src/assets/profile.jpg";
import Dark from "../../assets/Lightlogo.png";
import { useNavigate } from "react-router-dom";
import { useLabels } from "../context/LableContext";

const NavHeader = () => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const toggleDropdown = () => {
    setDropdownOpen((prev) => !prev);
  };
  const { userData } = useLabels();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const navigate = useNavigate();

  // const handleLogout = () => {
  //   localStorage.removeItem("token");
  //   navigate("/");
  // };

  return (
    <div className="navheader">
      <div className="navheader__actions">

        <div>
          <img src={Dark} alt="logo" className="navheader__profile-logo" />
        </div>

        <div className="navheader__profile-section" ref={dropdownRef}>
          {/* <button className="navheader__profile-btn" onClick={toggleDropdown}>
            <img
              src={Profile}
              alt="Profile"
              className="navheader__profile-icon"
            />
          </button> */}
          {dropdownOpen && (
            <div
              className={`navheader__dropdown ${
                dropdownOpen ? "navheader__dropdown--open" : ""
              }`}
            >
            {/* <p className="navheader__username">Username: {userData.username}</p> */}
              {/* <button
                className="navheader__dropdown-btn"
                onClick={handleLogout}
              >
                Logout
              </button> */}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NavHeader;
