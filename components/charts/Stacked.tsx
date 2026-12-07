"use client";
import React from "react";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import { useStateContext } from "@/context/ContextProvider";

interface StackedProps {
  id?: string;
  height: string;
  width: string;
  currentMode?: string;
  
}

// Data mirroring the original Syncfusion `stackedCustomSeries` / axes
const stackedSeries = [
  { name: "Budget", data: [31, 40, 28, 51, 42, 109, 100] },
  { name: "Expense", data: [11, 32, 45, 32, 34, 52, 41] },
];

const stackedCategories = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"];

const Stacked = ({ id, height, width, currentMode }: StackedProps) => {
  const { currentMode: ctxMode } = useStateContext();
  const mode = currentMode ?? ctxMode;
  const isDark = mode === "Dark";

  const options: ApexOptions = {
    chart: {
      id: id ?? "stacked-chart",
      type: "bar",
      stacked: true,
      height,
      width,
      background: isDark ? "#33373E" : "#fff",
      toolbar: { show: false },
      fontFamily: "inherit",
    },
    colors: ["#03C9D7", "#FB9678"],
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: "45%",
        borderRadius: 4,
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: true, width: 2, colors: ["transparent"] },
    xaxis: {
      categories: stackedCategories,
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
      markers: { size: 4, strokeWidth: 0 },
    },
    tooltip: { enabled: true, theme: isDark ? "dark" : "light" },
    fill: { opacity: 1 },
  };

  return (
    <div id={id} style={{ width }}>
      <ReactApexChart
        options={options}
        series={stackedSeries}
        type="bar"
        height={height}
        width={width}
      />
    </div>
  );
};

export default Stacked;
