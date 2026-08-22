import React from "react";
import Image from "next/image";
interface ReceiptProps {
    open: boolean;
    receipt: {
        paymentId: string;
        orderId: string;
        planName: string;
        amount: string | number;
        date: string;
        userName: string;
        userEmail: string;
    } | null;
    onClose: () => void;
}

export default function ReceiptModal({ open, receipt, onClose }: ReceiptProps) {
    if (!open || !receipt) return null;

    const handleDownload = () => {
        window.print(); // Triggers browser print to save as PDF
    };

    const totalAmount = Number(receipt.amount);
    const subtotal = (totalAmount / 1.18).toFixed(2);
    const gstAmount = (totalAmount - Number(subtotal)).toFixed(2);

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 overflow-y-auto">
            <div className="bg-white rounded-none w-full max-w-2xl p-8 shadow-2xl border border-gray-300 text-gray-900">

                {/* Printable Content Area */}
                <div id="printable-receipt" className="space-y-6 bg-white">

                    {/* Header: Logo & Invoice Title */}
                    <div className="flex justify-between items-start border-b border-gray-200 pb-6">
                        <div className="flex items-center space-x-3">
                            {/* Replace with your company logo img tag if available */}
                            {/* <div className="w-16 h-16 rounded-full border border-gray-300 flex items-center justify-center bg-gray-50 text-xs font-bold text-gray-500"> */}
                            <Image src="/solarlogo.svg" alt="" height={50} width={150} />
                            {/* </div> */}
                        </div>
                        <div className="text-right">
                            <h1 className="text-2xl font-bold tracking-widest text-gray-900">TAX INVOICE</h1>
                            <p className="text-sm font-mono text-gray-500 mt-1"># INV-{receipt.orderId.slice(-6).toUpperCase()}</p>
                        </div>
                    </div>

                    {/* Billed By & Billed To Section */}
                    <div className="grid grid-cols-2 gap-8 text-sm">
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Billed By</p>
                            <h3 className="font-bold text-gray-900">EMIT POWER</h3>
                            <p className="text-gray-600 mt-0.5">plot no 17, Patrakar Colony Rd, Sumer Nagar, Mansarovar, Jaipur, Rajasthan 302020</p>
                            <p className="text-gray-600">Jaipur, Rajasthan</p>
                        </div>
                        <div>
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Billed To</p>
                            <h3 className="font-bold text-gray-900">{receipt.userName}</h3>
                            <p className="text-gray-600 mt-0.5">{receipt.userEmail}</p>
                            <p className="text-gray-600">Jaipur, Rajasthan</p>
                        </div>
                    </div>

                    {/* Invoice Date Details */}
                    <div className="grid grid-cols-2 gap-8 text-sm border-t border-b py-3 border-gray-200">
                        <div>
                            <span className="text-xs text-gray-400 uppercase tracking-wider block font-semibold">Invoice Date</span>
                            <span className="font-medium text-gray-800">{receipt.date}</span>
                        </div>
                        <div>
                            <span className="text-xs text-gray-400 uppercase tracking-wider block font-semibold">Payment ID</span>
                            <span className="font-mono text-xs text-gray-800">{receipt.paymentId}</span>
                        </div>
                    </div>

                    {/* Item Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-gray-300 text-xs font-bold text-gray-500 uppercase">
                                    <th className="pb-3">Item Description</th>
                                    <th className="pb-3 text-center">Qty</th>
                                    <th className="pb-3 text-right">Rate (₹)</th>
                                    <th className="pb-3 text-right">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 text-gray-700">
                                <tr>
                                    <td className="py-3 font-medium text-gray-900">{receipt.planName}</td>
                                    <td className="py-3 text-center">1</td>
                                    <td className="py-3 text-right">₹{receipt.amount}</td>
                                    <td className="py-3 text-right font-semibold">₹{receipt.amount}</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    {/* Payment Details & Summary Block */}
                    <div className="flex justify-between items-start pt-6 border-t border-gray-200">
                        <div className="w-1/2 pr-4">
                            <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-1">Payment Details</p>
                            <div className="bg-gray-50 p-3 rounded text-xs text-gray-600 border border-gray-200 space-y-1">
                                <p className="font-semibold text-gray-800">Razorpay Secure Gateway</p>
                                <p className="font-mono text-[11px]">Txn: {receipt.paymentId}</p>
                            </div>
                        </div>

                        <div className="w-1/2 space-y-2 text-sm text-right pl-4">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Subtotal</span>
                                <span className="font-medium text-gray-800">₹{receipt.amount}</span>
                            </div>
                            <div className="flex justify-between border-b pb-2 border-gray-100">
                                <span className="text-gray-500">IGST @ 18%</span>
                                <span className="font-medium text-gray-800">Included</span>
                            </div>
                            <div className="flex justify-between text-base font-bold pt-1 text-gray-900">
                                <span>Total Amount</span>
                                <span>₹{receipt.amount}</span>
                            </div>
                        </div>
                    </div>

                </div>

                {/* Modal Action Buttons (Hidden when printing/downloading PDF) */}
                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-200 print:hidden">
                    <button
                        onClick={() => {
                            onClose();
                            window.location.reload();
                        }}
                        className="px-5 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded text-sm font-semibold transition"
                    >
                        Back
                    </button>
                    <button
                        onClick={handleDownload}

                        className="px-5 py-2 bg-blue-800 hover:bg-blue-900 text-white rounded text-sm font-semibold transition shadow-sm"
                    >
                        Download PDF
                    </button>

                </div>

            </div>
        </div>
    );
}