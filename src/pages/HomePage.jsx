// src/pages/HomePage.js
import React from "react";
import InfoCards from "../components/InfoCards";
import BlogList from "../components/BlogList";
import "../App.css";

const HomePage = () => (
  <div className="home-main">
    <h1>Home</h1>
    <InfoCards />
    <h3 style={{ marginTop: 12, marginBottom: 10 }}>Latest Posts</h3>
    <BlogList />
  </div>
);

export default HomePage;
