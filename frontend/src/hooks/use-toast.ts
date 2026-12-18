import { useContext } from 'react';
import { ToastContext } from '@/lib/toast-context';

/** Show a short message at the bottom of the screen: useToast().show('Saved'). */
export function useToast() {
    return useContext(ToastContext);
}
