// // // app/(dashboard)/layout.tsx

// // import Sidebar from "../components/Sidebar";
// // import { cookies } from 'next/headers';
// // import { redirect } from 'next/navigation';

// // export default async function DashboardLayout({ children }: any) {
// //     // const cookieStore = await cookies();
// //     // // const token = cookieStore.get('admin_auth_token');
// //     // const token = true
// //     // if (!token) {
// //     //     console.log("token not found")
// //     //     redirect('/login');
// //     // }
// //     // console.log("token", token)
// //     return (
// //         <div className="flex h-screen overflow-hidden w-full">
// //             <Sidebar>
// //                 {children}
// //             </Sidebar>
// //         </div>
// //     );
// // }

// "use client";

// import { useEffect } from "react";
// import { useRouter } from "next/navigation";
// import Sidebar from "../../components/Sidebar";
// import { useAuth } from "@/providers/Auth_provider";

// export default function DashboardLayout({
//     children,
// }: {
//     children: React.ReactNode;
// }) {
//     const {
//         loading,
//         isAuthenticated,
//     } = useAuth();

//     const router = useRouter();

//     useEffect(() => {
//         if (!loading && !isAuthenticated) {
//             router.replace("/dashboard");
//         }
//     }, [loading, isAuthenticated, router]);

//     if (loading) {
//         return (
//             <div className="flex h-screen items-center justify-center">
//                 Loading...
//             </div>
//         );
//     }

//     if (!isAuthenticated) {
//         return null;
//     }

//     return (
//         <div className="flex h-screen overflow-hidden w-full">
//             <Sidebar>
//                 {children}
//             </Sidebar>
//         </div>
//     );
// }

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "../../components/Sidebar";
import { useAuth } from "@/providers/Auth_provider";

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {

    const {
        loading,
        isAuthenticated,
    } = useAuth();

    const router = useRouter();


    useEffect(() => {

        if (!loading && !isAuthenticated) {
            router.replace("/");
        }

    }, [loading, isAuthenticated, router]);



    if (loading) {
        return (
            <div className="flex h-screen items-center justify-center">
                Loading...
            </div>
        );
    }


    if (!isAuthenticated) {
        return null;
    }


    return (
        <div className="flex h-screen overflow-hidden w-full">
            <Sidebar>
                {children}
            </Sidebar>
        </div>
    );
}