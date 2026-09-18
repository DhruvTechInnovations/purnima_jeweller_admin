// import { createContext } from 'react';

// const authcontext = createContext('')

// const AuthProvider = ({children}:any) => {
//     return (
//         <authcontext.Provider value={{login,isauthen}}>
//             {children}
//         </authcontext.Provider>
//     )
// }
// export default AuthProvider


"use client";

import React, {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import axios from "axios";

import {
    setAccessToken,
    clearAccessToken
} from "@/services/authToken";


interface Admin {
    id: string;
    email: string;
    role: string;
}


interface AuthContextType {

    admin: Admin | null;

    loading: boolean;

    isAuthenticated: boolean;

    logout: () => void;
    setAdmin: (admin: Admin) => void;

}


const AuthContext = createContext<AuthContextType | null>(null);



export function AuthProvider({
    children
}: {
    children: React.ReactNode
}) {


    const [admin, setAdmin] = useState<Admin | null>(null);

    const [loading, setLoading] = useState(true);



    const validateSession = async () => {

        try {

            console.log('in try of validatesession')


            const response = await axios.post(
                "https://backend.purnimajeweller.com/api/v1/auth/admin/validate",
                {},
                {
                    withCredentials: true
                }
            );


            if (response.data.success) {
                console.log('in try of validate session', response.data)

                setAccessToken(
                    response.data.accessToken
                );


                setAdmin(
                    response.data.admin
                );

            }


        } catch (error) {

            console.log(
                "No active admin session"
            );

            clearAccessToken();

            setAdmin(null);


        } finally {

            setLoading(false);

        }

    };



    useEffect(() => {

        validateSession();

    }, []);




    const logout = async () => {

        try {


            await axios.post(
                "https://backend.purnimajeweller.com/api/v1/auth/admin/logout",
                {},
                {
                    withCredentials: true
                }
            );


        } catch (error) {

            console.log(
                "logout error",
                error
            );

        }
        finally {

            clearAccessToken();

            setAdmin(null);

        }

    };




    return (

        <AuthContext.Provider
            value={{
                admin,
                loading,
                isAuthenticated: !!admin,
                logout,
                setAdmin
            }}
        >

            {children}

        </AuthContext.Provider>

    );

}




export function useAuth() {

    const context = useContext(AuthContext);


    if (!context) {

        throw new Error(
            "useAuth must be used inside AuthProvider"
        );

    }


    return context;

}