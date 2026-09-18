"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
} from "@/lib/api/apiCalls";
import {
    Bell,
    UserCheck,
    ShieldAlert,
    CheckCheck,
    Search,
    ArrowRight,
    Clock,
    Sparkles,
    RefreshCw,
    SlidersHorizontal,
    Inbox,
    AlertCircle,
    CheckCircle2,
    Gift,
    FileText,
} from "lucide-react";

export type NotificationItem = {
    id: string | number;
    title?: string;
    message?: string;
    is_read?: boolean;
    isRead?: boolean;
    time?: string;
    createdAt?: string;
    created_at?: string;
    type?: string;
    category?: string;
    link?: string;
};

export default function NotificationsPage() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const [activeTab, setActiveTab] = useState<"all" | "unread" | "kyc" | "system">("all");
    const [searchQuery, setSearchQuery] = useState("");
    const [isMarkingAll, setIsMarkingAll] = useState(false);
    const [markingId, setMarkingId] = useState<string | number | null>(null);

    const { data, isLoading, isFetching, error } = useQuery({
        queryKey: ["notifications"],
        queryFn: getNotifications,
        refetchInterval: 60000,
        refetchOnWindowFocus: true,
    });

    // Extract raw array safely from response
    const rawNotifications: NotificationItem[] = useMemo(() => {
        if (!data) return [];
        if (Array.isArray(data)) return data;
        if (Array.isArray(data?.data)) return data.data;
        if (Array.isArray(data?.notifications)) return data.notifications;
        return [];
    }, [data]);

    // Unread count
    const unreadCount = useMemo(() => {
        return rawNotifications.filter(
            (item) => !(item.is_read ?? item.isRead ?? false)
        ).length;
    }, [rawNotifications]);

    // KYC notifications count
    const kycCount = useMemo(() => {
        return rawNotifications.filter((item) => {
            const text = `${item.title || ""} ${item.message || ""} ${item.type || ""}`.toLowerCase();
            return text.includes("kyc") || text.includes("verif") || text.includes("document");
        }).length;
    }, [rawNotifications]);

    // Filter & search notifications
    const filteredNotifications = useMemo(() => {
        return rawNotifications.filter((item) => {
            const isRead = item.is_read ?? item.isRead ?? false;
            const text = `${item.title || ""} ${item.message || ""} ${item.type || ""}`.toLowerCase();
            const query = searchQuery.toLowerCase().trim();

            // Tab filtering
            if (activeTab === "unread" && isRead) return false;
            if (activeTab === "kyc") {
                const isKyc = text.includes("kyc") || text.includes("verif") || text.includes("document") || text.includes("user");
                if (!isKyc) return false;
            }
            if (activeTab === "system") {
                const isSystem = text.includes("system") || text.includes("alert") || text.includes("price") || text.includes("scheme");
                if (!isSystem) return false;
            }

            // Search query matching
            if (query && !text.includes(query)) return false;

            return true;
        });
    }, [rawNotifications, activeTab, searchQuery]);

    // Notification click -> Mark read & navigate to KYC page
    const handleNotificationClick = async (item: NotificationItem) => {
        const isRead = item.is_read ?? item.isRead ?? false;
        
        if (!isRead && item.id !== undefined && item.id !== null) {
            try {
                setMarkingId(item.id);
                await markNotificationAsRead(item.id);
                queryClient.invalidateQueries({ queryKey: ["notifications"] });
            } catch (err) {
                console.error("Failed to mark notification read:", err);
            } finally {
                setMarkingId(null);
            }
        }

        // Navigate to Customer KYC Page (or specified link)
        const targetUrl = item.link || "/customers";
        router.push(targetUrl);
    };

    // Mark single item read without navigation
    const handleMarkSingleRead = async (e: React.MouseEvent, id: string | number) => {
        e.stopPropagation();
        try {
            setMarkingId(id);
            await markNotificationAsRead(id);
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        } catch (err) {
            console.error("Failed to mark notification read:", err);
        } finally {
            setMarkingId(null);
        }
    };

    // Mark all as read
    const handleMarkAllRead = async () => {
        if (unreadCount === 0) return;
        try {
            setIsMarkingAll(true);
            await markAllNotificationsAsRead();
            queryClient.invalidateQueries({ queryKey: ["notifications"] });
        } catch (err) {
            console.error("Failed to mark all read:", err);
        } finally {
            setIsMarkingAll(false);
        }
    };

    // Refresh query
    const handleRefresh = () => {
        queryClient.invalidateQueries({ queryKey: ["notifications"] });
    };

    // Formatter for relative timestamps
    const formatTime = (timeStr?: string, createdAt?: string, created_at?: string) => {
        const str = timeStr || createdAt || created_at;
        if (!str) return "Recently";
        
        try {
            const date = new Date(str);
            if (isNaN(date.getTime())) return str; // If string like "5 min ago"
            
            const now = new Date();
            const diffMs = now.getTime() - date.getTime();
            const diffMins = Math.floor(diffMs / 60000);
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

            if (diffMins < 1) return "Just now";
            if (diffMins < 60) return `${diffMins}m ago`;
            if (diffHours < 24) return `${diffHours}h ago`;
            if (diffDays < 7) return `${diffDays}d ago`;
            
            return date.toLocaleDateString("en-IN", {
                month: "short",
                day: "numeric",
            });
        } catch {
            return str;
        }
    };

    // Dynamic icon & badge styling based on notification content
    const getNotificationStyle = (item: NotificationItem) => {
        const text = `${item.title || ""} ${item.message || ""} ${item.type || ""}`.toLowerCase();
        
        if (text.includes("kyc") || text.includes("verif") || text.includes("document") || text.includes("user")) {
            return {
                icon: UserCheck,
                iconBg: "bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-amber-200",
                badgeText: "KYC Verification",
                badgeBg: "bg-amber-100 text-amber-800 border-amber-200",
                actionText: "Review KYC Submission",
            };
        }
        if (text.includes("scheme") || text.includes("gold") || text.includes("price") || text.includes("loyalty")) {
            return {
                icon: Gift,
                iconBg: "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-200",
                badgeText: "Scheme / Loyalty",
                badgeBg: "bg-emerald-100 text-emerald-800 border-emerald-200",
                actionText: "View Details",
            };
        }
        if (text.includes("alert") || text.includes("security") || text.includes("urgent") || text.includes("fail")) {
            return {
                icon: ShieldAlert,
                iconBg: "bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-rose-200",
                badgeText: "System Alert",
                badgeBg: "bg-rose-100 text-rose-800 border-rose-200",
                actionText: "Check Alert",
            };
        }
        return {
            icon: Bell,
            iconBg: "bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-amber-100",
            badgeText: "General Activity",
            badgeBg: "bg-blue-100 text-blue-800 border-blue-200",
            actionText: "View KYC",
        };
    };

    return (
        <div className="min-h-screen bg-slate-50/70 p-4 md:p-8">
            <div className="max-w-6xl mx-auto space-y-6">

                {/* Header Banner */}
                <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
                    <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-amber-50 rounded-full blur-3xl opacity-60 pointer-events-none" />
                    
                    <div className="space-y-2 z-10">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center font-semibold">
                                <Bell className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-semibold tracking-wider uppercase text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/60">
                                Management Hub
                            </span>
                        </div>

                        <div className="flex items-baseline gap-3">
                            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">
                                Notifications Center
                            </h1>
                            {unreadCount > 0 && (
                                <span className="bg-amber-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full shadow-sm shadow-amber-500/30 animate-pulse">
                                    {unreadCount} new
                                </span>
                            )}
                        </div>

                        <p className="text-sm text-slate-500 max-w-xl">
                            Track user KYC updates, pending customer verifications, scheme activities, and system alerts in real time.
                        </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-3 z-10 flex-wrap">
                        <button
                            onClick={handleRefresh}
                            disabled={isFetching}
                            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-medium text-sm transition-all shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
                        >
                            <RefreshCw className={`w-4 h-4 ${isFetching ? "animate-spin text-amber-600" : "text-slate-500"}`} />
                            <span>Refresh</span>
                        </button>

                        <button
                            onClick={handleMarkAllRead}
                            disabled={isMarkingAll || unreadCount === 0}
                            className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-md active:scale-95 cursor-pointer ${
                                unreadCount > 0
                                    ? "bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white shadow-amber-500/25"
                                    : "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
                            }`}
                        >
                            {isMarkingAll ? (
                                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                            ) : (
                                <CheckCheck className="w-4 h-4" />
                            )}
                            <span>Mark all as read</span>
                        </button>
                    </div>
                </div>

                {/* Filter Tabs & Search Bar */}
                <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                    
                    {/* Tabs */}
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
                        <button
                            onClick={() => setActiveTab("all")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                                activeTab === "all"
                                    ? "bg-slate-900 text-white shadow-sm"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            <span>All</span>
                            <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                                activeTab === "all" ? "bg-slate-700 text-slate-200" : "bg-slate-200/80 text-slate-600"
                            }`}>
                                {rawNotifications.length}
                            </span>
                        </button>

                        <button
                            onClick={() => setActiveTab("unread")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                                activeTab === "unread"
                                    ? "bg-amber-500 text-white shadow-sm shadow-amber-500/20"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            <span>Unread</span>
                            {unreadCount > 0 && (
                                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                                    activeTab === "unread" ? "bg-amber-600 text-white" : "bg-amber-100 text-amber-800"
                                }`}>
                                    {unreadCount}
                                </span>
                            )}
                        </button>

                        <button
                            onClick={() => setActiveTab("kyc")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                                activeTab === "kyc"
                                    ? "bg-amber-600 text-white shadow-sm shadow-amber-600/20"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>KYC Requests</span>
                            {kycCount > 0 && (
                                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                                    activeTab === "kyc" ? "bg-amber-700 text-white" : "bg-amber-100 text-amber-900"
                                }`}>
                                    {kycCount}
                                </span>
                            )}
                        </button>

                        <button
                            onClick={() => setActiveTab("system")}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                                activeTab === "system"
                                    ? "bg-slate-900 text-white shadow-sm"
                                    : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            <ShieldAlert className="w-3.5 h-3.5" />
                            <span>System Alerts</span>
                        </button>
                    </div>

                    {/* Search Input */}
                    <div className="relative min-w-[240px]">
                        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search notifications..."
                            className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/30 focus:border-amber-500 transition-all"
                        />
                    </div>
                </div>

                {/* Notifications List Container */}
                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
                    
                    {/* Error State */}
                    {error && (
                        <div className="p-12 text-center space-y-3">
                            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-500 mx-auto flex items-center justify-center">
                                <AlertCircle className="w-6 h-6" />
                            </div>
                            <h3 className="text-base font-semibold text-slate-800">
                                Failed to fetch notifications
                            </h3>
                            <p className="text-sm text-slate-500 max-w-md mx-auto">
                                We encountered an error contacting the notifications backend server. Please check your network connection and try again.
                            </p>
                            <button
                                onClick={handleRefresh}
                                className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition-all cursor-pointer"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Retry Loading
                            </button>
                        </div>
                    )}

                    {/* Loading Skeleton */}
                    {isLoading && !error && (
                        <div className="divide-y divide-slate-100">
                            {[1, 2, 3, 4, 5].map((idx) => (
                                <div key={idx} className="p-6 flex items-start gap-4 animate-pulse">
                                    <div className="w-12 h-12 rounded-2xl bg-slate-100 flex-shrink-0" />
                                    <div className="flex-1 space-y-2">
                                        <div className="h-4 bg-slate-100 rounded w-1/3" />
                                        <div className="h-3 bg-slate-100 rounded w-3/4" />
                                    </div>
                                    <div className="w-16 h-3 bg-slate-100 rounded" />
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Empty State */}
                    {!isLoading && !error && filteredNotifications.length === 0 && (
                        <div className="p-16 text-center space-y-4">
                            <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 mx-auto flex items-center justify-center border border-amber-100">
                                <Inbox className="w-8 h-8" />
                            </div>
                            <div className="space-y-1">
                                <h3 className="text-lg font-semibold text-slate-800">
                                    No notifications found
                                </h3>
                                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                                    {searchQuery || activeTab !== "all"
                                        ? "No items match your active filters or search phrase."
                                        : "You're all caught up! All user requests and activities have been reviewed."}
                                </p>
                            </div>
                            {(searchQuery || activeTab !== "all") && (
                                <button
                                    onClick={() => {
                                        setActiveTab("all");
                                        setSearchQuery("");
                                    }}
                                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 transition-all cursor-pointer"
                                >
                                    Reset Filters
                                </button>
                            )}
                        </div>
                    )}

                    {/* Notification Cards List */}
                    {!isLoading && !error && filteredNotifications.length > 0 && (
                        <div className="divide-y divide-slate-100">
                            {filteredNotifications.map((item, index) => {
                                const isRead = item.is_read ?? item.isRead ?? false;
                                const style = getNotificationStyle(item);
                                const IconComponent = style.icon;
                                const isCurrentlyMarking = markingId === item.id;

                                return (
                                    <div
                                        key={item.id || index}
                                        onClick={() => handleNotificationClick(item)}
                                        className={`group relative p-5 md:p-6 transition-all duration-200 cursor-pointer flex items-start gap-4 border-l-4 ${
                                            !isRead
                                                ? "bg-amber-50/40 hover:bg-amber-50/80 border-l-amber-500"
                                                : "bg-white hover:bg-slate-50/80 border-l-transparent"
                                        }`}
                                    >
                                        {/* Left Icon Badge */}
                                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm transition-transform group-hover:scale-105 ${style.iconBg}`}>
                                            <IconComponent className="w-6 h-6" />
                                        </div>

                                        {/* Main Content Area */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-3 mb-1">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h3 className={`text-base font-semibold tracking-tight ${
                                                        !isRead ? "text-slate-900" : "text-slate-700"
                                                    }`}>
                                                        {item.title || "Notification Update"}
                                                    </h3>
                                                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${style.badgeBg}`}>
                                                        {style.badgeText}
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2 flex-shrink-0">
                                                    <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                                                        <Clock className="w-3 h-3" />
                                                        {formatTime(item.time, item.createdAt, item.created_at)}
                                                    </span>
                                                    {!isRead && (
                                                        <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50 animate-ping" />
                                                    )}
                                                </div>
                                            </div>

                                            <p className="text-sm text-slate-600 leading-relaxed font-normal line-clamp-2">
                                                {item.message || "Click to open and review customer details on the KYC page."}
                                            </p>

                                            {/* Action bar on hover / footer */}
                                            <div className="mt-3 flex items-center justify-between text-xs pt-1">
                                                <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700 group-hover:text-amber-800 transition-colors">
                                                    <span>{style.actionText}</span>
                                                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                                                </span>

                                                {!isRead && (
                                                    <button
                                                        onClick={(e) => handleMarkSingleRead(e, item.id)}
                                                        disabled={isCurrentlyMarking}
                                                        className="opacity-0 group-hover:opacity-100 transition-opacity text-xs font-medium text-slate-400 hover:text-slate-700 px-2 py-1 rounded bg-white hover:bg-slate-100 border border-slate-200 flex items-center gap-1 cursor-pointer"
                                                        title="Mark as Read"
                                                    >
                                                        {isCurrentlyMarking ? (
                                                            <RefreshCw className="w-3 h-3 animate-spin text-amber-600" />
                                                        ) : (
                                                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                                        )}
                                                        <span>Mark read</span>
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Footer count summary */}
                    {!isLoading && !error && filteredNotifications.length > 0 && (
                        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                            <span>Showing <strong>{filteredNotifications.length}</strong> of {rawNotifications.length} notifications</span>
                            <span className="flex items-center gap-1">
                                Click any notification to navigate to Customer KYC Verification page
                            </span>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}