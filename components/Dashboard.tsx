"use client";
import { useEffect, useState } from 'react';
import { TrendingUp, Users, Package, FileText, IndianRupee } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { fetchDashboardAnalytics, updateGoldPrice, fetchGoldPrice, fetchOrdersAnalytics, fetchSchemeSubscribers } from '@/lib/api/apiCalls';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function Dashboard() {
    const [analytics, setAnalytics] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [selectedPriceType, setSelectedPriceType] = useState<'24k' | '22k' | '18k' | 'silver'>('24k');
    const [priceValue, setPriceValue] = useState<string>('');

    const queryClient = useQueryClient();

    const { data: goldPriceData, isLoading: fetchingPrice } = useQuery({
        queryKey: ['goldPrice'],
        queryFn: fetchGoldPrice,
    });

    // const { data: ordersData } = useQuery({
    //     queryKey: ['ordersAnalytics'],
    //     queryFn: fetchOrdersAnalytics,
    // });

    // const { data: subscribersData } = useQuery({
    //     queryKey: ['schemeSubscribers'],
    //     queryFn: fetchSchemeSubscribers,
    // });

    const priceHistory = goldPriceData?.data && Array.isArray(goldPriceData.data) ? goldPriceData.data : [];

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

    const updateGoldPriceMutation = useMutation({
        mutationFn: (data: { type: string; price: number }) => updateGoldPrice(data),
        onSuccess: () => {
            setPriceValue('');
            queryClient.invalidateQueries({ queryKey: ['goldPrice'] });
        },
        onError: (error) => {
            console.error('Failed to update price:', error);
        }
    });

    const handleUpdateGoldPrice = () => {
        if (!priceValue) return;
        updateGoldPriceMutation.mutate({
            type: selectedPriceType,
            price: Number(priceValue)
        });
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
                <p className="text-sm text-gray-500 mt-1 text-center">Welcome to <span className='font-semibold'> Purnima Jeweller </span>business admin portal</p>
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
                        <div className="text-2xl font-semibold">{analytics?.totalUsers ?? 0}</div>
                        <p className="text-xs text-green-600 mt-1">↑ KYC Rate: {analytics?.kycRate ?? 0}%</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-gray-600 flex items-center gap-2">
                            <Package className="w-4 h-4" />
                            Active Schemes / Subscribers
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* <div className="text-2xl font-semibold">{subscribersData?.totalSubscribers ?? analytics?.activeSchemes ?? 0}</div> */}
                        <p className="text-xs text-amber-600 mt-1">Scheme Subscribers</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-gray-600 flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Orders Created
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* <div className="text-2xl font-semibold">{ordersData?.ordersCreated ?? 0}</div> */}
                        <p className="text-xs text-blue-600 mt-1">Total orders placed</p>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm text-gray-600 flex items-center gap-2">
                            <IndianRupee className="w-4 h-4" />
                            Payment Successful
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {/* <div className="text-2xl font-semibold">{ordersData?.successfulPaymentsCount ?? 0}</div> */}
                        {/* <p className="text-xs text-green-600 mt-1">
                            Amount: ₹{((ordersData?.successfulPaymentsAmount ?? analytics?.totalRevenue ?? 0) / 100000).toFixed(1)}L
                        </p> */}
                    </CardContent>
                </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Gold Price Updater */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <IndianRupee className="w-5 h-5 text-amber-500" />
                            Update Today's Price
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-5">
                            {/* Select Metal / Karat Type Radio Group */}
                            <div>
                                <label className="text-sm font-medium text-gray-700 block mb-2">
                                    Select Price to Update
                                </label>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                    {[
                                        { id: '24k', label: '24K Gold', sub: 'Per gram' },
                                        { id: '22k', label: '22K Gold', sub: 'Per gram' },
                                        { id: '18k', label: '18K Gold', sub: 'Per gram' },
                                        { id: 'silver', label: 'Silver', sub: 'Per 10g' },
                                    ].map((option) => (
                                        <label
                                            key={option.id}
                                            className={`flex flex-col items-center justify-center p-3 rounded-lg border cursor-pointer transition-all ${selectedPriceType === option.id
                                                ? 'border-amber-500 bg-amber-50 text-amber-900 font-semibold shadow-sm'
                                                : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                                                }`}
                                        >
                                            <input
                                                type="radio"
                                                name="priceType"
                                                value={option.id}
                                                checked={selectedPriceType === option.id}
                                                onChange={() => {
                                                    setSelectedPriceType(option.id as '24k' | '22k' | '18k' | 'silver');
                                                    setPriceValue('');
                                                }}
                                                className="sr-only"
                                            />
                                            <span className="text-sm">{option.label}</span>
                                            <span className="text-xs text-gray-500 font-normal">{option.sub}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            {/* Dynamic Price Input Field */}
                            <div className="relative">
                                <label htmlFor="priceInput" className="text-sm font-medium text-gray-700 block mb-1">
                                    {selectedPriceType === '24k' && '24K Gold Price (per gram)'}
                                    {selectedPriceType === '22k' && '22K Gold Price (per gram)'}
                                    {selectedPriceType === '18k' && '18K Gold Price (per gram)'}
                                    {selectedPriceType === 'silver' && 'Silver Price (per 10 gram)'}
                                </label>
                                <div className="relative mt-1">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">₹</span>
                                    <input
                                        type="number"
                                        id="priceInput"
                                        value={priceValue}
                                        onChange={(e) => setPriceValue(e.target.value)}
                                        className="pl-8 pr-4 py-2.5 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none transition-colors"
                                        placeholder={
                                            selectedPriceType === '24k'
                                                ? 'Enter new 24K price e.g. 6500'
                                                : selectedPriceType === '22k'
                                                    ? 'Enter new 22K price e.g. 6000'
                                                    : selectedPriceType === '18k'
                                                        ? 'Enter new 18K price e.g. 5000'
                                                        : 'Enter new silver price e.g. 850'
                                        }
                                    />
                                </div>
                            </div>

                            {/* Update Button */}
                            <button
                                onClick={handleUpdateGoldPrice}
                                disabled={updateGoldPriceMutation.isPending || !priceValue}
                                className="w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-2.5 px-4 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {updateGoldPriceMutation.isPending
                                    ? 'Updating...'
                                    : `Update ${selectedPriceType === '24k' ? '24K Gold' : selectedPriceType === '22k' ? '22K Gold' : selectedPriceType === '18k' ? '18K Gold' : 'Silver'} Price`}
                            </button>

                            {/* {priceHistory.length > 0 && (
                                <div className="mt-4 border-t pt-4">
                                    <h4 className="text-sm font-medium text-gray-700 mb-2">Last 24 Hours History</h4>
                                    <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
                                        {priceHistory.map((item: any, index: number) => (
                                            <div key={index} className="flex flex-col text-sm p-3 bg-gray-50 rounded border space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <span className="font-medium text-gray-900">24K: ₹{item.price}</span>
                                                    <span className="text-gray-500 text-xs">
                                                        {new Date(new Date(item.updated_at).getTime() + 5.5 * 60 * 60 * 1000).toLocaleString('en-IN', {
                                                            hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short'
                                                        })}
                                                    </span>
                                                </div>
                                                <div className="text-gray-700 text-xs font-medium">

                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )} */}
                        </div>
                    </CardContent>
                </Card>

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
                                        <p className="text-sm text-amber-700"></p>
                                    </div>
                                    <TrendingUp className="w-5 h-5 text-amber-600" />
                                </div>
                            </button>

                            <button className="w-full p-4 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors text-left">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-blue-900">KYC Pending</p>
                                        <p className="text-sm text-blue-700"></p>
                                    </div>
                                    <Users className="w-5 h-5 text-blue-600" />
                                </div>
                            </button>

                            <button className="w-full p-4 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors text-left">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="font-medium text-red-900">Low Stock Alert</p>
                                        <p className="text-sm text-red-700">0 products need restock</p>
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
