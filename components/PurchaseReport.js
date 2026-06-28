import React, { useState, useEffect } from 'react';
import { getVendors, getPurchaseDetails } from '../services/api';

export default function PurchaseReport() {
    const [vendors, setVendors] = useState([]);
    const [vendorName, setVendorName] = useState('');
    const [fromDate, setFromDate] = useState('');
    const [toDate, setToDate] = useState('');
    const [errors, setErrors] = useState({});
    const [results, setResults] = useState([]);
    const [searched, setSearched] = useState(false);
    const [loading, setLoading] = useState(false);
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        getVendors().then(setVendors).catch(() => setApiError('Failed to load vendors.'));
    }, []);

    const validate = () => {
        const e = {};
        if (!vendorName) e.vendorName = 'Please select a vendor.';
        if (fromDate && toDate && new Date(fromDate) > new Date(toDate))
            e.toDate = 'To date must be after from date.';
        return e;
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        const e2 = validate();
        if (Object.keys(e2).length > 0) { setErrors(e2); return; }

        setLoading(true);
        setApiError('');
        setErrors({});
        setResults([]);

        try {
            const payload = { vendorName };
            if (fromDate) payload.fromDate = fromDate;
            if (toDate) payload.toDate = toDate;

            const data = await getPurchaseDetails(payload);
            setResults(Array.isArray(data) ? data : []);
            setSearched(true);
        } catch {
            setApiError('Could not connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setVendorName('');
        setFromDate('');
        setToDate('');
        setErrors({});
        setResults([]);
        setSearched(false);
        setApiError('');
    };

    const inputCls = (field) =>
        `w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-cyan-500 ${
            errors[field] ? 'border-red-500' : 'border-gray-300'
        }`;

    return (
        <div className="bg-white rounded shadow p-8">
            <h2 className="text-2xl font-bold mb-6">Fetch Report</h2>

            {apiError && (
                <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                    {apiError}
                </div>
            )}

            <form onSubmit={handleSearch} noValidate>
                <div className="grid grid-cols-2 gap-x-8 gap-y-4 mb-4">

                    <div>
                        <label className="block text-sm font-medium mb-1">Vendor Name</label>
                        <select value={vendorName} onChange={e => { setVendorName(e.target.value); setErrors({}); }}
                                className={inputCls('vendorName')}>
                            <option value="">Select vendor</option>
                            {vendors.map(v => <option key={v.vendorId} value={v.vendorName}>{v.vendorName}</option>)}
                        </select>
                        {errors.vendorName && <p className="text-red-600 text-xs mt-1">{errors.vendorName}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">From Date</label>
                        <input type="date" value={fromDate}
                               onChange={e => { setFromDate(e.target.value); setErrors({}); }}
                               max={toDate || undefined}
                               className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-cyan-500" />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">To Date</label>
                        <input type="date" value={toDate}
                               onChange={e => { setToDate(e.target.value); setErrors({}); }}
                               min={fromDate || undefined}
                               className={inputCls('toDate')} />
                        {errors.toDate && <p className="text-red-600 text-xs mt-1">{errors.toDate}</p>}
                    </div>

                </div>

                <button type="submit" disabled={loading}
                        className="w-full bg-green-800 text-white py-3 rounded text-sm font-medium hover:bg-green-900 disabled:bg-gray-400 mb-2">
                    {loading ? 'Searching...' : 'Get Report'}
                </button>
                <button type="button" onClick={handleReset}
                        className="w-full border border-gray-400 text-gray-600 py-2 rounded text-sm hover:bg-gray-50">
                    Reset
                </button>
            </form>

            {loading && <p className="text-center text-gray-500 mt-6 text-sm">Loading results...</p>}

            {searched && !loading && (
                results.length === 0 ? (
                    <p className="text-center text-gray-400 mt-8 text-sm">No purchase records found for the selected criteria.</p>
                ) : (
                    <div className="mt-6 overflow-x-auto">
                        <p className="text-sm text-gray-500 mb-2">{results.length} record(s) found</p>
                        <table className="w-full text-sm border-collapse">
                            <thead>
                            <tr className="bg-gray-100 text-left">
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Purchase Id</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Transaction Id</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Vendor</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Category</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Type</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Brand</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Unit</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Quantity</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Amount</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Date</th>
                                <th className="px-3 py-2 border border-gray-200 font-semibold">Status</th>
                            </tr>
                            </thead>
                            <tbody>
                            {results.map((r, i) => (
                                <tr key={r.purchaseId || i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                    <td className="px-3 py-2 border border-gray-200">{r.purchaseId}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.transactionId}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.vendorName}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.materialCategoryId}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.materialTypeId}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.brandName}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.unitId}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.quantity}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.purchaseAmount}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.purchaseDate}</td>
                                    <td className="px-3 py-2 border border-gray-200">{r.status}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )
            )}
        </div>
    );
}
