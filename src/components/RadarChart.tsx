import React from 'react';
import {
  Radar,
  RadarChart as RechartsRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Tooltip
} from 'recharts';

const data = [
  { subject: '環境(E)', score: 85, fullMark: 100 },
  { subject: '社會(S)', score: 65, fullMark: 100 },
  { subject: '治理(G)', score: 92, fullMark: 100 },
  { subject: '永續金融', score: 78, fullMark: 100 },
  { subject: '法規與政策', score: 88, fullMark: 100 },
];

export const RadarChartComponent: React.FC = () => {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <RechartsRadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
          <PolarGrid stroke="rgba(255,255,255,0.2)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: '#f8fafc', fontSize: 12, fontWeight: 500 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Tooltip 
            contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
            itemStyle={{ color: '#38bdf8' }}
          />
          <Radar
            name="能力值"
            dataKey="score"
            stroke="#38bdf8"
            fill="#38bdf8"
            fillOpacity={0.4}
            isAnimationActive={true}
          />
        </RechartsRadarChart>
      </ResponsiveContainer>
    </div>
  );
};
