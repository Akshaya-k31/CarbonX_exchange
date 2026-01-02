import { useState } from 'react';
import { Leaf, TrendingUp, Shield, Calendar, MoreVertical, Archive, Eye, Trash2, Share2 } from 'lucide-react';
import { sampleCredits, sampleProjects, currentUser } from '@/data/sampleData';
import { CarbonCredit } from '@/types/carbon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

const Portfolio = () => {
  const [credits, setCredits] = useState(sampleCredits);
  const [retiringId, setRetiringId] = useState<string | null>(null);

  const getProjectDetails = (projectId: string) => {
    return sampleProjects.find(p => p.id === projectId);
  };

  const activeCredits = credits.filter(c => c.status === 'active');
  const retiredCredits = credits.filter(c => c.status === 'retired');

  const portfolioByType = sampleProjects.reduce((acc, project) => {
    const projectCredits = credits.filter(c => c.projectId === project.id && c.status === 'active');
    const totalQuantity = projectCredits.reduce((sum, c) => sum + c.quantity, 0);
    if (totalQuantity > 0) {
      acc.push({
        name: project.type,
        value: totalQuantity,
        color: project.type === 'forestry' ? 'hsl(var(--success))' :
               project.type === 'renewable' ? 'hsl(var(--chart-5))' :
               project.type === 'methane' ? 'hsl(var(--warning))' :
               project.type === 'direct-capture' ? 'hsl(var(--accent))' :
               'hsl(var(--primary))'
      });
    }
    return acc;
  }, [] as { name: string; value: number; color: string }[]);

  const handleRetire = async (credit: CarbonCredit) => {
    setRetiringId(credit.id);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setCredits(prev => prev.map(c => 
      c.id === credit.id ? { ...c, status: 'retired' as const } : c
    ));
    
    setRetiringId(null);
    toast({
      title: "Credits Retired",
      description: `Successfully retired ${credit.quantity} credits. These offsets are now permanent.`,
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground">
          Your <span className="text-gradient">Portfolio</span>
        </h1>
        <p className="text-muted-foreground mt-1">
          Manage your carbon credits and track your environmental impact
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Portfolio Summary */}
        <div className="lg:col-span-2 glass rounded-xl p-6">
          <h2 className="text-lg font-display font-semibold text-foreground mb-6">Portfolio Summary</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 bg-secondary/50 rounded-xl">
              <p className="text-sm text-muted-foreground">Total Value</p>
              <p className="text-2xl font-bold text-foreground">${currentUser.portfolioValue.toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary/50 rounded-xl">
              <p className="text-sm text-muted-foreground">Active Credits</p>
              <p className="text-2xl font-bold text-foreground">{activeCredits.reduce((sum, c) => sum + c.quantity, 0).toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary/50 rounded-xl">
              <p className="text-sm text-muted-foreground">Retired Credits</p>
              <p className="text-2xl font-bold text-accent">{retiredCredits.reduce((sum, c) => sum + c.quantity, 0).toLocaleString()}</p>
            </div>
            <div className="p-4 bg-secondary/50 rounded-xl">
              <p className="text-sm text-muted-foreground">CO₂ Offset</p>
              <p className="text-2xl font-bold text-success">{currentUser.totalOffset.toLocaleString()} t</p>
            </div>
          </div>
        </div>

        {/* Portfolio Distribution Chart */}
        <div className="glass rounded-xl p-6">
          <h2 className="text-lg font-display font-semibold text-foreground mb-4">Distribution</h2>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={portfolioByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {portfolioByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))'
                  }}
                  formatter={(value: number, name: string) => [`${value.toLocaleString()} credits`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 justify-center">
            {portfolioByType.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                <span className="text-xs text-muted-foreground capitalize">{item.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Active Credits */}
      <div className="glass rounded-xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-display font-semibold text-foreground">Active Credits</h2>
            <p className="text-sm text-muted-foreground">Credits available for trading or retirement</p>
          </div>
        </div>

        <div className="space-y-4">
          {activeCredits.length === 0 ? (
            <div className="text-center py-8">
              <Leaf className="w-12 h-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="text-muted-foreground">No active credits in your portfolio</p>
              <Button variant="default" className="mt-4">Browse Marketplace</Button>
            </div>
          ) : (
            activeCredits.map((credit, index) => {
              const project = getProjectDetails(credit.projectId);
              if (!project) return null;

              return (
                <div 
                  key={credit.id} 
                  className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 bg-secondary/30 rounded-xl hover:bg-secondary/50 transition-colors animate-fade-in"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center flex-shrink-0">
                      <Leaf className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{project.name}</h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <Badge variant={project.type as any} className="capitalize">
                          {project.type.replace('-', ' ')}
                        </Badge>
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Shield className="w-3 h-3" /> {project.verifier}
                        </span>
                        <span className="text-sm text-muted-foreground flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> Vintage {project.vintage}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Serial: {credit.serialNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">{credit.quantity.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">credits</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-foreground">
                        ${(credit.quantity * credit.purchasePrice).toLocaleString()}
                      </p>
                      <p className="text-xs text-success flex items-center justify-end gap-1">
                        <TrendingUp className="w-3 h-3" /> +8.2%
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRetire(credit)}
                        disabled={retiringId === credit.id}
                        className="gap-1"
                      >
                        {retiringId === credit.id ? (
                          <div className="w-4 h-4 border-2 border-foreground/30 border-t-foreground rounded-full animate-spin" />
                        ) : (
                          <Archive className="w-4 h-4" />
                        )}
                        Retire
                      </Button>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => {
                            toast({
                              title: "Credit Details",
                              description: `Viewing details for ${credit.serialNumber}`,
                            });
                          }}>
                            <Eye className="w-4 h-4 mr-2" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => {
                            navigator.clipboard.writeText(credit.serialNumber);
                            toast({
                              title: "Copied",
                              description: "Serial number copied to clipboard",
                            });
                          }}>
                            <Share2 className="w-4 h-4 mr-2" />
                            Copy Serial Number
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            className="text-destructive"
                            onClick={() => {
                              toast({
                                title: "Transfer Initiated",
                                description: "Transfer feature coming soon",
                              });
                            }}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Transfer Credits
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Retired Credits */}
      {retiredCredits.length > 0 && (
        <div className="glass rounded-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-display font-semibold text-foreground">Retired Credits</h2>
              <p className="text-sm text-muted-foreground">Permanently retired carbon offsets</p>
            </div>
            <Badge variant="accent">{retiredCredits.reduce((sum, c) => sum + c.quantity, 0).toLocaleString()} tons CO₂</Badge>
          </div>

          <div className="space-y-3">
            {retiredCredits.map((credit) => {
              const project = getProjectDetails(credit.projectId);
              if (!project) return null;

              return (
                <div 
                  key={credit.id} 
                  className="flex items-center justify-between p-4 bg-accent/5 border border-accent/20 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
                      <Leaf className="w-5 h-5 text-accent" />
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground">{project.name}</h3>
                      <p className="text-xs text-muted-foreground">{credit.serialNumber}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-accent">{credit.quantity.toLocaleString()} tons</p>
                    <p className="text-xs text-muted-foreground">
                      Retired {new Date(credit.purchaseDate).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Portfolio;
