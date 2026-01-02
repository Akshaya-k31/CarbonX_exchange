import { Wallet, Leaf, TrendingUp, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import StatCard from './StatCard';
import { currentUser, sampleTransactions, marketStats, sampleProjects } from '@/data/sampleData';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const chartData = [
  { month: 'Jan', value: 45000 },
  { month: 'Feb', value: 52000 },
  { month: 'Mar', value: 48000 },
  { month: 'Apr', value: 61250 },
  { month: 'May', value: 58000 },
  { month: 'Jun', value: 65000 },
];

interface DashboardProps {
  onNavigate?: (tab: string) => void;
}

const Dashboard = ({ onNavigate }: DashboardProps) => {
  const recentTransactions = sampleTransactions.slice(0, 4);
  const topProjects = sampleProjects.slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground">
            Welcome back, <span className="text-gradient">{currentUser.name.split(' ')[0]}</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Track your carbon offset portfolio and market trends
          </p>
        </div>
        <Button variant="premium" size="lg" onClick={() => onNavigate?.('marketplace')}>
          <Leaf className="w-5 h-5" />
          Buy Credits
        </Button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <StatCard
          title="Portfolio Value"
          value={`$${currentUser.portfolioValue.toLocaleString()}`}
          change="12.5% this month"
          changeType="positive"
          icon={Wallet}
          delay={0}
        />
        <StatCard
          title="Total Credits"
          value={currentUser.totalCredits.toLocaleString()}
          change="500 this week"
          changeType="positive"
          icon={Activity}
          iconColor="text-accent"
          delay={100}
        />
        <StatCard
          title="CO₂ Offset"
          value={`${currentUser.totalOffset.toLocaleString()} t`}
          change="Equivalent to 543 cars/year"
          changeType="neutral"
          icon={Leaf}
          iconColor="text-success"
          delay={200}
        />
        <StatCard
          title="Market Price (Avg)"
          value={`$${marketStats.avgPrice.toFixed(2)}`}
          change={`${marketStats.priceChange}% from last week`}
          changeType="positive"
          icon={TrendingUp}
          iconColor="text-warning"
          delay={300}
        />
      </div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portfolio Chart */}
        <div className="lg:col-span-2 glass rounded-xl p-6 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-display font-semibold text-foreground">Portfolio Performance</h2>
              <p className="text-sm text-muted-foreground">Last 6 months</p>
            </div>
            <Badge variant="success">+36.1%</Badge>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false}
                  tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  tickFormatter={(value) => `$${value / 1000}k`}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))'
                  }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Value']}
                />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorValue)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="glass rounded-xl p-6 animate-fade-in" style={{ animationDelay: '500ms' }}>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-display font-semibold text-foreground">Recent Activity</h2>
            <Button variant="ghost" size="sm" className="text-primary" onClick={() => onNavigate?.('transactions')}>
              View all
            </Button>
          </div>
          <div className="space-y-4">
            {recentTransactions.map((tx) => (
              <div key={tx.id} className="flex items-center gap-4 p-3 rounded-lg hover:bg-secondary/50 transition-colors">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  tx.type === 'buy' ? 'bg-success/20' : tx.type === 'retire' ? 'bg-accent/20' : 'bg-warning/20'
                }`}>
                  {tx.type === 'buy' ? (
                    <ArrowDownRight className="w-5 h-5 text-success" />
                  ) : tx.type === 'retire' ? (
                    <Leaf className="w-5 h-5 text-accent" />
                  ) : (
                    <ArrowUpRight className="w-5 h-5 text-warning" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {tx.type === 'buy' ? 'Purchased' : tx.type === 'retire' ? 'Retired' : 'Sold'} {tx.quantity} credits
                  </p>
                  <p className="text-xs text-muted-foreground truncate">{tx.projectName}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground">
                    {tx.type === 'retire' ? '-' : tx.type === 'buy' ? '-' : '+'}${tx.totalAmount.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(tx.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Projects */}
      <div className="glass rounded-xl p-6 animate-fade-in" style={{ animationDelay: '600ms' }}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-display font-semibold text-foreground">Featured Projects</h2>
            <p className="text-sm text-muted-foreground">High-impact verified carbon offset projects</p>
          </div>
          <Button variant="outline" onClick={() => onNavigate?.('marketplace')}>View all projects</Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topProjects.map((project) => (
            <div key={project.id} className="group bg-secondary/50 rounded-xl p-4 hover:bg-secondary transition-all duration-300 cursor-pointer">
              <div className="flex items-start justify-between mb-3">
                <Badge variant={project.type as any}>{project.type.replace('-', ' ')}</Badge>
                {project.verified && <Badge variant="verified">Verified</Badge>}
              </div>
              <h3 className="font-display font-semibold text-foreground mb-1 group-hover:text-primary transition-colors">
                {project.name}
              </h3>
              <p className="text-sm text-muted-foreground mb-3">{project.location}, {project.country}</p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-bold text-foreground">${project.pricePerTon.toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">per ton CO₂</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-foreground">{project.availableCredits.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">available</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
