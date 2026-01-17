
import { useState, useEffect } from 'react';
import { User } from '../types';

export const useAuth = () => {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('dreamPathUser');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const signIn = () => {
        const mockUser: User = { id: '123', name: 'Learner' };
        localStorage.setItem('dreamPathUser', JSON.stringify(mockUser));
        setUser(mockUser);
    };

    const signOut = () => {
        localStorage.removeItem('dreamPathUser');
        setUser(null);
    };

    return { user, signIn, signOut };
};
