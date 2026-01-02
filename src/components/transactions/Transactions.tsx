import { useState } from 'react';
import { ArrowUpRight, ArrowDownRight, Leaf, Filter, Download, Search } from 'lucide-react';
import { sampleTransactions } from '@/data/sampleData';
import { Transaction } from '@/types/carbon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const Transactions = () => {
  const [filterType, setFilterType] = useState<'all' | 'buy' | 'sell' | 'retire'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTransactions = sampleTransactions.filter((tx) => {
    const matchesType = filterType === 'all' || tx.type === filterType;
    const matchesSearch = tx.projectName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const getIcon = (type: Transaction['type']) => {
    switch (type) {
      case 'buy':
        return <ArrowDownRight className="w-5 h-5 text-success" />;
      case 'sell':
        return <ArrowUpRight className="w-5 h-5 text-warning" />;
      case 'retire':
        return <Leaf className="w-5 h-5 text-accent" />;
    }
  };

  const getTypeColor = (type: Transaction['type']) => {
    switch (type) {
      case 'buy':
        return 'bg-success/20';
      case 'sell':
        return 'bg-warning/20';
      case 'retire':
        return 'bg-accent/20';
    }
  };

  const stats = {
    totalBought: sampleTransactions.filter(t => t.type === 'buy' && t.status === 'completed')
      .reduce((sum, t) => sum + t.quantity, 0),
    totalSold: sampleTransactions.filter(t => t.type === 'sell' && t.status === 'completed')
      .reduce((sum, t) => sum + t.quantity, 0),
    totalRetired: sampleTransactions.filter(t => t.type === 'retire' && t.status === 'completed')
      .reduce((sum, t) => sum + t.quantity, 0),
    totalVolume: sampleTransactions.filter(t => t.status === 'completed')
      .reduce((sum, t) => sum + t.totalAmount, 0),
  };

  const exportToCSV = () => {
    const headers = ['Type', 'Project Name', 'Project ID', 'Quantity', 'Price/Unit', 'Total Amount', 'Date', 'Status'];
    const csvContent = [
      headers.join(','),
      ...filteredTransactions.map(tx => [
        tx.type,
        `"${tx.projectName}"`,
        tx.projectId,
        tx.quantity,
        tx.pricePerUnit.toFixed(2),
        tx.totalAmount,
        new Date(tx.date).toISOString(),
        tx.status
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `carbonx_transactions_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground">
            Transaction <span className="text-gradient">Ledger</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Complete history of all your carbon credit transactions
          </p>
        </div>
        <Button variant="outline" className="gap-2" onClick={exportToCSV}>
          <Download className="w-4 h-4" />
          Export CSV
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass rounded-xl p-4 animate-fade-in">
          <p className="text-sm text-muted-foreground">Total Bought</p>
          <p className="text-2xl font-bold text-success">{stats.totalBought.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">credits</p>
        </div>
        <div className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: '100ms' }}>
          <p className="text-sm text-muted-foreground">Total Sold</p>
          <p className="text-2xl font-bold text-warning">{stats.totalSold.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">credits</p>
        </div>
        <div className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: '200ms' }}>
          <p className="text-sm text-muted-foreground">Total Retired</p>
          <p className="text-2xl font-bold text-accent">{stats.totalRetired.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">credits</p>
        </div>
        <div className="glass rounded-xl p-4 animate-fade-in" style={{ animationDelay: '300ms' }}>
          <p className="text-sm text-muted-foreground">Total Volume</p>
          <p className="text-2xl font-bold text-foreground">${stats.totalVolume.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground">traded</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by project name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-12 pr-4 bg-secondary border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex gap-2">
          {(['all', 'buy', 'sell', 'retire'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 capitalize ${
                filterType === type
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction Table */}
      <div className="glass rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left text-sm font-medium text-muted-foreground p-4">Type</th>
                <th className="text-left text-sm font-medium text-muted-foreground p-4">Project</th>
                <th className="text-left text-sm font-medium text-muted-foreground p-4">Quantity</th>
                <th className="text-left text-sm font-medium text-muted-foreground p-4">Price/Unit</th>
                <th className="text-left text-sm font-medium text-muted-foreground p-4">Total</th>
                <th className="text-left text-sm font-medium text-muted-foreground p-4">Date</th>
                <th className="text-left text-sm font-medium text-muted-foreground p-4">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((tx, index) => (
                <tr 
                  key={tx.id} 
                  className="border-b border-border/50 hover:bg-secondary/30 transition-colors animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getTypeColor(tx.type)}`}>
                        {getIcon(tx.type)}
                      </div>
                      <span className="font-medium text-foreground capitalize">{tx.type}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-foreground">{tx.projectName}</p>
                    <p className="text-xs text-muted-foreground">{tx.projectId}</p>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-foreground">{tx.quantity.toLocaleString()}</span>
                    <span className="text-muted-foreground"> credits</span>
                  </td>
                  <td className="p-4 text-foreground">
                    ${tx.pricePerUnit.toFixed(2)}
                  </td>
                  <td className="p-4">
                    <span className={`font-bold ${
                      tx.type === 'buy' ? 'text-destructive' : 
                      tx.type === 'sell' ? 'text-success' : 'text-muted-foreground'
                    }`}>
                      {tx.type === 'retire' ? '-' : tx.type === 'buy' ? '-' : '+'}
                      ${tx.totalAmount.toLocaleString()}
                    </span>
                  </td>
                  <td className="p-4 text-muted-foreground">
                    {new Date(tx.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="p-4">
                    <Badge variant={
                      tx.status === 'completed' ? 'success' :
                      tx.status === 'pending' ? 'warning' : 'destructive'
                    }>
                      {tx.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTransactions.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No transactions found matching your criteria.</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredTransactions.length} of {sampleTransactions.length} transactions
        </p>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" disabled>Previous</Button>
          <Button variant="outline" size="sm" disabled>Next</Button>
        </div>
      </div>
    </div>
  );
};

export default Transactions;
