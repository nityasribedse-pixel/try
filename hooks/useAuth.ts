
import { useState, useEffect } from 'react';
import { User } from '../types';

interface UserData {
    name: string;
    email: string;
}

export const useAuth = () => {
    const [user, setUser] = useState<User | null>(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('dreamPathUser');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const signIn = (userData: UserData) => {
        const newUser: User = { id: userData.email, name: userData.name, email: userData.email };
        localStorage.setItem('dreamPathUser', JSON.stringify(newUser));
        setUser(newUser);
    };

    const signOut = () => {
        localStorage.removeItem('dreamPathUser');
        setUser(null);
    };

    return { user, signIn, signOut };
};
