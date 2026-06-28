import React, { useState, useEffect } from 'react';
import { getVendors, getCategories, getUnitAndTypeList, addPurchaseDetail } from '../services/api';

const initialForm = {
    vendorName: '',
    materialCategoryId: '',
    materialTypeId: '',
    brandName: '',
    unitId: '',
    quantity: '',
    purchaseAmount: '',
    purchaseDate: '',
};

export default function PurchaseEntry() {
    const [form, setForm] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [vendors, setVendors] = useState([]);
    const [categories, setCategories] = useState([]);
    const [materialTypes, setMaterialTypes] = useState([]);
    const [units, setUnits] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [savedPurchase, setSavedPurchase] = useState(null);
    const [apiError, setApiError] = useState('');

    useEffect(() => {
        getVendors().then(setVendors).catch(() => setApiError('Failed to load vendors.'));
        getCategories().then(setCategories).catch(() => {});
    }, []);

    const handleCategoryChange = async (categoryId) => {
        setForm(f => ({ ...f, materialCategoryId: categoryId, materialTypeId: '', unitId: '' }));
        setMaterialTypes([]);
        setUnits([]);
        if (!categoryId) return;
        try {
            const data = await getUnitAndTypeList(categoryId);
            setMaterialTypes(data.materialTypeList || []);
            setUnits(data.unitList || []);
        } catch {
            setApiError('Failed to load material types and units.');
        }
    };

    const validate = () => {
        const e = {};
        if (!form.vendorName) e.vendorName = 'Vendor name is a required field.';
        if (!form.materialCategoryId) e.materialCategoryId = 'Material category is a required field.';
        if (!form.materialTypeId) e.materialTypeId = 'Material type is a required field.';
        if (!form.brandName.trim()) e.brandName = 'Brand name is a required field.';
        if (!form.unitId) e.unitId = 'Unit is a required field.';
        if (!form.quantity || Number(form.quantity) <= 0) e.quantity = 'Quantity is a required field.';
        if (!form.purchaseAmount || Number(form.purchaseAmount) <= 0) e.purchaseAmount = 'Purchase amount is a required field.';
        if (!form.purchaseDate) {
            e.purchaseDate = 'PurchaseDate is a required field.';
        } else if (new Date(form.purchaseDate) >= new Date()) {
            e.purchaseDate = 'Purchase date must be in the past.';
        }
        return e;
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(f => ({ ...f, [name]: value }));
        setErrors(err => ({ ...err, [name]: '' }));
        setApiError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const e2 = validate();
        if (Object.keys(e2).length > 0) { setErrors(e2); return; }

        setSubmitting(true);
        setApiError('');
        try {
            const payload = {
                ...form,
                quantity: Number(form.quantity),
                purchaseAmount: Number(form.purchaseAmount),
            };
            const data = await addPurchaseDetail(payload);
            if (data.status === 'SUCCESS') {
                setSavedPurchase(data.purchase);
                setForm(initialForm);
                setMaterialTypes([]);
                setUnits([]);
            } else {
                setApiError(data.message || 'Submission failed. Please try again.');
            }
        } catch {
            setApiError('Could not connect to the server.');
        } finally {
            setSubmitting(false);
        }
    };


    const inputCls = (field) =>
        `w-full border rounded px-3 py-2 text-sm focus:outline-none focus:border-cyan-500 ${
            errors[field] ? 'border-red-500' : 'border-gray-300'
        }`;

    return (
        <div className="bg-white rounded shadow p-8">
            <h2 className="text-2xl font-bold mb-6">Add Purchase Entry</h2>

            {apiError && (
                <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-4 text-sm">
                    {apiError}
                </div>
            )}

            <form onSubmit={handleSubmit} noValidate>
                <div className="grid grid-cols-2 gap-x-8 gap-y-4">

                    <div>
                        <label className="block text-sm font-medium mb-1">Vendor Name</label>
                        <select name="vendorName" value={form.vendorName} onChange={handleChange} className={inputCls('vendorName')}>
                            <option value="">Select vendor</option>
                            {vendors.map(v => <option key={v.vendorId} value={v.vendorName}>{v.vendorName}</option>)}
                        </select>
                        {errors.vendorName && <p className="text-red-600 text-xs mt-1">{errors.vendorName}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Material Category</label>
                        <select name="materialCategoryId" value={form.materialCategoryId}
                                onChange={e => handleCategoryChange(e.target.value)} className={inputCls('materialCategoryId')}>
                            <option value="">Select category</option>
                            {categories.map(c => <option key={c.categoryId} value={c.categoryId}>{c.categoryName}</option>)}
                        </select>
                        {errors.materialCategoryId && <p className="text-red-600 text-xs mt-1">{errors.materialCategoryId}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Material Type</label>
                        <select name="materialTypeId" value={form.materialTypeId} onChange={handleChange}
                                disabled={!form.materialCategoryId} className={inputCls('materialTypeId')}>
                            <option value="">Select material type</option>
                            {materialTypes.map(t => <option key={t.typeId} value={t.typeId}>{t.typeName}</option>)}
                        </select>
                        {errors.materialTypeId && <p className="text-red-600 text-xs mt-1">{errors.materialTypeId}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Brand Name</label>
                        <input type="text" name="brandName" value={form.brandName} onChange={handleChange}
                               placeholder="Enter brand name" className={inputCls('brandName')} />
                        {errors.brandName && <p className="text-red-600 text-xs mt-1">{errors.brandName}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Unit</label>
                        <select name="unitId" value={form.unitId} onChange={handleChange}
                                disabled={!form.materialCategoryId} className={inputCls('unitId')}>
                            <option value="">Select unit</option>
                            {units.map(u => <option key={u.unitId} value={u.unitId}>{u.unitName}</option>)}
                        </select>
                        {errors.unitId && <p className="text-red-600 text-xs mt-1">{errors.unitId}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Quantity</label>
                        <input type="number" name="quantity" value={form.quantity} onChange={handleChange}
                               placeholder="Enter quantity" min="1" className={inputCls('quantity')} />
                        {errors.quantity && <p className="text-red-600 text-xs mt-1">{errors.quantity}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Purchase Amount</label>
                        <input type="number" name="purchaseAmount" value={form.purchaseAmount} onChange={handleChange}
                               placeholder="Enter amount" min="0.01" step="0.01" className={inputCls('purchaseAmount')} />
                        {errors.purchaseAmount && <p className="text-red-600 text-xs mt-1">{errors.purchaseAmount}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Purchase Date</label>
                        <input type="date" name="purchaseDate" value={form.purchaseDate} onChange={handleChange}
                               max={new Date().toISOString().split('T')[0]} className={inputCls('purchaseDate')} />
                        {errors.purchaseDate && <p className="text-red-600 text-xs mt-1">{errors.purchaseDate}</p>}
                    </div>

                </div>

                <button type="submit" disabled={submitting}
                        className="mt-6 w-full bg-green-800 text-white py-3 rounded text-sm font-medium hover:bg-green-900 disabled:bg-gray-400">
                    {submitting ? 'Saving...' : 'Save Purchase'}
                </button>
            </form>

            {savedPurchase && (
                <div className='bg-green-100 my-4 rounded border text'>
                    <p className='text-green-900 px-2 py-2 font-medium'>Purchase details added successfully Transaction ID: {savedPurchase.transactionId}</p>
                </div>
            )}

        </div>
    );
}
