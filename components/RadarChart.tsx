import React from 'react';

interface RadarChartProps {
  data: { label: string; value: number }[];
  size?: number;
}

const RadarChart: React.FC<RadarChartProps> = ({ data, size = 300 }) => {
  if (data.length < 3) {
    return (
        <div style={{ height: size, width: size }} className="flex items-center justify-center text-zinc-500 dark:text-gray-400">
            Completa al menos 3 tipos de tareas para ver el gráfico.
        </div>
    );
  }
  
  const center = size / 2;
  const radius = center * 0.8;
  const numAxes = data.length;
  const angleSlice = (Math.PI * 2) / numAxes;
  const numLevels = 5;

  const maxValue = Math.max(...data.map(d => d.value), 1); // Avoid division by zero

  const getCoordinates = (angle: number, value: number) => {
    const x = center + radius * (value / maxValue) * Math.cos(angle - Math.PI / 2);
    const y = center + radius * (value / maxValue) * Math.sin(angle - Math.PI / 2);
    return { x, y };
  };
  
  // Grid levels
  const gridLevels = Array.from({ length: numLevels }, (_, i) => {
    const levelRadius = radius * ((i + 1) / numLevels);
    const points = Array.from({ length: numAxes }, (_, j) => {
      const angle = j * angleSlice;
      const x = center + levelRadius * Math.cos(angle - Math.PI / 2);
      const y = center + levelRadius * Math.sin(angle - Math.PI / 2);
      return `${x},${y}`;
    }).join(' ');
    return <polygon key={`level-${i}`} points={points} className="fill-zinc-100 dark:fill-zinc-900 stroke-zinc-300 dark:stroke-zinc-800" />;
  });

  // Axes and Labels
  const axes = data.map((item, i) => {
    const angle = i * angleSlice;
    const endPoint = getCoordinates(angle, maxValue);
    const labelPoint = getCoordinates(angle, maxValue * 1.15);

    return (
      <g key={`axis-${i}`}>
        <line x1={center} y1={center} x2={endPoint.x} y2={endPoint.y} className="stroke-zinc-300 dark:stroke-zinc-800" />
        <text
          x={labelPoint.x}
          y={labelPoint.y}
          textAnchor="middle"
          dominantBaseline="central"
          className="text-xs font-semibold fill-zinc-600 dark:fill-gray-300 capitalize"
        >
          {item.label}
        </text>
      </g>
    );
  });
  
  // Data polygon
  const dataPoints = data.map((item, i) => {
      const angle = i * angleSlice;
      const point = getCoordinates(angle, item.value);
      return `${point.x},${point.y}`;
  }).join(' ');

  const dataPolygon = <polygon points={dataPoints} className="fill-blue-500/40 dark:fill-amber-500/40 stroke-blue-600 dark:stroke-amber-500" strokeWidth="2" />;

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {gridLevels}
      {axes}
      {dataPolygon}
    </svg>
  );
};

export default RadarChart;