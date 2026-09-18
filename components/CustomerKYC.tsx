'use client'
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { approveKYC, fetchKYCUsers, viewKYCDocument } from "@/lib/api/apiCalls";

type KYCUser = {
    id: string;
    full_name: string;
    mobile: string;
    address: string;
    gov_id_type: string;
    email: string;
    document_url: string;
    registration_status: "pending" | "resubmit" | "APPROVED";
    created_at: string;
};

export default function CustomerKYCPage() {

    const [users, setUsers] =
        useState<KYCUser[]>([]);

    const [loading, setLoading] =
        useState(true);


    useEffect(() => {

        const loadKYCUsers = async () => {

            try {
                const data = await fetchKYCUsers();
                console.log('data kyc', data.data);

                if (data?.success) {
                    setUsers(data.data);
                }

            } catch (error) {

                console.error(error);

            } finally {

                setLoading(false);
            }
        };

        loadKYCUsers();

    }, []);
    const stats = useMemo(() => {
        return users.reduce(
            (acc, user) => {
                acc.total++;

                if (user.registration_status === "APPROVED") {
                    acc.approved++;
                } else if (user.registration_status === "resubmit") {
                    acc.resubmit++;
                } else {
                    acc.pending++;
                }

                return acc;
            },
            {
                total: 0,
                approved: 0,
                resubmit: 0,
                pending: 0,
            }
        );
    }, [users]);

    const handleApprove = async (id: string) => {
        try {
            const data = await approveKYC(id);

            if (data?.success) {
                setUsers((prev) =>
                    prev.map((user) =>
                        user.id === id
                            ? {
                                ...user,
                                registration_status: "APPROVED",
                            }
                            : user
                    )
                );
            }
        } catch (error) {
            console.error("Failed to approve KYC:", error);
        }
    };

    const handleResubmit =
        async (id: string) => {

            try {

                const response = await fetch(
                    `http://backend.purnimajeweller.com/api/v1/kyc/${id}/resubmit`,
                    {
                        method: "PATCH",
                    }
                );

                const data = await response.json();

                if (data.success) {

                    setUsers((prev) =>
                        prev.map((user) =>
                            user.id === id
                                ? {
                                    ...user,
                                    status: "resubmit",
                                }
                                : user
                        )
                    );
                }

            } catch (error) {

                console.error(error);
            }
        };
    const viewDocument = async (id: string) => {
        console.log('in view document controller', id)
        try {
            const response = await viewKYCDocument(id)
            console.log('presigned url', response.data)
            window.open(response.data, "_blank");
        } catch (err) {
            console.error(err);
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
        <div className="min-h-screen bg-[#f5f7fb] p-4 sm:p-6">

            {/* Header */}
            <div className="mb-6 sm:mb-8 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
                        Customer KYC Verification
                    </h1>

                    <p className="mt-1 sm:mt-2 text-sm text-gray-500">
                        Review customer documents and approve KYC submissions.
                    </p>
                </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">

                <div className="bg-white rounded-2xl p-4 sm:p-6 shadow">
                    <p className="text-xs sm:text-sm text-gray-500">
                        Total Registrations
                    </p>

                    <h2 className="mt-1 sm:mt-2 text-2xl sm:text-3xl font-bold">
                        {stats.total}
                    </h2>
                </div>

                <div className="bg-white rounded-2xl p-4 sm:p-6 shadow">
                    <p className="text-xs sm:text-sm text-gray-500">
                        Approved
                    </p>

                    <h2 className="mt-1 sm:mt-2 text-2xl sm:text-3xl font-bold text-green-600">
                        {stats.approved}
                    </h2>
                </div>

                <div className="bg-white rounded-2xl p-4 sm:p-6 shadow">
                    <p className="text-xs sm:text-sm text-gray-500">
                        Resubmission
                    </p>

                    <h2 className="mt-1 sm:mt-2 text-2xl sm:text-3xl font-bold text-red-500">
                        {stats.resubmit}
                    </h2>
                </div>

                <div className="bg-white rounded-2xl p-4 sm:p-6 shadow">
                    <p className="text-xs sm:text-sm text-gray-500">
                        Pending
                    </p>

                    <h2 className="mt-1 sm:mt-2 text-2xl sm:text-3xl font-bold text-yellow-500">
                        {stats.pending}
                    </h2>
                </div>
            </div>

            {/* Table - visible on md+ screens */}
            <div className="hidden md:block overflow-hidden rounded-3xl bg-white shadow-xl">

                <div className="overflow-x-auto">

                    <table className="min-w-full">

                        {/* Table Head */}
                        <thead className="bg-amber-400 text-white">

                            <tr>

                                <th className="px-6 py-4 text-left text-sm font-semibold">
                                    Customer
                                </th>

                                <th className="px-6 py-4 text-left text-sm font-semibold">
                                    Mobile
                                </th>

                                <th className="px-6 py-4 text-left text-sm font-semibold">
                                    Government ID
                                </th>

                                <th className="px-6 py-4 text- text-sm font-semibold">
                                    Email
                                </th>

                                <th className="px-6 py-4 text-left text-sm font-semibold">
                                    Document
                                </th>

                                <th className="px-6 py-4 text-left text-sm font-semibold">
                                    Status
                                </th>

                                <th className="px-6 py-4 text-center text-sm font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>


                        {/* Table Body */}
                        <tbody className="divide-y divide-gray-100">

                            {users.map((user) => (

                                <tr
                                    key={user.id}
                                    className="transition "
                                >

                                    {/* Customer */}
                                    <td className="px-6 py-5">

                                        <div>
                                            <p className="font-semibold text-gray-800">
                                                {user.full_name}
                                            </p>

                                            <p className="mt-1 text-sm text-gray-500">
                                                {user.address}
                                            </p>
                                        </div>
                                    </td>


                                    {/* Mobile */}
                                    <td className="px-6 py-5 text-sm text-gray-700">
                                        {user.mobile}
                                    </td>


                                    {/* Government ID */}
                                    <td className="px-6 py-5 text-sm text-gray-700">
                                        {user.gov_id_type}
                                    </td>

                                    <td className="px-6 py-5 text-sm text-gray-700">
                                        {user.email}
                                    </td>


                                    {/* Document */}
                                    <td className="px-6 py-5">

                                        <button
                                            onClick={() => viewDocument(user.id)}
                                            className="rounded-xl bg-gray-100 px-4 py-2 text-sm font-medium text-orange-600 transition hover:bg-orange-100 cursor-pointer"
                                        >
                                            View Document
                                        </button>
                                    </td>


                                    {/* Status */}
                                    <td className="px-6 py-5">

                                        <span
                                            className={`rounded-full px-4 py-2 text-xs font-semibold ${user.registration_status === "APPROVED"
                                                ? "bg-green-100 text-green-700"
                                                : user.registration_status === "resubmit"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                                }`}
                                        >
                                            {user.registration_status}
                                        </span>
                                    </td>


                                    {/* Actions */}
                                    <td className="px-6 py-5">

                                        <div className="flex items-center justify-center gap-3">

                                            <button
                                                onClick={() =>
                                                    handleApprove(user.id)
                                                }
                                                className={`rounded-xl bg-green-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-600 ${user.registration_status === "APPROVED" ? "opacity-50 cursor-not-allowed" : ""}`}

                                            >
                                                {user.registration_status === "APPROVED" ? "Approved" : "Approve"}
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleResubmit(user.id)
                                                }
                                                className={`rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 ${user.registration_status === "APPROVED" ? "opacity-50 cursor-not-allowed" : ""}`}
                                            >
                                                {user.registration_status === "APPROVED" ? "Reject" : "Resubmit"}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>


                    {/* Empty State */}
                    {users.length === 0 && (

                        <div className="flex items-center justify-center py-20">

                            <p className="text-lg font-medium text-gray-500">
                                No KYC requests found
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Card layout - visible below md screens */}
            <div className="md:hidden space-y-4">

                {users.map((user) => (
                    <div
                        key={user.id}
                        className="rounded-2xl bg-white shadow-xl p-4"
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="font-semibold text-gray-800">
                                    {user.full_name}
                                </p>
                                <p className="mt-1 text-sm text-gray-500">
                                    {user.address}
                                </p>
                            </div>

                            <span
                                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${user.registration_status === "APPROVED"
                                    ? "bg-green-100 text-green-700"
                                    : user.registration_status === "resubmit"
                                        ? "bg-red-100 text-red-700"
                                        : "bg-yellow-100 text-yellow-700"
                                    }`}
                            >
                                {user.registration_status}
                            </span>
                        </div>

                        <div className="mt-3 grid grid-cols-2 gap-2 text-sm text-gray-700">
                            <div>
                                <p className="text-xs text-gray-400">Mobile</p>
                                <p>{user.mobile}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-400">Government ID</p>
                                <p>{user.gov_id_type}</p>
                            </div>
                        </div>

                        <button
                            onClick={() => viewDocument(user.id)}
                            className="mt-3 w-full rounded-xl bg-gray-100 px-4 py-2 text-sm font-medium text-orange-600 transition hover:bg-orange-100 cursor-pointer"
                        >
                            View Document
                        </button>

                        <div className="mt-3 flex items-center gap-3">
                            <button
                                onClick={() =>
                                    handleApprove(user.id)
                                }
                                className={`flex-1 rounded-xl bg-green-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-600 ${user.registration_status === "APPROVED" ? "opacity-0 cursor-not-allowed" : ""}`}
                            >
                                {user.registration_status === "APPROVED" ? "Approved" : "Approve"}
                            </button>

                            <button
                                onClick={() =>
                                    handleResubmit(user.id)
                                }
                                className={`flex-1 rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 cursor-pointer ${user.registration_status === "APPROVED" ? "opacity-50 cursor-not-allowed" : ""}`}
                            >
                                {user.registration_status === "APPROVED" ? "Reject" : "Resubmit"}
                            </button>
                        </div>
                    </div>
                ))}

                {/* Empty State */}
                {users.length === 0 && (
                    <div className="flex items-center justify-center py-20 rounded-2xl bg-white shadow-xl">
                        <p className="text-lg font-medium text-gray-500">
                            No KYC requests found
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}