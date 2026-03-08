import React, { useState, useEffect } from "react";
import TrailingReturnTable from "../components/TrailingReturnTable";
import EquityCurveSection from "../components/EquityCurveSection";
import { 
  loadNavDataFromPublic, 
  calculateTrailingReturns,
  calculateEquityCurve, 
  calculateDrawdown 
} from "../assets/xlsxParser";
import "../App.css";

const PortfolioPage = () => {
  const [portfolioData, setPortfolioData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const result = await loadNavDataFromPublic();
        const { navSeries, startDateFromDoc, actualStartDate, hasDataFromDocStartDate } = result;
        
        const trailingReturns = calculateTrailingReturns(navSeries);
        const equityCurve = calculateEquityCurve(navSeries);
        const drawdown = calculateDrawdown(navSeries);
        
        setPortfolioData({
          navSeries,
          trailingReturns,
          equityCurve,
          drawdown,
          startDateFromDoc,
          actualStartDate,
          hasDataFromDocStartDate
        });
      } catch (err) {
        setError(err.message);
        console.error("Portfolio data loading error:", err);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  if (loading) {
    return (
      <div className="portfolio-main">
        <div style={{ padding: 20, textAlign: "center" }}>Loading portfolio data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="portfolio-main">
        <div style={{ padding: 20, color: "#d32f2f" }}>
          Error loading data: {error}
          <br />
          <small>Make sure nav-data.xlsx is in the public folder</small>
        </div>
      </div>
    );
  }

  const liveSinceDate = portfolioData?.startDateFromDoc || portfolioData?.actualStartDate;
  const liveSinceDateStr = liveSinceDate ? liveSinceDate.toISOString().slice(0, 10) : null;

  return (
    <div className="portfolio-main">
      {/* Trailing returns with Excel data */}
      <TrailingReturnTable trailingReturns={portfolioData?.trailingReturns} />
      
      {/* Equity curve and drawdown from Excel data */}
      {portfolioData && portfolioData.equityCurve.dates.length > 0 && (
        <EquityCurveSection 
          equityCurve={portfolioData.equityCurve}
          drawdown={portfolioData.drawdown}
          liveSinceDate={liveSinceDateStr}
          hasDataFromStartDate={portfolioData.hasDataFromDocStartDate}
        />
      )}
    </div>
  );
};

export default PortfolioPage;
