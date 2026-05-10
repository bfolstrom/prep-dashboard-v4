import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function handleFirestoreError(error: any, operationType: string, path: string | null, userId: string) {
  if (error?.code === 'permission-denied') {
    const errorInfo = {
      error: error.message,
      operationType,
      path,
      authInfo: {
        userId,
      }
    };
    console.error("Firestore Permission Error:", JSON.stringify(errorInfo, null, 2));
  } else {
    console.error(`Firestore ${operationType} Error:`, error);
  }
}
