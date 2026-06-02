"use client";

import { fetchNotifications } from "@/helpers/notifications";
import {
    useQuery,
    useQueryClient,
} from "@tanstack/react-query";

export default function NotificationsPage() {

    const queryClient = useQueryClient();

    type Notification = {
        id: string | number;
        title: string;
        message: string;
        is_read: boolean;
        time?: string;
    };

    const {
        data,
        isLoading,
        error,
    } = useQuery({
        queryKey: ["notifications"],
        queryFn: fetchNotifications,
        refetchInterval: 500000,
        refetchOnWindowFocus: true,
    });

    const notifications: Notification[] =
        data?.data || [];

    const handleNotificationClick = async (
        id: any
    ) => {

        try {

            const response = await fetch(
                `http://localhost:3005/api/v1/notifications/${id}/read`,
                {
                    method: "PATCH",
                }
            );

            if (!response.ok) {
                throw new Error(
                    "Failed to mark notification"
                );
            }

            // Refetch notifications
            queryClient.invalidateQueries({
                queryKey: ["notifications"],
            });

        } catch (error) {

            console.error(error);
        }
    };


    const handleMarkAllRead = async () => {

        try {

            const response = await fetch(
                "http://localhost:3005/api/v1/notifications/read-all",
                {
                    method: "PATCH",
                }
            );

            if (!response.ok) {
                throw new Error(
                    "Failed to mark all notifications"
                );
            }

            // Refetch notifications
            queryClient.invalidateQueries({
                queryKey: ["notifications"],
            });

        } catch (error) {

            console.error(error);
        }
    };


    if (isLoading) {

        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-gray-500">
                    Loading notifications...
                </p>
            </div>
        );
    }

    if (error) {

        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-red-500">
                    Failed to load notifications
                </p>
            </div>
        );
    }


    return (

        <div className="min-h-screen bg-[#f5f7fb] p-6">

            {/* Header */}
            <div className="mb-8 flex items-center justify-between">

                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Notifications
                    </h1>

                    <p className="mt-1 text-sm text-gray-500">
                        Stay updated with all activities
                    </p>
                </div>

                <button
                    onClick={handleMarkAllRead}
                    className="rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-lg hover:bg-orange-600 transition"
                >
                    Mark all as read
                </button>
            </div>

            {/* Notifications */}
            <div className="overflow-hidden rounded-3xl bg-white shadow-xl">

                <div className="divide-y divide-gray-100">

                    {notifications.length === 0 ? (

                        <div className="p-10 text-center text-gray-500">
                            No notifications available
                        </div>

                    ) : (

                        notifications.map((item, index) => (

                            <div
                                key={index}
                                onClick={() =>
                                    handleNotificationClick(item.id)
                                }
                                className={`flex cursor-pointer items-start gap-4 px-6 py-5 transition hover:bg-orange-50 ${!item.is_read
                                    ? "bg-orange-50"
                                    : "bg-white"
                                    }`}
                            >

                                {/* Icon */}
                                <div
                                    className={`mt-1 flex h-12 w-12 items-center justify-center rounded-2xl ${!item.is_read
                                        ? "bg-orange-100 text-orange-600"
                                        : "bg-gray-100 text-gray-500"
                                        }`}
                                >
                                    🔔
                                </div>

                                {/* Content */}
                                <div className="flex-1">

                                    <div className="flex items-center justify-between">

                                        <h2 className="text-base font-semibold text-gray-800">
                                            {item.title}
                                        </h2>

                                        {!item.is_read && (
                                            <span className="h-3 w-3 rounded-full bg-orange-500"></span>
                                        )}
                                    </div>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {item.message}
                                    </p>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}