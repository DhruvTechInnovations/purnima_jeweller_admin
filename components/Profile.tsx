"use client";

import { useEffect, useRef, useState } from "react";
import {
    Bell,
    LogOut,
    Settings,
    ChevronUp,
    Crown,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getNotifications, logout } from "@/lib/api/apiCalls";
export default function ProfilePopup({ SidebarOpen }: any) {
    const [open, setOpen] = useState(false);
    const router = useRouter();
    const popupRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            console.log("clicked:", event.target);
            console.log("inside:", popupRef.current?.contains(event.target as Node));
            if (
                popupRef.current &&
                !popupRef.current?.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        }

        document.addEventListener("click", handleClickOutside);

        return () => {
            document.removeEventListener(
                "click",
                handleClickOutside
            );
        };
    }, []);
    const { data, isLoading, error } = useQuery({
        queryKey: ['notifications'],
        queryFn: getNotifications,
        refetchInterval: 30000,
    })
    const notificationsList = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
            ? data.data
            : Array.isArray(data?.notifications)
                ? data.notifications
                : [];

    const unreadCount = notificationsList.filter(
        (notification: any) => !(notification.is_read ?? notification.isRead ?? false)
    ).length;
    const handleLogout = async () => {
        await logout();
        router.replace('/');
    }
    return (
        <div className="p-4 border-gray-200 relative" ref={popupRef}>
            {/* Profile Button */}
            <button
                // onClick={(prev) => setOpen(prev => !prev)}
                onClick={(e) => {
                    e.stopPropagation();
                    setOpen(prev => !prev);
                }}
                className="w-full flex items-center justify-between gap-3 px-2 py-2 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer z-100"
            >
                <div className="flex items-center gap-3">
                    {/* Avatar */}
                    {/* <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center">
                        A
                    </div> */}

                    {/* User Info */}

                    {SidebarOpen ? (
                        <div className="text-left cursor-pointer">
                            <div className="text-sm font-medium flex gap-2">
                                Admin User
                                <div className="relative">
                                    <Bell className="w-4 h-4" />

                                    {unreadCount > 0 && (
                                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] min-w-[16px] h-4 px-1 rounded-full flex items-center justify-center">
                                            {unreadCount}
                                        </span>
                                    )}
                                </div>
                            </div>

                            <p className="text-xs text-gray-500">
                                admin@purnimajeweller.com
                            </p>
                        </div>) : (<div><Crown className="w-4 h-4" /></div>)}
                </div>

                <ChevronUp
                    className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""
                        }`}
                />
            </button>

            {/* Popup Menu */}
            {open && (
                <div className="absolute w-40 bottom-20 left-4 right-4 bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden z-0">
                    <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-sm cursor-pointer"
                        onClick={() => { router.push('/notifications'); setOpen((prev) => !prev) }}
                    >
                        <Bell className="w-4 h-4" />
                        Notifications
                    </button>

                    <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-sm cursor-pointer">
                        <Settings className="w-4 h-4" />
                        Settings
                    </button>
                    <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 text-red-600 transition-colors text-sm cursor-pointer" onClick={handleLogout}>
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            )}
        </div>
    );
}