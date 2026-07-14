'use client'
import axios from "axios";
import { useEffect, useMemo, useState } from "react";

type KYCUser = {
    id: string;
    name: string;
    mobile: string;
    address: string;
    gov_id_type: string;
    document_url: string;
    status: "pending" | "approved" | "resubmit";
    created_at: string;
};

export default function CustomerKYCPage() {

    const [users, setUsers] =
        useState<KYCUser[]>([]);

    const [loading, setLoading] =
        useState(true);


    useEffect(() => {

        const fetchKYCUsers = async () => {

            try {

                const response = await fetch(
                    "http://localhost:3005/api/v1/kyc"
                );

                const data = await response.json();
                console.log('data kyc', data.data)

                if (data.success) {
                    setUsers(data.data);
                }

            } catch (error) {

                console.error(error);

            } finally {

                setLoading(false);
            }
        };

        fetchKYCUsers();

    }, []);
    const stats = useMemo(() => {
        return users.reduce(
            (acc, user) => {
                acc.total++;

                if (user.status === "approved") {
                    acc.approved++;
                } else if (user.status === "resubmit") {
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

    const handleApprove =
        async (id: string) => {

            try {

                const response = await fetch(
                    `http://localhost:3005/api/v1/kyc/${id}/approve`,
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
                                    status: "approved",
                                }
                                : user
                        )
                    );
                }

            } catch (error) {

                console.error(error);
            }
        };


    const handleResubmit =
        async (id: string) => {

            try {

                const response = await fetch(
                    `http://localhost:3005/api/v1/kyc/${id}/resubmit`,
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
        try {
            const response = await axios.get(
                `http://localhost:3005/api/v1/kyc/${id}/doc`
            );
            console.log('presigned url', response.data.data)
            window.open(response.data.data, "_blank");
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
        <div className="min-h-screen bg-[#f5f7fb] p-6">

            {/* Header */}
            <div className="mb-8 flex items-center justify-between">

                <div>
                    <h1 className="text-3xl font-bold text-gray-800">
                        Customer KYC Verification
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Review customer documents and approve KYC submissions.
                    </p>
                </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">

                <div className="bg-white rounded-2xl p-6 shadow">
                    <p className="text-sm text-gray-500">
                        Total Registrations
                    </p>

                    <h2 className="mt-2 text-3xl font-bold">
                        {stats.total}
                    </h2>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow">
                    <p className="text-sm text-gray-500">
                        Approved
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-green-600">
                        {stats.approved}
                    </h2>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow">
                    <p className="text-sm text-gray-500">
                        Resubmission
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-red-500">
                        {stats.resubmit}
                    </h2>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow">
                    <p className="text-sm text-gray-500">
                        Pending
                    </p>

                    <h2 className="mt-2 text-3xl font-bold text-yellow-500">
                        {stats.pending}
                    </h2>
                </div>
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-3xl bg-white shadow-xl">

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
                                                {user.name}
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
                                            className={`rounded-full px-4 py-2 text-xs font-semibold ${user.status === "approved"
                                                ? "bg-green-100 text-green-700"
                                                : user.status === "resubmit"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                                }`}
                                        >
                                            {user.status}
                                        </span>
                                    </td>


                                    {/* Actions */}
                                    <td className="px-6 py-5">

                                        <div className="flex items-center justify-center gap-3">

                                            <button
                                                onClick={() =>
                                                    handleApprove(user.id)
                                                }
                                                className="rounded-xl bg-green-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-600 cursor-pointer"
                                            >
                                                Approve
                                            </button>

                                            <button
                                                onClick={() =>
                                                    handleResubmit(user.id)
                                                }
                                                className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 cursor-pointer"
                                            >
                                                Resubmit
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
        </div>
    );
}