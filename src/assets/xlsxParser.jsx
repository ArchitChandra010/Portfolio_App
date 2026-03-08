import * as XLSX from "xlsx";

export async function loadNavDataFromPublic(filename = "/nav-data.xlsx") {
  try {
    const response = await fetch(filename);
    if (!response.ok) throw new Error(`Failed to fetch ${filename}`);
    const arrayBuffer = await response.arrayBuffer();
    return parseNavData(arrayBuffer);
  } catch (error) {
    throw new Error(`Error loading Excel file: ${error.message}`);
  }
}

function parseNavData(arrayBuffer) {
  const workbook = XLSX.read(arrayBuffer, { type: "array", cellDates: false, raw: false });
  const worksheet = workbook.Sheets[workbook.SheetNames];
  const rows = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

  // Extract start date from the document
  let startDateFromDoc = null;
  for (let i = 0; i < Math.min(20, rows.length); i++) {
    const row = rows[i];
    if (row && row && String(row).toLowerCase().includes("start date")) {
      const dateStr = String(row[1] || "").trim();
      if (dateStr) {
        startDateFromDoc = parseDateString(dateStr);
      }
      break;
    }
  }

  // Find header row with "NAV date" and "nav"
  const headerIndex = rows.findIndex(row => 
    row && row.length >= 2 && 
    String(row).toLowerCase().includes("nav date") &&
    String(row[1]).toLowerCase().includes("nav")
  );

  if (headerIndex === -1) {
    throw new Error("Could not find 'NAV Date' and 'NAV' headers in Excel file");
  }

  // Parse data rows
  const dataRows = rows.slice(headerIndex + 1);
  const navSeries = dataRows
    .filter(row => row && row && row[1])
    .map(row => {
      const dateStr = String(row).trim();
      const navValue = parseFloat(String(row[1]).replace(/[, ]/g, ""));
      const date = parseDateString(dateStr);
      return { date, nav: navValue };
    })
    .filter(point => Number.isFinite(point.nav) && point.date instanceof Date && !isNaN(point.date))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  // Cross-reference start date with actual data
  let actualStartDate = navSeries.length > 0 ? navSeries.date : null;
  let hasDataFromDocStartDate = false;
  
  if (startDateFromDoc && navSeries.length > 0) {
    const foundRecord = navSeries.find(point => 
      Math.abs(point.date.getTime() - startDateFromDoc.getTime()) < 24 * 60 * 60 * 1000
    );
    hasDataFromDocStartDate = !!foundRecord;
    if (foundRecord) {
      actualStartDate = startDateFromDoc;
    }
  }

  return {
    navSeries,
    startDateFromDoc,
    actualStartDate,
    hasDataFromDocStartDate
  };
}

function parseDateString(dateStr) {
  if (!dateStr) return null;
  
  if (dateStr.includes("-") || dateStr.includes("/")) {
    const parts = dateStr.split(/[-/]/);
    if (parts.length >= 3) {
      const [day, month, year] = parts;
      const fullYear = year.length === 2 ? 2000 + parseInt(year) : parseInt(year);
      return new Date(fullYear, parseInt(month) - 1, parseInt(day));
    }
  }
  
  const date = new Date(dateStr);
  return isNaN(date) ? null : date;
}

export function calculateTrailingReturns(navSeries) {
  if (!navSeries || navSeries.length === 0) return null;

  const latest = navSeries[navSeries.length - 1];
  const latestDate = latest.date;
  const latestNav = latest.nav;

  // Helper to find NAV at specific date
  const findNavAtDate = (targetDate) => {
    const point = navSeries.find(p => p.date >= targetDate);
    return point ? point.nav : null;
  };

  // Calculate periods
  const now = latestDate;
  const yearStart = new Date(now.getFullYear(), 0, 1);
  const oneDay = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);
  const oneWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const oneMonth = new Date(now.getFullYear(), now.getMonth() - 1, now.getDate());
  const threeMonths = new Date(now.getFullYear(), now.getMonth() - 3, now.getDate());
  const sixMonths = new Date(now.getFullYear(), now.getMonth() - 6, now.getDate());
  const oneYear = new Date(now.getFullYear() - 1, now.getMonth(), now.getDate());
  const threeYears = new Date(now.getFullYear() - 3, now.getMonth(), now.getDate());

  // Calculate returns
  const calcReturn = (startNav) => startNav ? ((latestNav / startNav) - 1) * 100 : null;

  // Calculate drawdowns
  let maxNav = -Infinity;
  let currentDD = 0;
  let maxDD = 0;

  navSeries.forEach(point => {
    maxNav = Math.max(maxNav, point.nav);
    const dd = ((point.nav / maxNav) - 1) * 100;
    if (point === latest) currentDD = dd;
    maxDD = Math.min(maxDD, dd);
  });

  return {
    ytd: calcReturn(findNavAtDate(yearStart)),
    "1d": calcReturn(findNavAtDate(oneDay)),
    "1w": calcReturn(findNavAtDate(oneWeek)),
    "1m": calcReturn(findNavAtDate(oneMonth)),
    "3m": calcReturn(findNavAtDate(threeMonths)),
    "6m": calcReturn(findNavAtDate(sixMonths)),
    "1y": calcReturn(findNavAtDate(oneYear)),
    "3y": calcReturn(findNavAtDate(threeYears)),
    si: calcReturn(navSeries.nav),
    dd: currentDD,
    maxdd: maxDD
  };
}

export function calculateMonthlyReturns(navSeries) {
  if (!navSeries || navSeries.length < 2) return [];

  const monthEndMap = new Map();
  navSeries.forEach(point => {
    const yearMonth = `${point.date.getFullYear()}-${(point.date.getMonth() + 1).toString().padStart(2, '0')}`;
    const existing = monthEndMap.get(yearMonth);
    if (!existing || point.date > existing.date) {
      monthEndMap.set(yearMonth, point);
    }
  });

  const monthEndSeries = Array.from(monthEndMap.values())
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  const returns = [];
  for (let i = 1; i < monthEndSeries.length; i++) {
    const prev = monthEndSeries[i - 1];
    const curr = monthEndSeries[i];
    const monthReturn = (curr.nav / prev.nav) - 1;
    
    returns.push({
      year: curr.date.getFullYear(),
      month: curr.date.getMonth() + 1,
      return: monthReturn
    });
  }

  return returns;
}

export function calculateEquityCurve(navSeries) {
  if (!navSeries || navSeries.length === 0) return { dates: [], values: [] };
  
  return {
    dates: navSeries.map(p => p.date.toISOString().slice(0, 10)),
    values: navSeries.map(p => p.nav) // Use actual NAV values, not normalized
  };
}

export function calculateDrawdown(navSeries) {
  if (!navSeries || navSeries.length === 0) return { dates: [], drawdowns: [] };
  
  let peak = -Infinity;
  const dates = [];
  const drawdowns = [];
  
  navSeries.forEach(point => {
    peak = Math.max(peak, point.nav);
    const drawdown = ((point.nav / peak) - 1) * 100;
    dates.push(point.date.toISOString().slice(0, 10));
    drawdowns.push(drawdown);
  });
  
  return { dates, drawdowns };
}
