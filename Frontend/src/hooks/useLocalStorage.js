import { useState } from 'react';

/**
 * Custom hook to sync state with localStorage.
 * 
 * @param {string} key - The localStorage key
 * @param {*} initialValue - Fallback value if key is not found
 * @returns {[*, Function]} State and state-updater function
 */
export function useLocalStorage(key, initialValue) {
  // Read value initially
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Return helper function to update state and storage
  const setValue = (value) => {
    try {
      // Allow value to be a function so we have same API as useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  return [storedValue, setValue];
}
