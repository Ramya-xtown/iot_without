import { Outlet } from "react-router-dom";
import NavHeader from "./NavHeader";
import Sidebar from "./Sidebar";
import "./layout.css";

const Layout = () => {
  return (
    <div className="layout">
      <Sidebar />
      <div className="layout__main">
        <header className="layout__navheader">
          <NavHeader />
        </header>
        <main className="layout__content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
