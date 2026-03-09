import { createContext, useState, useEffect, useContext } from 'react';
import type { ReactNode } from 'react';

interface UserContextType {
  username: string | null;
  setUsername: (name: string) => void;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [username, setUsernameState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUsername = localStorage.getItem('reportGeneratorUsername');
    if (storedUsername) {
      setUsernameState(storedUsername);
    }
    setLoading(false);
  }, []);

  const setUsername = (name: string) => {
    localStorage.setItem('reportGeneratorUsername', name);
    setUsernameState(name);
  };

  return (
    <UserContext.Provider value={{ username, setUsername, loading }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};