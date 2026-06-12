import * as React from "react";

type Toast = {
  id: string;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

type ToastInput = Omit<Toast, "id"> & { id?: string };

let memoryState: Toast[] = [];
const listeners: Array<(state: Toast[]) => void> = [];

const notify = () => listeners.forEach((listener) => listener(memoryState));

export function toast(input: ToastInput) {
  const id = input.id ?? String(Date.now());
  const nextToast: Toast = {
    ...input,
    id,
    open: input.open ?? true,
  };

  memoryState = [nextToast, ...memoryState].slice(0, 5);
  notify();

  return {
    id,
    dismiss: () => dismiss(id),
    update: (props: ToastInput) => update(id, props),
  };
}

export function dismiss(id?: string) {
  memoryState = id
    ? memoryState.map((item) => (item.id === id ? { ...item, open: false } : item))
    : memoryState.map((item) => ({ ...item, open: false }));
  notify();
}

export function update(id: string, props: ToastInput) {
  memoryState = memoryState.map((item) =>
    item.id === id ? { ...item, ...props, id } : item,
  );
  notify();
}

export function useToast() {
  const [toasts, setToasts] = React.useState<Toast[]>(memoryState);

  React.useEffect(() => {
    listeners.push(setToasts);
    return () => {
      const index = listeners.indexOf(setToasts);
      if (index > -1) listeners.splice(index, 1);
    };
  }, []);

  return { toasts, toast, dismiss };
}
