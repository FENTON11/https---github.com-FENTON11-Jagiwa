"use client";
import React from "react";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import { useStateContext } from "@/context/ContextProvider";

// Fallback sample data if data/dummy exports aren't available after the revert
const defaultSeries = [
  {
    name: "This month",
    data: [31, 40, 28, 51, 42, 109, 100, 120, 90, 80, 70, 60],
  },
  {
    name: "Last month",
    data: [11, 32, 45, 32, 34, 52, 41, 60, 50, 40, 30, 20],
  },
];

const defaultCategories = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const LineChart = () => {
  const { currentMode } = useStateContext();
  const isDark = currentMode === "Dark";

  const options: ApexOptions = {
    chart: {
      id: "line-chart",
      type: "line",
      height: 420,
      background: isDark ? "#33373E" : "#fff",
      toolbar: { show: false },
      fontFamily: "inherit",
      zoom: { enabled: false },
    },
    colors: ["#03C9D7", "#FB9678"],
    stroke: {
      curve: "smooth",
      width: 2,
    },
    dataLabels: { enabled: false },
    xaxis: {
      categories: defaultCategories,
      labels: { style: { colors: isDark ? "#e5e7eb" : "#6b7280" } },
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      labels: { style: { colors: isDark ? "#e5e7eb" : "#6b7280" } },
    },
    grid: {
      borderColor: isDark ? "#3f4451" : "#e5e7eb",
      strokeDashArray: 4,
    },
    legend: {
      position: "top",
      horizontalAlign: "right",
      labels: { colors: isDark ? "#e5e7eb" : "#111827" },
    },
    tooltip: { enabled: true, theme: isDark ? "dark" : "light" },
    markers: { size: 4, strokeWidth: 0 },
  };

  return (
    <div id="line-chart">
      <ReactApexChart
        options={options}
        series={defaultSeries}
        type="line"
        height={420}
      />
    </div>
  );
};

export default LineChart;
