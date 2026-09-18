'use client'
import { useState } from "react";

export default function SchemeModal({
    show,
    setShow,
    newScheme,
    setNewScheme,
    handleCreateScheme,
}: any) {
    if (!show) return;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">

            {/* BACKDROP */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setShow(false)}
            />

            {/* MODAL */}
            <div className="relative z-10 w-[95vw] max-w-6xl h-[90vh] overflow-hidden rounded-3xl bg-white shadow-2xl">

                <div className="flex h-full">

                    {/* LEFT FORM */}
                    <div className="flex-1 overflow-y-auto p-8">

                        {/* HEADER */}
                        <div className="flex items-center justify-between">
                            <h2 className="text-2xl font-bold">
                                Create New Scheme
                            </h2>

                            <button
                                onClick={() => setShow(false)}
                                className="rounded-full bg-gray-100 px-3 py-1 text-sm hover:bg-gray-200"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="mt-6 space-y-5">

                            {/* Title */}
                            <div>
                                <label className="text-sm font-medium">
                                    Scheme Name
                                </label>

                                <input
                                    value={newScheme.title}
                                    onChange={(e) =>
                                        setNewScheme({
                                            ...newScheme,
                                            title: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border p-3"
                                />
                            </div>

                            {/* Subtitle */}
                            <div>
                                <label className="text-sm font-medium">
                                    Subtitle
                                </label>

                                <input
                                    value={newScheme.subtitle}
                                    onChange={(e) =>
                                        setNewScheme({
                                            ...newScheme,
                                            subtitle: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border p-3"
                                />
                            </div>

                            {/* Type */}
                            <div>
                                <label className="text-sm font-medium">
                                    Type
                                </label>

                                <select
                                    value={newScheme.type}
                                    onChange={(e) =>
                                        setNewScheme({
                                            ...newScheme,
                                            type: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border p-3"
                                >
                                    <option value="Monthly">Monthly</option>
                                    <option value="Flexible">Flexible</option>
                                    <option value="Custom">Custom</option>
                                </select>
                            </div>

                            {/* Duration */}
                            <div>
                                <label className="text-sm font-medium">
                                    Duration
                                </label>

                                <input
                                    value={newScheme.duration}
                                    onChange={(e) =>
                                        setNewScheme({
                                            ...newScheme,
                                            duration: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border p-3"
                                />
                            </div>

                            {/* Monthly */}
                            <div>
                                <label className="text-sm font-medium">
                                    Monthly Amount
                                </label>

                                <input
                                    type="number"
                                    value={newScheme.monthlyAmount}
                                    onChange={(e) =>
                                        setNewScheme({
                                            ...newScheme,
                                            monthlyAmount: e.target.value,
                                        })
                                    }
                                    className="mt-2 w-full rounded-xl border p-3"
                                />
                            </div>

                            {/* Benefits */}
                            <div>
                                <label className="text-sm font-medium">
                                    Benefits
                                </label>

                                <textarea
                                    value={newScheme.benefits}
                                    onChange={(e) =>
                                        setNewScheme({
                                            ...newScheme,
                                            benefits: e.target.value,
                                        })
                                    }
                                    rows={5}
                                    className="mt-2 w-full rounded-xl border p-3"
                                />
                            </div>

                            {/* Theme */}
                            <div>
                                <label className="text-sm font-medium">
                                    Theme Color
                                </label>

                                <input
                                    type="color"
                                    value={newScheme.themeColor}
                                    onChange={(e) =>
                                        setNewScheme({
                                            ...newScheme,
                                            themeColor: e.target.value,
                                        })
                                    }
                                    className="mt-2 h-12 w-20"
                                />
                            </div>

                            {/* ACTIVE */}
                            <div className="flex items-center justify-between rounded-xl border p-4">
                                <div>
                                    <p className="font-medium">Active Scheme</p>
                                    <p className="text-xs text-gray-500">
                                        Enable for users
                                    </p>
                                </div>

                                <input
                                    type="checkbox"
                                    checked={newScheme.active}
                                    onChange={(e) =>
                                        setNewScheme({
                                            ...newScheme,
                                            active: e.target.checked,
                                        })
                                    }
                                />
                            </div>

                            {/* BUTTONS */}
                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleCreateScheme}
                                    className="flex-1 rounded-xl bg-[#5f2f3a] py-3 text-white hover:bg-pink-600"
                                >
                                    Create Scheme
                                </button>

                                <button
                                    onClick={() => setShow(false)}
                                    className="rounded-xl border px-4 py-3"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT PREVIEW */}
                    <div
                        className="w-[420px] border-l p-6"
                        style={{
                            background:
                                newScheme.themeColor || "#5f2f3a"
                        }}
                    >
                        <div className="rounded-2xl bg-white/10 p-6 text-white">

                            <h2 className="text-2xl font-bold">
                                {newScheme.title ||
                                    "Scheme Preview"}
                            </h2>

                            <p className="mt-2 text-sm">
                                {newScheme.subtitle ||
                                    "Live preview"}
                            </p>

                            <div className="mt-6 rounded-xl bg-white/20 p-4">
                                <p className="text-xs">Monthly</p>
                                <p className="text-3xl font-bold">
                                    ₹
                                    {newScheme.monthlyAmount ||
                                        10000}
                                </p>
                            </div>

                            <div className="mt-6 space-y-2">
                                {(newScheme.benefits || "")
                                    .split("\n")
                                    .filter(Boolean)
                                    .map((b: string, i: number) => (
                                        <p key={i}>• {b}</p>
                                    ))}
                            </div>

                            <div className="mt-6">
                                <span
                                    className={`rounded-full px-3 py-1 text-xs ${newScheme.active
                                        ? "bg-green-400 text-black"
                                        : "bg-red-400 text-black"
                                        }`}
                                >
                                    {newScheme.active
                                        ? "ACTIVE"
                                        : "INACTIVE"}
                                </span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}