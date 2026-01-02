import { useState } from 'react';
import { Search, Filter, SlidersHorizontal, ChevronDown } from 'lucide-react';
import { sampleProjects, marketStats } from '@/data/sampleData';
import { CarbonProject } from '@/types/carbon';
import ProjectCard from './ProjectCard';
import BuyModal from './BuyModal';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from '@/components/ui/dropdown-menu';

const projectTypes = ['all', 'forestry', 'renewable', 'methane', 'direct-capture', 'ocean'];

const Marketplace = () => {
  const [selectedType, setSelectedType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProject, setSelectedProject] = useState<CarbonProject | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [priceRange, setPriceRange] = useState<'all' | 'low' | 'medium' | 'high'>('all');
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'name'>('price-asc');

  const filteredProjects = sampleProjects.filter((project) => {
    const matchesType = selectedType === 'all' || project.type === selectedType;
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          project.country.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesVerified = !verifiedOnly || project.verified;
    const matchesPriceRange = priceRange === 'all' ||
      (priceRange === 'low' && project.pricePerTon < 20) ||
      (priceRange === 'medium' && project.pricePerTon >= 20 && project.pricePerTon < 50) ||
      (priceRange === 'high' && project.pricePerTon >= 50);
    return matchesType && matchesSearch && matchesVerified && matchesPriceRange;
  }).sort((a, b) => {
    switch (sortBy) {
      case 'price-asc':
        return a.pricePerTon - b.pricePerTon;
      case 'price-desc':
        return b.pricePerTon - a.pricePerTon;
      case 'name':
        return a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });


  const handleBuy = (project: CarbonProject) => {
    setSelectedProject(project);
  };

  const handleConfirmPurchase = (quantity: number) => {
    toast({
      title: "Credits Purchased",
      description: `Successfully purchased ${quantity} carbon credits. They have been added to your portfolio.`,
    });
    setSelectedProject(null);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl lg:text-4xl font-display font-bold text-foreground">
            Carbon Credit <span className="text-gradient">Marketplace</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Browse verified carbon offset projects from around the world
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="glass rounded-lg px-4 py-2">
            <p className="text-xs text-muted-foreground">Market Volume</p>
            <p className="text-lg font-bold text-foreground">${(marketStats.totalVolume / 1000000).toFixed(2)}M</p>
          </div>
          <div className="glass rounded-lg px-4 py-2">
            <p className="text-xs text-muted-foreground">Total Offset</p>
            <p className="text-lg font-bold text-success">{(marketStats.totalOffset / 1000).toFixed(0)}K tons</p>
          </div>
          <div className="glass rounded-lg px-4 py-2">
            <p className="text-xs text-muted-foreground">Avg. Price</p>
            <p className="text-lg font-bold text-foreground">
              ${marketStats.avgPrice.toFixed(2)}
              <span className="text-xs text-success ml-1">+{marketStats.priceChange}%</span>
            </p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search projects by name or country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-12 pr-4 bg-secondary border border-border rounded-xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="lg" className="gap-2">
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {(verifiedOnly || priceRange !== 'all') && (
                <Badge variant="default" className="ml-1 text-xs">
                  {(verifiedOnly ? 1 : 0) + (priceRange !== 'all' ? 1 : 0)}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>Filter Options</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuCheckboxItem
              checked={verifiedOnly}
              onCheckedChange={setVerifiedOnly}
            >
              Verified Projects Only
            </DropdownMenuCheckboxItem>
            <DropdownMenuSeparator />
            <DropdownMenuLabel className="text-xs text-muted-foreground">Price Range</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setPriceRange('all')}>
              {priceRange === 'all' && '✓ '}All Prices
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriceRange('low')}>
              {priceRange === 'low' && '✓ '}Under $20/ton
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriceRange('medium')}>
              {priceRange === 'medium' && '✓ '}$20 - $50/ton
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPriceRange('high')}>
              {priceRange === 'high' && '✓ '}Over $50/ton
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Type Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {projectTypes.map((type) => (
          <button
            key={type}
            onClick={() => setSelectedType(type)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 capitalize ${
              selectedType === type
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            {type === 'all' ? 'All Projects' : type.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground">
          Showing <span className="text-foreground font-medium">{filteredProjects.length}</span> projects
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Sort by:</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="gap-1">
                {sortBy === 'price-asc' ? 'Price: Low to High' : sortBy === 'price-desc' ? 'Price: High to Low' : 'Name'}
                <ChevronDown className="w-3 h-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setSortBy('price-asc')}>
                {sortBy === 'price-asc' && '✓ '}Price: Low to High
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy('price-desc')}>
                {sortBy === 'price-desc' && '✓ '}Price: High to Low
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy('name')}>
                {sortBy === 'name' && '✓ '}Name
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProjects.map((project, index) => (
          <ProjectCard
            key={project.id}
            project={project}
            onBuy={handleBuy}
            delay={index * 100}
          />
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No projects found matching your criteria.</p>
        </div>
      )}

      {/* Buy Modal */}
      {selectedProject && (
        <BuyModal
          project={selectedProject}
          onClose={() => setSelectedProject(null)}
          onConfirm={handleConfirmPurchase}
        />
      )}
    </div>
  );
};

export default Marketplace;
