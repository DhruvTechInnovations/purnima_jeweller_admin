"use client"
import React from 'react';
import { useRouter } from 'next/navigation'

const Enquiries = () => {
    const router = useRouter()
    return (
        <div>
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
                <div className="max-w-lg w-full bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">

                    <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-amber-100">
                        🚧
                    </div>

                    <h1 className="mt-6 text-2xl font-bold text-gray-900">
                        Enquiries Page Under Development
                    </h1>

                    <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                        This page is currently being developed and will be available soon.
                    </p>

                    <button
                        className="mt-6 w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 rounded-xl transition-colors cursor-pointer"
                        onClick={() => router.push('/dashboard')}
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Enquiries;
