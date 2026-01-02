import { useState } from 'react';
import { X, Leaf, AlertCircle, CheckCircle } from 'lucide-react';
import { CarbonProject } from '@/types/carbon';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface BuyModalProps {
  project: CarbonProject;
  onClose: () => void;
  onConfirm: (quantity: number) => void;
}

const BuyModal = ({ project, onClose, onConfirm }: BuyModalProps) => {
  const [quantity, setQuantity] = useState(10);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const totalCost = quantity * project.pricePerTon;
  const co2Offset = quantity * project.co2OffsetPerCredit;

  const handlePurchase = async () => {
    setIsProcessing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsProcessing(false);
    setIsComplete(true);
    setTimeout(() => {
      onConfirm(quantity);
    }, 2000);
  };

  if (isComplete) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
        <div className="glass rounded-2xl p-8 max-w-md w-full text-center animate-scale-in">
          <div className="w-16 h-16 rounded-full bg-success/20 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-success" />
          </div>
          <h2 className="text-2xl font-display font-bold text-foreground mb-2">
            Purchase Complete!
          </h2>
          <p className="text-muted-foreground mb-4">
            You've successfully purchased {quantity} carbon credits from {project.name}
          </p>
          <div className="bg-secondary/50 rounded-lg p-4 mb-4">
            <p className="text-sm text-muted-foreground">CO₂ Offset</p>
            <p className="text-2xl font-bold text-success">{co2Offset} tons</p>
          </div>
          <p className="text-sm text-muted-foreground">
            Your credits have been added to your portfolio
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm animate-fade-in">
      <div className="glass rounded-2xl max-w-lg w-full overflow-hidden animate-scale-in">
        {/* Header */}
        <div className="relative p-6 border-b border-border">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-lg hover:bg-secondary transition-colors"
          >
            <X className="w-5 h-5 text-muted-foreground" />
          </button>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Leaf className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h2 className="text-xl font-display font-bold text-foreground">
                Buy Carbon Credits
              </h2>
              <p className="text-muted-foreground">{project.name}</p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Project Info */}
          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-xl">
            <div>
              <p className="text-sm text-muted-foreground">Price per credit</p>
              <p className="text-xl font-bold text-foreground">${project.pricePerTon.toFixed(2)}</p>
            </div>
            <Badge variant="verified">{project.verifier}</Badge>
          </div>

          {/* Quantity Selector */}
          <div>
            <label className="block text-sm font-medium text-foreground mb-3">
              Quantity (tons of CO₂)
            </label>
            <div className="flex items-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.max(1, quantity - 10))}
                disabled={quantity <= 1}
              >
                -
              </Button>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Math.min(project.availableCredits, parseInt(e.target.value) || 1)))}
                className="flex-1 h-12 text-center text-xl font-bold bg-secondary border border-border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <Button
                variant="outline"
                size="icon"
                onClick={() => setQuantity(Math.min(project.availableCredits, quantity + 10))}
                disabled={quantity >= project.availableCredits}
              >
                +
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              {project.availableCredits.toLocaleString()} credits available
            </p>
          </div>

          {/* Quick Select */}
          <div className="flex gap-2">
            {[10, 50, 100, 500].map((amt) => (
              <button
                key={amt}
                onClick={() => setQuantity(Math.min(project.availableCredits, amt))}
                className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                  quantity === amt
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                }`}
              >
                {amt}
              </button>
            ))}
          </div>

          {/* Summary */}
          <div className="space-y-3 p-4 bg-secondary/30 rounded-xl">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Credits</span>
              <span className="text-foreground">{quantity} × ${project.pricePerTon.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">CO₂ Offset</span>
              <span className="text-success font-medium">{co2Offset} tons</span>
            </div>
            <div className="h-px bg-border" />
            <div className="flex justify-between">
              <span className="font-medium text-foreground">Total</span>
              <span className="text-xl font-bold text-foreground">${totalCost.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          {/* Info Note */}
          <div className="flex items-start gap-3 p-3 bg-primary/5 border border-primary/20 rounded-lg">
            <AlertCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground">
              Carbon credits are verified by <span className="text-foreground font-medium">{project.verifier}</span> and represent {project.co2OffsetPerCredit} ton of CO₂ offset per credit.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-border flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            variant="premium" 
            className="flex-1" 
            onClick={handlePurchase}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <span className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Processing...
              </span>
            ) : (
              `Buy ${quantity} Credits`
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BuyModal;
