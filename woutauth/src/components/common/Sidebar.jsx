import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  ChartLine,
  Settings,
  Menu,
  IndentDecrease,
  LayoutTemplate,
  Headset,
  UserRoundPlus,
} from "lucide-react";
import { useLabels } from "../context/LableContext";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(true);
  // const role = localStorage.getItem("role");

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  const { userData } = useLabels();
  const userRole = userData?.role;

  // const isSupervisor = role === "supervisor";

  return (
    <>
      <div
        className={`sidebar ${isOpen ? "sidebar--open" : "sidebar--collapsed"}`}
      >
        <button className="sidebar__toggle" onClick={toggleSidebar}>
          {isOpen ? (
            <>
              <IndentDecrease size={24} />
            </>
          ) : (
            <Menu size={24} />
          )}
        </button>

        <nav className="sidebar__nav">
          <NavLink
            to="/dashboard"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "active" : ""}`
            }
          >
            <Home size={20} />
            {isOpen && <span>Dashboard</span>}
          </NavLink>
          <NavLink
            to="/template"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "active" : ""}`
            }
          >
            <LayoutTemplate size={20} />
            {isOpen && <span>Template</span>}
          </NavLink>
          {/* <NavLink
            to="/report"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "active" : ""}`
            }
          >
            <ChartLine size={20} />
            {isOpen && <span>Report</span>}
          </NavLink> */}
          <NavLink
            to="/setting"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "active" : ""}`
            }
          >
            <Settings size={20} />
            {isOpen && <span>Settings</span>}
          </NavLink>
{/* 
          <NavLink
            to="/support"
            className={({ isActive }) =>
              `sidebar__link ${isActive ? "active" : ""}`
            }
          >
            <Headset size={20} />
            {isOpen && <span>Support</span>}
          </NavLink> */}

          {userRole === "admin" && (
            <NavLink
              to="/user"
              className={({ isActive }) =>
                `sidebar__link ${isActive ? "active" : ""}`
              }
            >
              <UserRoundPlus size={20} />
              {isOpen && <span>User</span>}
            </NavLink>
          )}

        </nav>
      </div>
      {/* Mobile Overlay to close sidebar when clicking outside */}
      {isOpen && (
        <div className="sidebar-overlay" onClick={toggleSidebar}></div>
      )}
    </>
  );
};

export default Sidebar;
