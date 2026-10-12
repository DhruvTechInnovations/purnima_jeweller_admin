"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
    IndianRupee,
    User,
    Phone,
    Gift,
    Calendar,
    Clock,
    Hash,
    CreditCard,
    CheckCircle2,
    Plus,
    Search,
    RefreshCw,
    FileSpreadsheet,
    Receipt,
    Sparkles,
    Check,
    UploadCloud,
    ImageIcon,
    FileText,
    Eye,
    Trash2,
    ExternalLink,
    Camera
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { fetchKYCUsers, recordManualSchemePayment, fetchManualSchemePayments, fetchManualPaymentReceipt } from "@/lib/api/apiCalls";

interface CustomerOption {
    id: string;
    name: string;
    phone: string;
}

interface SchemeOption {
    id: string;
    name: string;
    monthlyAmount?: number;
}

interface PaymentRecord {
    id: string;
    receiptNo: string;
    registrationId?: string;
    name: string;
    phoneNumber: string;
    schemeName: string;
    amount: number;
    date: string;
    time: string;
    installmentNumber: number;
    paymentMethod: string;
    transactionRef: string;
    status: "Completed" | "Pending" | "Verified";
    receiptImageKey?: string;
    receiptImageUrl?: string;
    receiptUrl?: string;
    createdAt: string;
}

// Initial sample payments for demonstration and initial state fallback
const initialPayments: PaymentRecord[] = [
    // {
    //     id: "PAY-1001",
    //     receiptNo: "REC-2026-001",
    //     name: "Rahul Sharma",
    //     phoneNumber: "+91 98765 43210",
    //     schemeName: "Easy Gold Scheme",
    //     amount: 5000,
    //     date: new Date().toISOString().split("T")[0],
    //     time: "10:30",
    //     installmentNumber: 3,
    //     paymentMethod: "UPI",
    //     transactionRef: "UPI9842109852",
    //     status: "Completed",
    //     createdAt: new Date().toISOString(),
    // },
    // {
    //     id: "PAY-1002",
    //     receiptNo: "REC-2026-002",
    //     name: "Priya Patel",
    //     phoneNumber: "+91 98123 45678",
    //     schemeName: "Swarna Wings Scheme",
    //     amount: 10000,
    //     date: new Date().toISOString().split("T")[0],
    //     time: "11:45",
    //     installmentNumber: 5,
    //     paymentMethod: "Cash",
    //     transactionRef: "CASH-STORE-04",
    //     status: "Verified",
    //     createdAt: new Date().toISOString(),
    // },
    // {
    //     id: "PAY-1003",
    //     receiptNo: "REC-2026-003",
    //     name: "Amit Kumar",
    //     phoneNumber: "+91 97654 32109",
    //     schemeName: "Swarna Sanchay Scheme",
    //     amount: 15000,
    //     date: new Date(Date.now() - 86400000).toISOString().split("T")[0],
    //     time: "16:20",
    //     installmentNumber: 2,
    //     paymentMethod: "Bank Transfer",
    //     transactionRef: "NEFT4928174",
    //     status: "Completed",
    //     createdAt: new Date(Date.now() - 86400000).toISOString(),
    // },
];

export default function ManualSchemePayment() {
    // Form States
    const [name, setName] = useState<string>("");
    const [registrationId, setRegistrationId] = useState<string>("");
    const [phoneNumber, setPhoneNumber] = useState<string>("");
    const [customPhone, setCustomPhone] = useState<string>("");
    const [schemeName, setSchemeName] = useState<string>("");
    const [customScheme, setCustomScheme] = useState<string>("");
    const [amount, setAmount] = useState<string>("");
    const [date, setDate] = useState<string>(() => new Date().toISOString().split("T")[0]);
    const [time, setTime] = useState<string>(() => {
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        return `${hours}:${minutes}`;
    });
    const [installmentNumber, setInstallmentNumber] = useState<string>("1");
    const [paymentMethod, setPaymentMethod] = useState<string>("Cash");
    const [transactionRef, setTransactionRef] = useState<string>("");
    const [isCustomPhone, setIsCustomPhone] = useState<boolean>(false);
    const [isCustomScheme, setIsCustomScheme] = useState<boolean>(false);
    const [submitting, setSubmitting] = useState<boolean>(false);

    // Payment Receipt File & S3 Upload states
    const [receiptFile, setReceiptFile] = useState<File | null>(null);
    const [receiptPreview, setReceiptPreview] = useState<string | null>(null);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [previewModalUrl, setPreviewModalUrl] = useState<string | null>(null);
    const receiptInputRef = useRef<HTMLInputElement>(null);

    const handleReceiptFile = (file: File) => {
        const allowedTypes = [
            "image/png",
            "image/jpeg",
            "image/jpg",
            "image/webp",
            "application/pdf"
        ];
        if (!allowedTypes.includes(file.type)) {
            toast.error("Please upload an image (PNG, JPG, WEBP) or PDF file.");
            return;
        }
        if (file.size > 10 * 1024 * 1024) {
            toast.error("Receipt file size must be less than 10MB.");
            return;
        }
        setReceiptFile(file);
        if (file.type.startsWith("image/")) {
            const objectUrl = URL.createObjectURL(file);
            setReceiptPreview(objectUrl);
        } else {
            setReceiptPreview(null);
        }
    };

    const handleRemoveReceipt = () => {
        setReceiptFile(null);
        if (receiptPreview) {
            URL.revokeObjectURL(receiptPreview);
            setReceiptPreview(null);
        }
        if (receiptInputRef.current) {
            receiptInputRef.current.value = "";
        }
    };

    // Data lists
    const [customers, setCustomers] = useState<CustomerOption[]>([
        { id: "1", name: "Rahul Sharma", phone: "+91 98765 43210" },
        { id: "2", name: "Priya Patel", phone: "+91 98123 45678" },
        { id: "3", name: "Amit Kumar", phone: "+91 97654 32109" },
        { id: "4", name: "Sunita Verma", phone: "+91 99887 76655" },
        { id: "5", name: "Vikram Singh", phone: "+91 91234 56789" },
    ]);

    const [availableSchemes, setAvailableSchemes] = useState<SchemeOption[]>([
        { id: "1", name: "Easy Gold Scheme (5000)", monthlyAmount: 5000 },
        { id: "2", name: "Swarna Wings Scheme (10000)", monthlyAmount: 10000 },
        { id: "3", name: "Swarna Sanchay Scheme (15000)", monthlyAmount: 15000 },
        { id: "4", name: "Swarna Labh Scheme (20000)", monthlyAmount: 20000 },
        { id: "5", name: "Swarna Saheli Scheme (25000)", monthlyAmount: 25000 },
        { id: "6", name: "Swarna Bhavishya Scheme (30000)", monthlyAmount: 30000 },
        { id: "7", name: "Swarna Laxmi Scheme (35000)", monthlyAmount: 35000 },
        { id: "8", name: "Swarna Kalash Scheme (40000)", monthlyAmount: 40000 },
        { id: "9", name: "Dhanalaxmi Scheme (45000)", monthlyAmount: 45000 },
        { id: "10", name: "Maha Swarna Samriddhi (50000)", monthlyAmount: 50000 },
        { id: "11", name: "Kanak Swarna Samriddhi (100000)", monthlyAmount: 100000 },
    ]);

    const [payments, setPayments] = useState<PaymentRecord[]>(initialPayments);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [selectedReceipt, setSelectedReceipt] = useState<PaymentRecord | null>(null);

    // Fetch customers & schemes on mount
    useEffect(() => {
        const loadInitialData = async () => {
            try {
                // Fetch KYC Users / Customers
                const kycRes = await fetchKYCUsers();
                console.log('kyc users in the manual payment', kycRes.data)
                if (kycRes?.success && Array.isArray(kycRes.data) && kycRes.data.length > 0) {
                    const fetchedCustomers: CustomerOption[] = kycRes.data.map((u: any) => ({
                        id: u.id || String(Math.random()),
                        name: u.full_name || u.name || "Customer",
                        phone: u.mobile || u.phone || "",
                    })).filter((c: CustomerOption) => c.phone);
                    if (fetchedCustomers.length > 0) {
                        setCustomers(fetchedCustomers);
                    }
                }
            } catch (err) {
                console.log("Using default customer list for scheme payment selection", err);
            }

            // try {
            //     // Fetch Schemes
            //     const schemesRes = await fetchSchemes();
            //     if (schemesRes?.data && Array.isArray(schemesRes.data)) {
            //         const fetchedSchemes: SchemeOption[] = [];
            //         schemesRes.data.forEach((group: any) => {
            //             if (Array.isArray(group.schemes)) {
            //                 group.schemes.forEach((s: any) => {
            //                     fetchedSchemes.push({
            //                         id: s.id || String(Math.random()),
            //                         name: `${group.name || 'Scheme'} - ${s.name} (₹${s.amount})`,
            //                         monthlyAmount: s.amount,
            //                     });
            //                 });
            //             } else if (group.name) {
            //                 fetchedSchemes.push({
            //                     id: group.id || String(Math.random()),
            //                     name: group.name,
            //                     monthlyAmount: group.amount || 5000,
            //                 });
            //             }
            //         });
            //         if (fetchedSchemes.length > 0) {
            //             setAvailableSchemes(fetchedSchemes);
            //         }
            //     }
            // } catch (err) {
            //     console.log("Using default scheme list", err);
            // }

            try {
                const historyRes = await fetchManualSchemePayments();
                if (historyRes?.success && Array.isArray(historyRes.data)) {
                    setPayments(historyRes.data);
                    console.log(historyRes.data, 'data-history')
                }
            } catch (err) {
                console.log("Using local history payments list");
            }
        };

        loadInitialData();
    }, []);

    // Handle Phone Number Selection -> Auto Fill Name & Registration ID
    const handlePhoneSelect = (val: string) => {
        if (val === "CUSTOM") {
            setIsCustomPhone(true);
            setPhoneNumber("CUSTOM");
            setName("");
            setRegistrationId("");
            return;
        }

        setIsCustomPhone(false);
        setPhoneNumber(val);
        const matched = customers.find((c) => c.phone === val || c.id === val);
        if (matched) {
            setName(matched.name);
            setRegistrationId(matched.id || "");
        }
    };

    // Handle Scheme Selection -> Auto Fill Amount if available
    const handleSchemeSelect = (val: string) => {
        if (val === "CUSTOM") {
            setIsCustomScheme(true);
            setSchemeName("CUSTOM");
            return;
        }

        setIsCustomScheme(false);
        setSchemeName(val);
        const matched = availableSchemes.find((s) => s.name === val || s.id === val);
        if (matched && matched.monthlyAmount) {
            setAmount(String(matched.monthlyAmount));
        }
    };

    // Form Submission
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const finalPhone = isCustomPhone ? customPhone : phoneNumber;
        const finalScheme = isCustomScheme ? customScheme : schemeName;

        if (!name.trim()) {
            toast.error("Please enter the customer name");
            return;
        }
        if (!finalPhone.trim()) {
            toast.error("Please select or enter a valid phone number");
            return;
        }
        if (!finalScheme.trim()) {
            toast.error("Please select or enter a scheme name");
            return;
        }
        if (!amount || Number(amount) <= 0) {
            toast.error("Please enter a valid payment amount");
            return;
        }
        if (!date) {
            toast.error("Please select the payment date");
            return;
        }
        if (!installmentNumber || Number(installmentNumber) <= 0) {
            toast.error("Please enter a valid installment number");
            return;
        }

        setSubmitting(true);

        const newId = `PAY-${Date.now().toString().slice(-4)}`;
        const newReceiptNo = `REC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

        const formData = new FormData();
        formData.append("id", newId);
        formData.append("receiptNo", newReceiptNo);
        formData.append("registrationId", registrationId.trim());
        formData.append("name", name.trim());
        formData.append("phoneNumber", finalPhone.trim());
        formData.append("schemeName", finalScheme.trim());
        formData.append("amount", String(amount));
        formData.append("date", date);
        formData.append("time", time || "12:00");
        formData.append("installmentNumber", String(installmentNumber));
        formData.append("paymentMethod", paymentMethod);
        formData.append("transactionRef", transactionRef.trim() || `MANUAL-${Date.now().toString().slice(-6)}`);
        formData.append("status", "Completed");

        if (receiptFile) {
            formData.append("receiptImage", receiptFile);
        }

        try {
            const res = await recordManualSchemePayment(formData);

            const recordedPayload: PaymentRecord = res?.data ? {
                id: res.data.id || newId,
                receiptNo: res.data.receiptNo || newReceiptNo,
                registrationId: res.data.registrationId || registrationId.trim(),
                name: res.data.name || name.trim(),
                phoneNumber: res.data.phoneNumber || finalPhone.trim(),
                schemeName: res.data.schemeName || finalScheme.trim(),
                amount: Number(res.data.amount || amount),
                date: res.data.date || date,
                time: res.data.time || time || "12:00",
                installmentNumber: Number(res.data.installmentNumber || installmentNumber),
                paymentMethod: res.data.paymentMethod || paymentMethod,
                transactionRef: res.data.transactionRef || transactionRef.trim() || `MANUAL-${Date.now().toString().slice(-6)}`,
                status: res.data.status || "Completed",
                receiptImageKey: res.data.receiptImageKey,
                receiptImageUrl: res.data.receiptImageUrl,
                receiptUrl: res.data.receiptUrl || receiptPreview || undefined,
                createdAt: res.data.createdAt || new Date().toISOString(),
            } : {
                id: newId,
                receiptNo: newReceiptNo,
                registrationId: registrationId.trim(),
                name: name.trim(),
                phoneNumber: finalPhone.trim(),
                schemeName: finalScheme.trim(),
                amount: Number(amount),
                date,
                time: time || "12:00",
                installmentNumber: Number(installmentNumber),
                paymentMethod,
                transactionRef: transactionRef.trim() || `MANUAL-${Date.now().toString().slice(-6)}`,
                status: "Completed",
                receiptUrl: receiptPreview || undefined,
                createdAt: new Date().toISOString(),
            };

            // Update local table
            setPayments((prev) => [recordedPayload, ...prev]);

            if (receiptFile) {
                toast.success("Payment recorded & receipt uploaded to S3 successfully!");
            } else {
                toast.success("Scheme payment recorded successfully!");
            }

            // Reset Form fields
            setName("");
            setRegistrationId("");
            setPhoneNumber("");
            setCustomPhone("");
            setSchemeName("");
            setCustomScheme("");
            setAmount("");
            setInstallmentNumber("1");
            setTransactionRef("");
            setIsCustomPhone(false);
            setIsCustomScheme(false);
            handleRemoveReceipt();
        } catch (error: any) {
            console.error("Payment Submission Error:", error);
            toast.error(error?.response?.data?.message || "Failed to record scheme payment. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    // Filtered Payments for History Table
    const filteredPayments = useMemo(() => {
        if (!searchTerm.trim()) return payments;
        const term = searchTerm.toLowerCase();
        return payments.filter(
            (p) =>
                p.name.toLowerCase().includes(term) ||
                (p.registrationId && p.registrationId.toLowerCase().includes(term)) ||
                p.phoneNumber.includes(term) ||
                p.schemeName.toLowerCase().includes(term) ||
                p.receiptNo.toLowerCase().includes(term)
        );
    }, [payments, searchTerm]);

    // Aggregate stats
    const totalCollected = useMemo(() => payments.reduce((acc, p) => acc + Number(p.amount), 0), [payments]);
    const totalInstallments = useMemo(() => payments.reduce((acc, p) => acc + 1, 0), [payments]);
    const [loadingPhotoId, setLoadingPhotoId] = useState<string | null>(null);

    //     const handleViewPhoto = async (p: PaymentRecord) => {
    //         try {
    //             setLoadingPhotoId(p.receiptNo || p.id);
    //             const res = await fetchManualPaymentReceipt(p.receiptNo || p.id);

    //             if (res?.data?.receiptUrl) {
    //                 setPreviewModalUrl(res.data.receiptUrl);
    //             } else {
    //                 toast.error("Receipt photo not found");
    //         }
    //     } catch (err) {
    //         toast.error("Failed to generate photo URL from S3");
    //     } finally {
    //         setLoadingPhotoId(null);
    //     }
    // };


    return (
        <div className="space-y-8 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 pb-5">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
                        <Receipt className="w-8 h-8 text-amber-600" />
                        Manual Scheme Payment Update
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        Record and manage offline, cash, UPI, or bank transfer scheme installments for customers.
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <Badge variant="outline" className="px-3 py-1 bg-amber-50 text-amber-800 border-amber-300 gap-1.5 text-xs font-medium">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        Admin Override Active
                    </Badge>
                </div>
            </div>

            {/* Quick Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                <Card className="bg-white border-amber-100 shadow-sm hover:shadow transition-all">
                    <CardContent className="p-5 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Manual Revenue</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">₹{totalCollected.toLocaleString('en-IN')}</p>
                            <p className="text-xs text-green-600 mt-1 font-medium">Updated in real-time</p>
                        </div>
                        <div className="p-3 bg-amber-100 rounded-xl text-amber-700">
                            <IndianRupee className="w-6 h-6" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white border-gray-200 shadow-sm hover:shadow transition-all">
                    <CardContent className="p-5 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Installments Recorded</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">{totalInstallments}</p>
                            <p className="text-xs text-gray-500 mt-1">Manual offline entries</p>
                        </div>
                        <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
                            <Hash className="w-6 h-6" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white border-gray-200 shadow-sm hover:shadow transition-all">
                    <CardContent className="p-5 flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider">Default Date & Time</p>
                            <p className="text-2xl font-bold text-gray-900 mt-1">{date}</p>
                            <p className="text-xs text-amber-700 mt-1 font-medium">Time: {time}</p>
                        </div>
                        <div className="p-3 bg-emerald-50 rounded-xl text-emerald-600">
                            <Clock className="w-6 h-6" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Form Section */}
            <Card className="border border-amber-200 shadow-md bg-white overflow-hidden">
                <CardHeader className="bg-gradient-to-r from-amber-50 to-orange-50/50 border-b border-amber-100 p-6">
                    <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        <Plus className="w-5 h-5 text-amber-600" />
                        New Scheme Payment Entry Form
                    </CardTitle>
                    <CardDescription className="text-gray-600 text-xs">
                        Enter payment details below. Selecting a phone number will automatically pull the customer&apos;s registered name.
                    </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                            {/* 1. Phone Number Dropdown */}
                            <div className="space-y-2">
                                <Label htmlFor="phone-select" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <Phone className="w-3.5 h-3.5 text-amber-600" />
                                    Phone Number <span className="text-red-500">*</span>
                                </Label>
                                <Select value={phoneNumber} onValueChange={handlePhoneSelect}>
                                    <SelectTrigger id="phone-select" className="w-full bg-white border-gray-300 focus:ring-amber-500">
                                        <SelectValue placeholder="Select Phone Number" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {customers.map((c) => (
                                            <SelectItem key={c.id} value={c.phone}>
                                                <span className="font-medium text-gray-900">{c.phone}</span>
                                                <span className="text-xs text-gray-500 ml-2">({c.name})</span>
                                            </SelectItem>
                                        ))}
                                        <SelectItem value="CUSTOM" className="text-amber-700 font-semibold border-t border-gray-100 mt-1">
                                            + Enter New / Custom Phone Number
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                {isCustomPhone && (
                                    <Input
                                        type="tel"
                                        placeholder="e.g. +91 9876543210"
                                        value={customPhone}
                                        onChange={(e) => setCustomPhone(e.target.value)}
                                        className="mt-2 bg-amber-50/50 border-amber-300 focus:border-amber-500"
                                    />
                                )}
                            </div>

                            {/* 2. Customer Name */}
                            <div className="space-y-2">
                                <Label htmlFor="customer-name" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <User className="w-3.5 h-3.5 text-amber-600" />
                                    Customer Name <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="customer-name"
                                    type="text"
                                    placeholder="Customer Full Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="bg-white border-gray-300 focus:border-amber-500"
                                />
                                <p className="text-[11px] text-gray-500">Auto-filled on phone selection or edit manually.</p>
                            </div>

                            {/* 3. Registration ID */}
                            <div className="space-y-2">
                                <Label htmlFor="registration-id" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <Hash className="w-3.5 h-3.5 text-amber-600" />
                                    Registration ID
                                </Label>
                                <Input
                                    id="registration-id"
                                    type="text"
                                    placeholder="e.g. REG-10023"
                                    value={registrationId}
                                    onChange={(e) => setRegistrationId(e.target.value)}
                                    className="bg-white border-gray-300 focus:border-amber-500"
                                />
                                <p className="text-[11px] text-gray-500">Unique scheme registration ID.</p>
                            </div>

                            {/* 3. Scheme Name */}
                            <div className="space-y-2">
                                <Label htmlFor="scheme-select" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <Gift className="w-3.5 h-3.5 text-amber-600" />
                                    Scheme Name <span className="text-red-500">*</span>
                                </Label>
                                <Select value={schemeName} onValueChange={handleSchemeSelect}>
                                    <SelectTrigger id="scheme-select" className="w-full bg-white border-gray-300 focus:ring-amber-500">
                                        <SelectValue placeholder="Select Scheme Name" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableSchemes.map((s) => (
                                            <SelectItem key={s.id} value={s.name}>
                                                {s.name}
                                            </SelectItem>
                                        ))}
                                        <SelectItem value="CUSTOM" className="text-amber-700 font-semibold border-t border-gray-100 mt-1">
                                            + Enter Custom Scheme Name
                                        </SelectItem>
                                    </SelectContent>
                                </Select>

                                {isCustomScheme && (
                                    <Input
                                        type="text"
                                        placeholder="e.g. Swarna Savings Plan"
                                        value={customScheme}
                                        onChange={(e) => setCustomScheme(e.target.value)}
                                        className="mt-2 bg-amber-50/50 border-amber-300 focus:border-amber-500"
                                    />
                                )}
                            </div>

                            {/* 4. Amount */}
                            <div className="space-y-2">
                                <Label htmlFor="amount" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <IndianRupee className="w-3.5 h-3.5 text-amber-600" />
                                    Amount (₹) <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative">
                                    <span className="absolute left-3 top-2.5 text-gray-500 font-semibold">₹</span>
                                    <Input
                                        id="amount"
                                        type="number"
                                        min="1"
                                        placeholder="5000"
                                        value={amount}
                                        onChange={(e) => setAmount(e.target.value)}
                                        className="pl-8 bg-white border-gray-300 focus:border-amber-500 font-semibold"
                                    />
                                </div>
                            </div>

                            {/* 5. Date */}
                            <div className="space-y-2">
                                <Label htmlFor="payment-date" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                                    Date <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="payment-date"
                                    type="date"
                                    value={date}
                                    onChange={(e) => setDate(e.target.value)}
                                    className="bg-white border-gray-300 focus:border-amber-500"
                                />
                            </div>

                            {/* 6. Time */}
                            <div className="space-y-2">
                                <Label htmlFor="payment-time" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                                    Time <span className="text-red-500">*</span>
                                </Label>
                                <Input
                                    id="payment-time"
                                    type="time"
                                    value={time}
                                    onChange={(e) => setTime(e.target.value)}
                                    className="bg-white border-gray-300 focus:border-amber-500"
                                />
                            </div>

                            {/* 7. Installment Number */}
                            <div className="space-y-2">
                                <Label htmlFor="installment-no" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <Hash className="w-3.5 h-3.5 text-amber-600" />
                                    Installment Number <span className="text-red-500">*</span>
                                </Label>
                                <Select value={installmentNumber} onValueChange={(val) => setInstallmentNumber(val)}>
                                    <SelectTrigger id="installment-no" className="w-full bg-white border-gray-300 focus:ring-amber-500">
                                        <SelectValue placeholder="Select Installment #" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((num) => (
                                            <SelectItem key={num} value={String(num)}>
                                                Installment {num} {num === 1 ? "(1st Month)" : num === 11 || num === 14 ? "(Final Month)" : ""}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* 8. Payment Method */}
                            <div className="space-y-2">
                                <Label htmlFor="payment-method" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <CreditCard className="w-3.5 h-3.5 text-amber-600" />
                                    Payment Method
                                </Label>
                                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                                    <SelectTrigger id="payment-method" className="w-full bg-white border-gray-300 focus:ring-amber-500">
                                        <SelectValue placeholder="Select Payment Mode" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Cash">Cash (Counter)</SelectItem>
                                        <SelectItem value="UPI">UPI / GPay / PhonePe</SelectItem>
                                        <SelectItem value="Bank Transfer">Bank Transfer / NEFT / IMPS</SelectItem>
                                        <SelectItem value="Credit/Debit Card">Credit / Debit Card (POS)</SelectItem>
                                        <SelectItem value="Cheque">Cheque</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* 9. Reference / Remarks */}
                            <div className="space-y-2">
                                <Label htmlFor="transaction-ref" className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                    <FileSpreadsheet className="w-3.5 h-3.5 text-amber-600" />
                                    Transaction Ref / Notes
                                </Label>
                                <Input
                                    id="transaction-ref"
                                    type="text"
                                    placeholder="e.g. UPI Ref # or Receipt Note"
                                    value={transactionRef}
                                    onChange={(e) => setTransactionRef(e.target.value)}
                                    className="bg-white border-gray-300 focus:border-amber-500"
                                />
                            </div>

                            {/* 10. Payment Receipt Photo Upload (Stored on AWS S3) */}
                            <div className="col-span-1 md:col-span-2 lg:col-span-3 space-y-2 pt-2 border-t border-amber-100">
                                <div className="flex items-center justify-between">
                                    <Label className="text-xs font-semibold text-gray-700 uppercase tracking-wider flex items-center gap-1.5">
                                        <Camera className="w-3.5 h-3.5 text-amber-600" />
                                        Payment Receipt Photo / Proof (Upload to AWS S3)
                                    </Label>
                                    <span className="text-[11px] text-gray-500 font-normal">
                                        PNG, JPG, WEBP or PDF (Max 10MB) • Stored on AWS S3
                                    </span>
                                </div>

                                {!receiptFile ? (
                                    <div
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setIsDragging(true);
                                        }}
                                        onDragLeave={(e) => {
                                            e.preventDefault();
                                            setIsDragging(false);
                                        }}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setIsDragging(false);
                                            if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                                handleReceiptFile(e.dataTransfer.files[0]);
                                            }
                                        }}
                                        onClick={() => receiptInputRef.current?.click()}
                                        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 flex flex-col items-center justify-center gap-2 ${isDragging
                                            ? "border-amber-500 bg-amber-50/70 scale-[0.99]"
                                            : "border-amber-200/90 bg-gradient-to-b from-amber-50/20 to-orange-50/10 hover:border-amber-400 hover:bg-amber-50/40"
                                            }`}
                                    >
                                        <input
                                            ref={receiptInputRef}
                                            type="file"
                                            accept="image/png,image/jpeg,image/jpg,image/webp,application/pdf"
                                            className="hidden"
                                            onChange={(e) => {
                                                if (e.target.files && e.target.files[0]) {
                                                    handleReceiptFile(e.target.files[0]);
                                                }
                                            }}
                                        />
                                        <div className="w-11 h-11 rounded-full bg-amber-100 flex items-center justify-center text-amber-700 shadow-2xs">
                                            <UploadCloud className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-semibold text-gray-800">
                                                Click to upload payment receipt or drag & drop photo
                                            </p>
                                            <p className="text-xs text-gray-500 mt-0.5">
                                                Attach customer physical receipt photo, UPI screenshot, bank slip, or cheque copy
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2 mt-1">
                                            <Badge variant="outline" className="text-[10px] bg-white text-gray-600 border-gray-200">
                                                PNG / JPG / WEBP / PDF
                                            </Badge>
                                            <Badge variant="outline" className="text-[10px] bg-white text-amber-700 border-amber-200">
                                                Max 10MB
                                            </Badge>
                                            <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-800 border-amber-200 font-medium">
                                                AWS S3 Direct Sync
                                            </Badge>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="border border-amber-200 rounded-xl p-4 bg-amber-50/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                                        <div className="flex items-center gap-3.5 w-full sm:w-auto">
                                            {receiptPreview ? (
                                                <div
                                                    className="relative w-16 h-16 rounded-lg overflow-hidden border border-amber-300 bg-white shadow-xs flex-shrink-0 cursor-pointer group"
                                                    onClick={() => setPreviewModalUrl(receiptPreview)}
                                                    title="Click to view full photo"
                                                >
                                                    <img
                                                        src={receiptPreview}
                                                        alt="Receipt preview"
                                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                                    />
                                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                                        <Eye className="w-4 h-4" />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="w-16 h-16 rounded-lg border border-amber-300 bg-amber-100 flex items-center justify-center text-amber-700 flex-shrink-0">
                                                    <FileText className="w-8 h-8" />
                                                </div>
                                            )}
                                            <div className="min-w-0">
                                                <p className="text-sm font-semibold text-gray-900 truncate max-w-xs sm:max-w-md">
                                                    {receiptFile.name}
                                                </p>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className="text-xs text-gray-500 font-mono">
                                                        {(receiptFile.size / 1024 / 1024).toFixed(2)} MB
                                                    </span>
                                                    <span className="text-gray-300">•</span>
                                                    <Badge className="bg-emerald-100 text-emerald-800 border-emerald-200 text-[10px] font-medium">
                                                        Ready for S3 upload
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 self-end sm:self-center">
                                            {receiptPreview && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => setPreviewModalUrl(receiptPreview)}
                                                    className="text-xs h-8 text-amber-700 border-amber-300 hover:bg-amber-100"
                                                >
                                                    <Eye className="w-3.5 h-3.5 mr-1" />
                                                    View Preview
                                                </Button>
                                            )}
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={handleRemoveReceipt}
                                                className="text-xs h-8 text-red-600 hover:bg-red-50 hover:text-red-700"
                                            >
                                                <Trash2 className="w-3.5 h-3.5 mr-1" />
                                                Remove Photo
                                            </Button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Submit Actions */}
                        <div className="flex items-center justify-end gap-4 border-t border-gray-100 pt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                    setName("");
                                    setRegistrationId("");
                                    setPhoneNumber("");
                                    setCustomPhone("");
                                    setSchemeName("");
                                    setCustomScheme("");
                                    setAmount("");
                                    setInstallmentNumber("1");
                                    setTransactionRef("");
                                    setIsCustomPhone(false);
                                    setIsCustomScheme(false);
                                    handleRemoveReceipt();
                                }}
                                className="border-gray-300 hover:bg-gray-100 text-gray-700"
                            >
                                Reset Form
                            </Button>

                            <Button
                                type="submit"
                                disabled={submitting}
                                className="bg-amber-600 hover:bg-amber-700 text-white font-semibold px-6 min-w-[200px] shadow-sm flex items-center justify-center gap-2"
                            >
                                {submitting ? (
                                    <>
                                        <RefreshCw className="w-4 h-4 animate-spin" />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-4 h-4" />
                                        Update Scheme Payment
                                    </>
                                )}
                            </Button>
                        </div>
                    </form>
                </CardContent>
            </Card>

            {/* Payment History Table */}
            <Card className="border border-gray-200 shadow-sm bg-white">
                <CardHeader className="p-6 border-b border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <CardTitle className="text-lg font-semibold text-gray-900">
                            Recent Manual Scheme Payments History
                        </CardTitle>
                        <CardDescription className="text-xs text-gray-500 mt-0.5">
                            Log of all manually entered customer scheme installment payments.
                        </CardDescription>
                    </div>

                    <div className="relative w-full md:w-72">
                        <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
                        <Input
                            placeholder="Search name, phone, receipt..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 bg-gray-50 border-gray-200 text-xs focus:bg-white"
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-amber-500/90 hover:bg-amber-500">
                                    <TableHead className="text-white font-semibold text-xs py-3">Receipt No.</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3">Reg. ID</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3">Customer Name</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3">Phone Number</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3">Scheme Name</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3 text-right">Amount</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3 text-center">Inst. #</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3">Date & Time</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3">Payment Mode</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3 text-center">Status</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3 text-center">Receipt Proof</TableHead>
                                    <TableHead className="text-white font-semibold text-xs py-3 text-right">Receipt</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredPayments.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={12} className="text-center py-8 text-gray-500 text-sm">
                                            No scheme payments found matching your criteria.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredPayments.map((p) => (
                                        <TableRow key={p.id} className="hover:bg-amber-50/40 transition-colors">
                                            <TableCell className="font-mono text-xs font-semibold text-amber-800">
                                                {p.receiptNo}
                                            </TableCell>
                                            <TableCell className="text-xs text-gray-600 font-mono">
                                                {p.registrationId || "-"}
                                            </TableCell>
                                            <TableCell className="font-medium text-gray-900 text-sm">
                                                {p.name}
                                            </TableCell>
                                            <TableCell className="text-xs text-gray-600 font-mono">
                                                {p.phoneNumber}
                                            </TableCell>
                                            <TableCell className="text-xs text-gray-800 max-w-[200px] truncate">
                                                {p.schemeName}
                                            </TableCell>
                                            <TableCell className="text-sm font-bold text-gray-900 text-right">
                                                ₹{p.amount.toLocaleString('en-IN')}
                                            </TableCell>
                                            <TableCell className="text-xs font-semibold text-center">
                                                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-mono">
                                                    #{p.installmentNumber}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-xs text-gray-600">
                                                <div>{p.date}</div>
                                                <div className="text-[10px] text-gray-400">{p.time}</div>
                                            </TableCell>
                                            <TableCell className="text-xs font-medium text-gray-700">
                                                <span className="inline-flex items-center gap-1">
                                                    {p.paymentMethod}
                                                </span>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Badge
                                                    className={
                                                        p.status === "Verified"
                                                            ? "bg-green-100 text-green-800 border-green-200"
                                                            : "bg-blue-100 text-blue-800 border-blue-200"
                                                    }
                                                >
                                                    {p.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                {p.receiptUrl ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => setPreviewModalUrl(p.receiptUrl || null)}
                                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300 transition-colors shadow-2xs group cursor-pointer"
                                                        title="Click to view payment receipt photo on AWS S3"
                                                    >
                                                        <ImageIcon className="w-3.5 h-3.5 text-amber-700 group-hover:scale-110 transition-transform" />
                                                        <span>Photo</span>
                                                    </button>
                                                ) : (
                                                    <span className="text-[11px] text-gray-400 italic">None</span>
                                                )}
                                            </TableCell>
                                            {/* <TableCell className="text-center">
    {p.receiptImageKey || p.receiptUrl ? (
        <button
            type="button"
            disabled={loadingPhotoId === (p.receiptNo || p.id)}
            onClick={() => handleViewPhoto(p)}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300 transition-colors cursor-pointer"
        >
            {loadingPhotoId === (p.receiptNo || p.id) ? (
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-700" />
            ) : (
                <ImageIcon className="w-3.5 h-3.5 text-amber-700" />
            )}
            <span>Photo</span>
        </button>
    ) : (
        <span className="text-[11px] text-gray-400 italic">None</span>
    )}
</TableCell> */}

                                            <TableCell className="text-right">
                                                <Button
                                                    size="sm"
                                                    variant="ghost"
                                                    onClick={() => setSelectedReceipt(p)}
                                                    className="text-amber-700 hover:text-amber-900 hover:bg-amber-100 h-8 px-2 text-xs"
                                                >
                                                    <Receipt className="w-3.5 h-3.5 mr-1" />
                                                    View
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Receipt Details Modal */}
            {selectedReceipt && (
                <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl max-w-lg w-full p-6 space-y-6 shadow-2xl border border-amber-200 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                            <div className="flex items-center gap-2">
                                <Receipt className="w-6 h-6 text-amber-600" />
                                <h3 className="font-bold text-gray-900 text-lg">Purnima Jeweller Receipt</h3>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => setSelectedReceipt(null)} className="h-8 w-8 p-0 text-gray-500">
                                ✕
                            </Button>
                        </div>

                        <div className="bg-amber-50/60 p-4 rounded-lg border border-amber-100 space-y-3 font-sans text-sm">
                            <div className="flex justify-between text-xs text-gray-500">
                                <span>Receipt No: <strong className="text-gray-900">{selectedReceipt.receiptNo}</strong></span>
                                <span>Status: <strong className="text-green-700">{selectedReceipt.status}</strong></span>
                            </div>
                            <div className="border-t border-amber-200/60 pt-2 space-y-1.5">
                                <div className="flex justify-between"><span className="text-gray-600">Customer Name:</span> <strong className="text-gray-900">{selectedReceipt.name}</strong></div>
                                {selectedReceipt.registrationId && (
                                    <div className="flex justify-between"><span className="text-gray-600">Registration ID:</span> <span className="font-mono text-gray-800">{selectedReceipt.registrationId}</span></div>
                                )}
                                <div className="flex justify-between"><span className="text-gray-600">Mobile:</span> <span className="font-mono text-gray-800">{selectedReceipt.phoneNumber}</span></div>
                                <div className="flex justify-between"><span className="text-gray-600">Scheme:</span> <span className="text-gray-800 font-medium">{selectedReceipt.schemeName}</span></div>
                                <div className="flex justify-between"><span className="text-gray-600">Installment #:</span> <span className="font-bold text-amber-800">#{selectedReceipt.installmentNumber}</span></div>
                                <div className="flex justify-between"><span className="text-gray-600">Payment Date:</span> <span>{selectedReceipt.date} at {selectedReceipt.time}</span></div>
                                <div className="flex justify-between"><span className="text-gray-600">Payment Mode:</span> <span>{selectedReceipt.paymentMethod}</span></div>
                                <div className="flex justify-between"><span className="text-gray-600">Ref / Notes:</span> <span className="font-mono text-xs">{selectedReceipt.transactionRef}</span></div>
                            </div>

                            {/* S3 Uploaded Receipt Proof in Modal */}
                            {selectedReceipt.receiptUrl ? (
                                <div className="border-t border-amber-200/60 pt-3 space-y-2">
                                    <div className="flex items-center justify-between text-xs">
                                        <span className="font-semibold text-gray-800 flex items-center gap-1.5">
                                            <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                                            Uploaded Receipt Photo (AWS S3):
                                        </span>
                                        <a
                                            href={selectedReceipt.receiptUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="text-amber-700 hover:text-amber-900 font-medium inline-flex items-center gap-1 hover:underline"
                                        >
                                            Open in S3 <ExternalLink className="w-3 h-3" />
                                        </a>
                                    </div>
                                    <div
                                        onClick={() => setPreviewModalUrl(selectedReceipt.receiptUrl || null)}
                                        className="relative rounded-lg overflow-hidden border border-amber-200 bg-white max-h-48 cursor-pointer group flex items-center justify-center p-1.5 hover:border-amber-400 transition-all"
                                        title="Click to view full photo"
                                    >
                                        <img
                                            src={selectedReceipt.receiptUrl}
                                            alt="Receipt Proof"
                                            className="w-full h-auto max-h-44 object-contain rounded"
                                        />
                                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold gap-1.5 backdrop-blur-[1px]">
                                            <Eye className="w-4 h-4" /> Click to enlarge photo
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="border-t border-amber-200/60 pt-2 text-xs text-gray-400 italic flex items-center gap-1">
                                    <ImageIcon className="w-3.5 h-3.5" /> No receipt photo attached to this payment
                                </div>
                            )}

                            <div className="border-t border-amber-300 pt-3 flex justify-between items-center">
                                <span className="font-bold text-gray-900">Total Amount Paid:</span>
                                <span className="text-xl font-bold text-amber-800">₹{selectedReceipt.amount.toLocaleString('en-IN')}</span>
                            </div>
                        </div>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <Button variant="outline" onClick={() => setSelectedReceipt(null)}>
                                Close
                            </Button>
                            <Button
                                className="bg-amber-600 hover:bg-amber-700 text-white"
                                onClick={() => {
                                    toast.success(`Printing receipt ${selectedReceipt.receiptNo}...`);
                                }}
                            >
                                Print / Download Receipt
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Lightbox / Full Photo Viewer Modal */}
            {previewModalUrl && (
                <div
                    className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
                    onClick={() => setPreviewModalUrl(null)}
                >
                    <div
                        className="bg-white rounded-2xl max-w-3xl w-full p-5 space-y-4 shadow-2xl border border-amber-200 animate-in zoom-in-95"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                            <div className="flex items-center gap-2">
                                <div className="p-2 bg-amber-100 rounded-lg text-amber-700">
                                    <ImageIcon className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 text-base">Payment Receipt Photo Proof</h3>
                                    <p className="text-xs text-gray-500">Stored securely on AWS S3 bucket</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <a
                                    href={previewModalUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-xs font-medium text-amber-800 hover:text-amber-900 flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors"
                                >
                                    <ExternalLink className="w-3.5 h-3.5" /> Open in New Tab
                                </a>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setPreviewModalUrl(null)}
                                    className="h-8 w-8 p-0 text-gray-500 hover:text-gray-900 rounded-full"
                                >
                                    ✕
                                </Button>
                            </div>
                        </div>

                        <div className="max-h-[68vh] overflow-auto flex items-center justify-center bg-gray-900/5 rounded-xl p-2 border border-gray-200 min-h-[250px]">
                            <img
                                src={previewModalUrl}
                                alt="Full payment receipt proof"
                                className="max-h-[64vh] w-auto max-w-full object-contain rounded-lg shadow-sm"
                            />
                        </div>

                        <div className="flex items-center justify-between pt-1">
                            <span className="text-xs text-gray-500">
                                Click outside or Close to return
                            </span>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setPreviewModalUrl(null)}
                            >
                                Close
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
