import { AlertTriangle, X } from "lucide-react";
import { Button } from "./button";

interface ErrorBoundaryProps {
  isVisible: boolean;
  message: string;
  onClose: () => void;
  onRetry?: () => void;
}

export function ErrorBoundary({ isVisible, message, onClose, onRetry }: ErrorBoundaryProps) {
  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md mx-4 shadow-2xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <AlertTriangle className="h-5 w-5 text-red-500" />
          </div>
          <h4 className="text-lg font-semibold text-foreground">Enhancement Error</h4>
        </div>
        <p className="text-muted-foreground mb-4">{message}</p>
        <div className="flex justify-end space-x-3">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          {onRetry && (
            <Button onClick={onRetry}>
              Try Again
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
