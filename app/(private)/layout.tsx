// app/(dashboard)/layout.tsx

import Sidebar from "../components/Sidebar";
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({ children }: any) {
    const cookieStore = await cookies();
    // const token = cookieStore.get('admin_auth_token');
    const token = true
    if (!token) {
        console.log("token not found")
        redirect('/login');
    }
    console.log("token", token)
    return (
        <div className="flex h-screen overflow-hidden w-full">
            <Sidebar>
                {children}
            </Sidebar>
        </div>
    );
}