import React from "react";
import ReactApexChart from "react-apexcharts";
import type { ApexOptions } from "apexcharts";

interface SparkLineProps {
  currentColor: string;
  id: string;
  type: "Line" | "Column" | "WinLoss"| "Area";
  height: string;
  width: string;
  data: any[];
  color: string;
}

const SparkLine = ({
  id,
  height,
  width,
  data,
  color,
  type,
}: SparkLineProps) => {
  const chartType: "bar" | "area" = type === "Column" ? "bar" : "area";

  const options: ApexOptions = {
    chart: {
      id: id,
      type: chartType,
      sparkline: { enabled: true },
      height: height,
      width: width,
    },
    colors: [color],
    stroke: { curve: "smooth", width: 2 },
    fill: { opacity: 0.3 },
    tooltip: { enabled: true },
  };

  const seriesData = data.map((d: any) => d.yval ?? d.y ?? d);

  return (
    <ReactApexChart
      options={options}
      series={[{ data: seriesData }]}
      type={chartType}
      height={height}
      width={width}
    />
  );
};

export default SparkLine;
