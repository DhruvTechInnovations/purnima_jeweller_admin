"use client";

import { useState } from "react";
import {
    LayoutDashboard,
    Users,
    MessageSquare,
    Gift,
    Package,
    FileText,
    Megaphone,
    BarChart3,
    Menu,
    X,
    Crown,
    Receipt,
} from "lucide-react";

import { Button } from "./ui/button";
import ProfilePopup from "./Profile";
import { useRouter, usePathname } from "next/navigation";

const menuItems = [
    {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard,
    },
    {
        id: "customers",
        label: "Customer KYC",
        icon: Users,
    },
    {
        id: "analytics",
        label: "Analytics & Reports",
        icon: BarChart3,
    },
    {
        id: "schemes",
        label: "Schemes",
        icon: Gift,
    },
    {
        id: "scheme-payment",
        label: "Manual Scheme Payment",
        icon: Receipt,
    },
    {
        id: "products",
        label: "Catalogue Management",
        icon: Package,
    },
    {
        id: "campaigns",
        label: "Loyalty & Campaigns (Adv)",
        icon: Megaphone,
    },
    {
        id: "enquiries",
        label: "Enquiries (Adv)",
        icon: MessageSquare,
    },
    {
        id: "quotes",
        label: "Quotes & Pricing (Adv)",
        icon: FileText,
    },
];

export default function Sidebar({
    children,
}: {
    children?: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    return (
        <div className="fixed inset-0 flex h-screen overflow-hidden bg-gray-50">
            {/* Sidebar */}
            <aside
                className={`
                    ${sidebarOpen ? "w-72" : "w-20"}
                    flex-shrink-0
                    h-screen
                    bg-white
                    border-r
                    border-gray-200
                    transition-all
                    duration-0
                    flex
                    flex-col
                    z-20
                `}
            >
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-4 min-h-[72px]">
                    {sidebarOpen && (
                        <div>
                            <h1 className="text-lg font-semibold text-gray-900">
                                Purnima Jeweller
                            </h1>

                            <p className="text-sm text-gray-500">
                                Management Portal
                            </p>
                        </div>
                    )}

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() =>
                            setSidebarOpen(!sidebarOpen)
                        }
                    >
                        {sidebarOpen ? (
                            <X className="w-5 h-5" />
                        ) : (
                            <Menu className="w-5 h-5" />
                        )}
                    </Button>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto p-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;

                        const isActive = pathname === `/${item.id}` || pathname?.startsWith(`/${item.id}/`);

                        return (
                            <button
                                key={item.id}
                                className={`
                                    w-full
                                    flex
                                    items-center
                                    px-4
                                    py-3
                                    rounded-lg
                                    mb-1
                                    transition-all
                                    duration-0
                                    cursor-pointer
                                    ${isActive
                                        ? "bg-amber-50 text-amber-700 border border-amber-200 font-semibold"
                                        : "text-gray-700 hover:bg-gray-50"
                                    }
                                    ${sidebarOpen
                                        ? "justify-start gap-3"
                                        : "justify-center"
                                    }
                                `}
                                onClick={() => router.replace(`/${item.id}`)}
                            >
                                <Icon className="w-5 h-5 flex-shrink-0" />

                                {sidebarOpen && (
                                    <span className="text-sm whitespace-nowrap">
                                        {item.label}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </nav>

                {/* Footer */}


                <div className="p-4 border-t border-gray-200">
                    <div
                        className={`flex items-center ${sidebarOpen
                            ? "justify-start"
                            : "justify-center"
                            }`}
                    >
                        <ProfilePopup SidebarOpen={sidebarOpen} />
                    </div>
                </div>

            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col overflow-hidden">
                <main className="flex-1 overflow-y-auto">
                    {children}
                </main>
            </div>
        </div>
    );
}