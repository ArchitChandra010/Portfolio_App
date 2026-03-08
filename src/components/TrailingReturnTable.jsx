import React from "react";
import { FiDownload } from "react-icons/fi";
import "../App.css";

const TrailingReturnTable = ({ trailingReturns }) => {
  const handleDownload = () => {
    // Placeholder for download functionality
    console.log("Download functionality to be implemented");
  };

  // Use Excel data if available, otherwise use default
  const data = trailingReturns ? [
    {
      name: "Focused",
      ytd: trailingReturns.ytd,
      "1d": trailingReturns["1d"],
      "1w": trailingReturns["1w"], 
      "1m": trailingReturns["1m"],
      "3m": trailingReturns["3m"],
      "6m": trailingReturns["6m"],
      "1y": trailingReturns["1y"],
      "3y": trailingReturns["3y"],
      si: trailingReturns.si,
      dd: trailingReturns.dd,
      maxdd: trailingReturns.maxdd,
    }
  ] : defaultData;

  const formatReturn = (value) => {
    if (value === null || value === undefined) return "—";
    return `${value.toFixed(1)}%`;
  };

  return (
    <div className="trailing-returns">
      <div className="trailing-header">
        <h2>Trailing Returns</h2>
        <button className="download-btn" onClick={handleDownload} title="Download data">
          <FiDownload />
        </button>
      </div>
      <table className="trailing-table">
        <thead>
          <tr>
            <th>NAME</th>
            <th>YTD</th>
            <th>1D</th>
            <th>1W</th>
            <th>1M</th>
            <th>3M</th>
            <th>6M</th>
            <th>1Y</th>
            <th>3Y</th>
            <th>SI</th>
            <th>DD</th>
            <th>MAXDD</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i}>
              <td style={{ textAlign: "left", fontWeight: 600 }}>{row.name}</td>
              <td className={row.ytd >= 0 ? "return-positive" : "return-negative"}>
                {formatReturn(row.ytd)}
              </td>
              <td>{formatReturn(row["1d"])}</td>
              <td>{formatReturn(row["1w"])}</td>
              <td>{formatReturn(row["1m"])}</td>
              <td>{formatReturn(row["3m"])}</td>
              <td>{formatReturn(row["6m"])}</td>
              <td>{formatReturn(row["1y"])}</td>
              <td>{formatReturn(row["3y"])}</td>
              <td>{formatReturn(row.si)}</td>
              <td className="return-negative">{formatReturn(row.dd)}</td>
              <td className="return-negative">{formatReturn(row.maxdd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <small>Note: Returns above 1 year are annualised.</small>
    </div>
  );
};

export default TrailingReturnTable;
