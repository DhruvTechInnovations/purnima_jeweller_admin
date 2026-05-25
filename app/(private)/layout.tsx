// app/(dashboard)/layout.tsx

import Sidebar from "../components/Sidebar";

export default function DashboardLayout({ children }: any) {
    return (
        <div className="flex h-screen overflow-hidden w-full">
            <Sidebar>
                {children}
            </Sidebar>
        </div>
    );
}