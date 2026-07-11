import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { twMerge } from 'tailwind-merge';

interface DrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

export const Drawer: React.FC<DrawerProps> = ({ open, onOpenChange, children }) => {
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Overlay Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-xs dark:bg-slate-950/50"
          />
          {children}
        </div>
      )}
    </AnimatePresence>
  );
};

interface DrawerContentProps extends React.HTMLAttributes<HTMLDivElement> {
  onOpenChange?: (open: boolean) => void;
}

export const DrawerContent = React.forwardRef<HTMLDivElement, DrawerContentProps>(
  ({ children, className, onOpenChange, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 220 }}
        className={twMerge(
          "relative z-50 h-full w-full max-w-lg bg-white p-6 shadow-2xl border-l border-slate-100 flex flex-col justify-between dark:bg-slate-950 dark:border-slate-800/80 overflow-y-auto",
          className
        )}
        {...props as any}
      >
        {onOpenChange && (
          <button
            onClick={() => onOpenChange(false)}
            className="absolute right-6 top-6 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition dark:hover:bg-slate-900 dark:hover:text-slate-100"
          >
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </button>
        )}
        <div className="flex-1 mt-6">
          {children}
        </div>
      </motion.div>
    );
  }
);
DrawerContent.displayName = "DrawerContent";
export const DrawerHeader: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={twMerge("flex flex-col space-y-1 mb-6", className)} {...props} />
);

export const DrawerTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, ...props }) => (
  <h2 className={twMerge("text-xl font-bold text-slate-900 dark:text-slate-50", className)} {...props} />
);

export const DrawerDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className, ...props }) => (
  <p className={twMerge("text-sm text-slate-500 dark:text-slate-400", className)} {...props} />
);

export const DrawerFooter: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, ...props }) => (
  <div className={twMerge("flex items-center space-x-2 border-t border-slate-100 dark:border-slate-800/40 pt-4 mt-6", className)} {...props} />
);
