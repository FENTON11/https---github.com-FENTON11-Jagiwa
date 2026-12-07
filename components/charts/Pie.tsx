"use client";
import React from "react";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

import { useStateContext } from "@/context/ContextProvider";

interface PieProps {
  id?: string;
  height: string;
  currentMode?: string;
  data?: any;
  legendVisiblity?: boolean;
}

const Pie = ({
  id,
  height,
  currentMode,
  data = [],
  legendVisiblity = true,
}: PieProps) => {
  const { currentMode: ctxMode } = useStateContext();
  const mode = currentMode ?? ctxMode;
  const isDark = mode === "Dark";

  // Syncfusion used { x, y } — ApexCharts pie wants a plain value array + labels
  const labels = data.map((d: any) => d.x ?? d.label ?? d.name);
  const series = data.map((d: any) => d.y ?? d.value ?? d);

  // Match the Syncfusion doughnut behavior: innerRadius 40%, radius 70%
  const options: ApexOptions = {
    chart: {
      id: id ?? "pie-chart",
      type: "donut",
      height,
      background: isDark ? "#33373E" : "#fff",
      toolbar: { show: false },
      fontFamily: "inherit",
    },
    labels,
    colors: ["#03C9D7", "#FB9678", "#7352C4", "#E46A76", "#2FB67B"],
    legend: {
      show: legendVisiblity,
      position: "bottom",
      labels: { colors: isDark ? "#e5e7eb" : "#111827" },
    },
    dataLabels: {
      enabled: true,
      style: { fontWeight: 600, colors: ["#fff"] },
      dropShadow: { enabled: false },
    },
    stroke: { show: true, width: 2, colors: [isDark ? "#33373E" : "#fff"] },
    tooltip: { enabled: true, theme: isDark ? "dark" : "light" },
    plotOptions: {
      pie: {
        donut: {
          size: "40%", // innerRadius 40% equivalent
          labels: {
            show: false,
          },
        },
        expandOnClick: true, // explode behavior
      },
    },
  };

  return (
    <div id={id}>
      <ReactApexChart
        options={options}
        series={series}
        type="donut"
        height={height}
      />
    </div>
  );
};

export default Pie;
