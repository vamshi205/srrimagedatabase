import { useState, useCallback, useEffect } from 'react';
import { Activity, Image as ImageIcon } from 'lucide-react';
import { LoginScreen } from '@/components/ortho/LoginScreen';
import { ProcedureSelector } from '@/components/ortho/ProcedureSelector';
import { ProcedureImageGallery } from '@/components/ortho/ProcedureImageGallery';
import { useProcedures } from '@/hooks/useProcedures';
import { Procedure } from '@/types/procedure';

export default function OrthoApp() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { procedures, loading, procedureTypes, searchProcedures, fetchProcedures } = useProcedures();
  const [selectedProcedure, setSelectedProcedure] = useState<Procedure | null>(null);

  // Clear selection when user logs in
  useEffect(() => {
    if (isAuthenticated) {
      setSelectedProcedure(null);
    }
  }, [isAuthenticated]);

  const handleSelectProcedure = useCallback((procedure: Procedure) => {
    setSelectedProcedure(procedure);
  }, []);

  const handleClearSelection = useCallback(() => {
    setSelectedProcedure(null);
  }, []);

  if (!isAuthenticated) {
    return <LoginScreen onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-card/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg">SRR Ortho Implant</h1>
              <p className="text-xs text-muted-foreground">Image Database</p>
            </div>
          </div>
          {selectedProcedure && (
            <button
              onClick={handleClearSelection}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Clear Selection
            </button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {!selectedProcedure ? (
          <div className="glass-card rounded-xl p-4">
            <h2 className="font-display font-semibold text-lg mb-4">Select a Procedure</h2>
            {loading ? (
              <div className="py-12 text-center text-muted-foreground">Loading procedures...</div>
            ) : (
              <ProcedureSelector
                procedures={procedures}
                procedureTypes={procedureTypes}
                activeProcedureNames={[]}
                onSelectProcedure={handleSelectProcedure}
                searchProcedures={searchProcedures}
              />
            )}
          </div>
        ) : (
          <ProcedureImageGallery 
            procedure={selectedProcedure} 
            onBack={handleClearSelection}
            onRefresh={fetchProcedures}
          />
        )}
      </main>
    </div>
  );
}
