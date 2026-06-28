const BASE_URL = 'http://localhost:8080';

export const getVendors = () =>
  fetch(`${BASE_URL}/vendors`).then(r => r.json());

export const getCategories = () =>
  fetch(`${BASE_URL}/categories`).then(r => r.json());

export const getUnitAndTypeList = (materialCategoryId) =>
  fetch(`${BASE_URL}/getUnitAndTypeList`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ materialCategoryId }),
  }).then(r => r.json());

export const addPurchaseDetail = (payload) =>
  fetch(`${BASE_URL}/addPurchaseDetail`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(r => r.json());

export const getPurchaseDetails = (payload) =>
  fetch(`${BASE_URL}/report/controller/getPurchaseDetails`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(r => r.json());
