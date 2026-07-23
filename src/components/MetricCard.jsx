import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

const MetricCard = ({ title, value, unit, trend, trendValue, icon: Icon, colorClass }) => {
  return (
    <div className={`metric-card ${colorClass}`}>
      <div className="flex justify-between items-start">
        <div>
          <div className="metric-label">{title}</div>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="metric-value">{value}</span>
            <span className="metric-unit">{unit}</span>
          </div>
        </div>
        <div className="metric-icon" style={{ background: 'rgba(255,255,255,0.05)' }}>
          <Icon />
        </div>
      </div>
      
      {trend && (
        <div className={`metric-trend flex items-center gap-1 ${
          trend === 'up' ? 'trend-up' : trend === 'down' ? 'trend-down' : 'text-muted'
        }`}>
          {trend === 'up' && <ArrowUpRight size={14} />}
          {trend === 'down' && <ArrowDownRight size={14} />}
          {trend === 'neutral' && <Minus size={14} />}
          <span>{trendValue} vs last week</span>
        </div>
      )}
    </div>
  );
};

export default MetricCard;
