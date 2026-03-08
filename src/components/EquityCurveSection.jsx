// src/components/EquityCurveSection.js
import React, { useMemo, useState, useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";
import { FiRotateCcw } from "react-icons/fi";
import "../App.css";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const EquityCurveSection = ({ equityCurve, drawdown, liveSinceDate, hasDataFromStartDate }) => {
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  useEffect(() => {
    if (equityCurve && equityCurve.dates.length > 0) {
      setFromDate(equityCurve.dates[0]); // ✅ first available date
      setToDate(equityCurve.dates[equityCurve.dates.length - 1]); // ✅ last available date
    }
  }, [equityCurve]);

  const chartData = useMemo(() => {
    if (!equityCurve || !drawdown || !equityCurve.dates.length) return null;

    const startIdx = fromDate ? Math.max(0, equityCurve.dates.findIndex(d => d >= fromDate)) : 0;
    const endIdx = toDate ? equityCurve.dates.findIndex(d => d >= toDate) : -1;
    const actualEndIdx = endIdx === -1 ? equityCurve.dates.length : endIdx + 1;
    
    return {
      eqDates: equityCurve.dates.slice(startIdx, actualEndIdx),
      eqValues: equityCurve.values.slice(startIdx, actualEndIdx),
      ddDates: drawdown.dates.slice(startIdx, actualEndIdx),
      ddValues: drawdown.drawdowns.slice(startIdx, actualEndIdx)
    };
  }, [equityCurve, drawdown, fromDate, toDate]);

  const handleReset = () => {
    if (equityCurve && equityCurve.dates.length > 0) {
      setFromDate(equityCurve.dates[0]); // ✅ reset to first date
      setToDate(equityCurve.dates[equityCurve.dates.length - 1]); // ✅ reset to last date
    }
  };

  if (!chartData || !chartData.eqDates.length) {
    return (
      <div className="equity-curve-section">
        <h3>Equity curve</h3>
        <p>Loading chart data...</p>
      </div>
    );
  }

  const formatDateForDisplay = (dateStr) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-GB");
  };

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: "index", intersect: false },
    plugins: { 
      legend: { display: false }, 
      tooltip: { intersect: false, mode: "index" } 
    },
    scales: {
      x: { 
        type: "category",
        grid: { display: false }, 
        ticks: { maxRotation: 45, autoSkip: true, maxTicksLimit: 8 } 
      },
      y: { 
        type: "linear",
        grid: { color: "#f1f3f7" },
        beginAtZero: false,
        ticks: { callback: function(value) { return value.toFixed(0); } }
      }
    },
    elements: { line: { borderWidth: 2, tension: 0.1 }, point: { radius: 0 } }
  };

  return (
    <div className="equity-curve-section">
      <div className="ec-header">
        <div className="ec-left">
          <h3>Equity curve</h3>
          <span className="ec-meta">
            Live since {formatDateForDisplay(liveSinceDate)}
            {hasDataFromStartDate && <span style={{ color: "#26b164", marginLeft: 4 }}>✓</span>}
            {!hasDataFromStartDate && liveSinceDate && <span style={{ color: "#cc2845", marginLeft: 4 }}>⚠</span>}
            <button type="button" className="ec-reset" onClick={handleReset} title="Reset date range">
              <FiRotateCcw style={{ verticalAlign: "-2px", marginRight: 6 }} />
              Reset
            </button>
          </span>
        </div>
        <div className="ec-right">
          <div className="ec-field">
            <label>From date</label>
            <input 
              type="date" 
              value={fromDate} 
              onChange={(e) => setFromDate(e.target.value)} 
            />
          </div>
          <div className="ec-field">
            <label>To date</label>
            <input 
              type="date" 
              value={toDate} 
              onChange={(e) => setToDate(e.target.value)} 
            />
          </div>
        </div>
      </div>

      <div style={{ height: 300, marginBottom: 10 }}>
        <Line
          options={baseOptions}
          data={{
            labels: chartData.eqDates,
            datasets: [
              {
                label: "Portfolio NAV",
                data: chartData.eqValues,
                borderColor: "#26b164",
                backgroundColor: "rgba(38,177,100,0.06)",
                fill: false,
                tension: 0.1
              }
            ]
          }}
        />
      </div>

      <div style={{ height: 140 }}>
        <Line
          options={{
            ...baseOptions,
            scales: {
              x: { type: "category", grid: { display: false }, ticks: { display: false } },
              y: { 
                type: "linear",
                grid: { color: "#fde2e6" }, 
                ticks: { callback: (value) => `${value.toFixed(1)}%` }
              }
            }
          }}
          data={{
            labels: chartData.ddDates,
            datasets: [
              {
                label: "Drawdown",
                data: chartData.ddValues,
                borderColor: "rgba(235,99,121,0.9)",
                backgroundColor: "rgba(235,99,121,0.25)",
                fill: true,
                tension: 0.1
              }
            ]
          }}
        />
      </div>
    </div>
  );
};

export default EquityCurveSection;
