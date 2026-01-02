import { MapPin, Shield, Calendar } from 'lucide-react';
import { CarbonProject } from '@/types/carbon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface ProjectCardProps {
  project: CarbonProject;
  onBuy: (project: CarbonProject) => void;
  delay?: number;
}

const ProjectCard = ({ project, onBuy, delay = 0 }: ProjectCardProps) => {
  const availabilityPercentage = (project.availableCredits / project.totalCredits) * 100;

  return (
    <div 
      className="glass rounded-xl overflow-hidden group hover:shadow-glow transition-all duration-300 animate-fade-in"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Image placeholder */}
      <div className="h-40 bg-gradient-to-br from-secondary to-muted relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
        <div className="absolute bottom-3 left-3 flex gap-2">
          <Badge variant={project.type as any} className="capitalize">
            {project.type.replace('-', ' ')}
          </Badge>
        </div>
        <div className="absolute top-3 right-3">
          {project.verified && (
            <Badge variant="verified" className="flex items-center gap-1">
              <Shield className="w-3 h-3" />
              {project.verifier}
            </Badge>
          )}
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div>
          <h3 className="font-display font-semibold text-lg text-foreground group-hover:text-primary transition-colors">
            {project.name}
          </h3>
          <div className="flex items-center gap-1 text-muted-foreground text-sm mt-1">
            <MapPin className="w-3.5 h-3.5" />
            {project.location}, {project.country}
          </div>
        </div>

        <p className="text-sm text-muted-foreground line-clamp-2">
          {project.description}
        </p>

        {/* Availability bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Available credits</span>
            <span className="font-medium text-foreground">
              {project.availableCredits.toLocaleString()} / {project.totalCredits.toLocaleString()}
            </span>
          </div>
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-primary rounded-full transition-all duration-500"
              style={{ width: `${availabilityPercentage}%` }}
            />
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="w-3.5 h-3.5" />
          Vintage {project.vintage}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-border">
          <div>
            <p className="text-2xl font-display font-bold text-foreground">
              ${project.pricePerTon.toFixed(2)}
            </p>
            <p className="text-xs text-muted-foreground">per ton CO₂</p>
          </div>
          <Button variant="premium" onClick={() => onBuy(project)}>
            Buy Credits
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
