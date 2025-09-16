import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { type ReaderMode } from '@/hooks/useReaderSettings';
import { ScrollText, ArrowLeftRight, Settings } from 'lucide-react';
import { useState } from 'react';

interface ReaderModeSelectorProps {
  currentMode: ReaderMode;
  onModeChange: (mode: ReaderMode) => void;
}

export default function ReaderModeSelector({ currentMode, onModeChange }: ReaderModeSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const modes = [
    {
      id: 'horizontal' as ReaderMode,
      name: 'Standard',
      description: 'Scorrimento pagina per pagina',
      icon: ArrowLeftRight
    },
    {
      id: 'vertical' as ReaderMode,
      name: 'Verticale',
      description: 'Tutte le pagine in sequenza',
      icon: ScrollText
    }
  ];

  if (!isOpen) {
    return (
      <Button 
        variant="outline" 
        size="sm" 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2"
      >
        <Settings className="h-4 w-4" />
        Modalità Lettura
      </Button>
    );
  }

  return (
    <Card className="w-80">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-sm">Modalità di Lettura</h3>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setIsOpen(false)}
          >
            ✕
          </Button>
        </div>
        
        <div className="space-y-3">
          {modes.map((mode) => {
            const Icon = mode.icon;
            const isActive = currentMode === mode.id;
            
            return (
              <Button
                key={mode.id}
                variant={isActive ? "default" : "outline"}
                className="w-full justify-start p-4 h-auto"
                onClick={() => {
                  onModeChange(mode.id);
                  setIsOpen(false);
                }}
              >
                <div className="flex items-center gap-3 w-full">
                  <Icon className="h-5 w-5" />
                  <div className="text-left">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{mode.name}</span>
                      {isActive && <Badge variant="secondary" className="text-xs">Attivo</Badge>}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {mode.description}
                    </p>
                  </div>
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}