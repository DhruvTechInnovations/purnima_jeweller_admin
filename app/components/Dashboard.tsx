"use client";
import { useEffect, useState } from 'react';
import { TrendingUp, Users, Package, FileText, IndianRupee } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { fetchDashboardAnalytics } from '@/lib/api/apiCalls';

export default function Dashboard() {
    const [analytics, setAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadAnalytics();
    }, []);

    const loadAnalytics = async () => {
        try {
            const res = await fetchDashboardAnalytics();
            const data = res.data;
            console.log(data, "Analytics");
            setAnalytics(data);
        } catch (error) {
            console.error('Failed to load analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }
    return (
        <div className="space-y-6 w-full px-4 sm:px-6 lg:px-8">
            <div className='flex flex-col items-center justify-center'>
                <h2 className="text-2xl font-semibold text-gray-900 text-center mb-2 mt-4">Dashboard Overview</h2>
                <p className="text-sm text-gray-500 mt-1 text-center">Welcome to <span className='font-semibold'> Purnima Jeweller</span>business admin portal</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-gray-600 flex items-center gap-2">
                            <Users className="w-4 h-4" />
                            Total Users
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-semibold">{analytics.totalUsers}</div>
                        <p className="text-xs text-green-600 mt-1">↑ KYC Rate: {analytics.kycRate}%</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-gray-600 flex items-center gap-2">
                            <Package className="w-4 h-4" />
                            Active Schemes
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-semibold">{analytics?.activeSchemes}</div>
                        <p className="text-xs text-gray-500 mt-1">Enrollment programs</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-gray-600 flex items-center gap-2">
                            <IndianRupee className="w-4 h-4" />
                            Total Revenue
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-semibold">₹{(analytics.totalRevenue / 100000).toFixed(1)}L</div>
                        <p className="text-xs text-green-600 mt-1">↑ 12.5% vs last month</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-gray-600 flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Enquiries
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl font-semibold">{analytics.totalEnquiries}</div>
                        <p className="text-xs text-amber-600 mt-1">This month</p>
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* <Card>
                    <CardHeader>
                        <CardTitle>Gold Price vs Enquiries</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <ResponsiveContainer width="100%" height={300}>
                            <LineChart data={analytics.goldPriceVsEnquiries}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="month" />
                                <YAxis yAxisId="left" />
                                <YAxis yAxisId="right" orientation="right" />
                                <Tooltip />
                                <Legend />
                                <Line yAxisId="left" type="monotone" dataKey="goldPrice" stroke="#f59e0b" name="Gold Price (₹/g)" />
                                <Line yAxisId="right" type="monotone" dataKey="enquiries" stroke="#3b82f6" name="Enquiries" />
                            </LineChart>
                        </ResponsiveContainer>
                    </CardContent>
                </Card> */}

                <Card>
                    <CardHeader>
                        <CardTitle>Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-3">
                            <button className="w-full p-4 bg-amber-50 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors text-left">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-amber-900">New Quote Requests</p>
                                        <p className="text-sm text-amber-700">12 pending reviews</p>
                                    </div>
                                    <TrendingUp className="w-5 h-5 text-amber-600" />
                                </div>
                            </button>

                            <button className="w-full p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-left">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-blue-900">KYC Pending</p>
                                        <p className="text-sm text-blue-700">23 awaiting approval</p>
                                    </div>
                                    <Users className="w-5 h-5 text-blue-600" />
                                </div>
                            </button>

                            <button className="w-full p-4 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors text-left">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-red-900">Low Stock Alert</p>
                                        <p className="text-sm text-red-700">5 products need restock</p>
                                    </div>
                                    <Package className="w-5 h-5 text-red-600" />
                                </div>
                            </button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
