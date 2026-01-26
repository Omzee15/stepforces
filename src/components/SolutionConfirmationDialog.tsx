import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";

interface SolutionConfirmationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

/**
 * Confirmation dialog that warns the user before revealing the solution
 * This helps prevent accidental spoilers and encourages students to try solving first
 */
export function SolutionConfirmationDialog({
  open,
  onOpenChange,
  onConfirm,
}: SolutionConfirmationDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="h-10 w-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
            </div>
            <AlertDialogTitle className="text-xl">
              Are you sure you want to see the solution?
            </AlertDialogTitle>
          </div>
          <AlertDialogDescription className="text-base space-y-3">
            <p>
              Viewing the solution now might prevent you from learning effectively. 
              The best way to improve is to struggle with the problem a bit first.
            </p>
            <p className="font-medium text-foreground">
              Consider these alternatives:
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm ml-2">
              <li>Try working through the guided steps first</li>
              <li>Look at the hints provided in each step</li>
              <li>Think about the sample test cases</li>
              <li>Take a short break and come back with fresh eyes</li>
            </ul>
            <p className="text-muted-foreground text-sm mt-4">
              Once you view the solution, you can't unsee it. Are you ready to proceed?
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>No, let me try more</AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-yellow-600 hover:bg-yellow-700 text-white"
          >
            Yes, show solution
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
