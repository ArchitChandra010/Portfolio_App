// src/components/Sidebar.js
import React from "react";
import { NavLink } from "react-router-dom";
import {
  FiHome,
  FiBarChart2,
  FiArchive,
  FiUserPlus,
  FiGift,
  FiUser,
} from "react-icons/fi";
import { FaFlask } from "react-icons/fa";
import "../App.css";

const Sidebar = () => {
  const linkClass = ({ isActive }) => `nav-link ${isActive ? "active" : ""}`;
  return (
    <aside className="sidebar">
      <div>
        <div className="brand" style={{ paddingLeft: 24 }}>
          <strong>capitalmind</strong> <span className="accent">premium</span>
        </div>

        <nav>
          <NavLink end to="/" className={linkClass}>
            <span className="nav-ico"><FiHome /></span>
            <span>Home</span>
          </NavLink>

          <NavLink to="/portfolios" className={linkClass}>
            <span className="nav-ico"><FiBarChart2 /></span>
            <span>Portfolios</span>
          </NavLink>

          <a className="nav-link" href="#!">
            <span className="nav-ico"><FaFlask /></span>
            <span>Experimentals</span>
          </a>

          <a className="nav-link" href="#!">
            <span className="nav-ico"><FiArchive /></span>
            <span>Slack Archives</span>
          </a>

          <a className="nav-link" href="#!">
            <span className="nav-ico"><FiUserPlus /></span>
            <span>Refer a friend</span>
          </a>

          <a className="nav-link" href="#!">
            <span className="nav-ico"><FiGift /></span>
            <span>Gift a subscription</span>
          </a>

          <a className="nav-link" href="#!">
            <span className="nav-ico"><FiUser /></span>
            <span>Account</span>
          </a>
        </nav>
      </div>

      <div className="user-footer">
        <div className="user-initial">RN</div>
        <div>
          <div style={{ fontWeight: 600, color: "#223448" }}>CMP1Y</div>
          <div style={{ fontSize: "0.86rem", color: "#8a95a9" }}>
            Valid till Apr 19, 2026
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
