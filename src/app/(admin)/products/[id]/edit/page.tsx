"use client"
import React, { useEffect, useState } from 'react';
import Breadcrumb from '@/components/common/Breadcrumb'
import ComponentCard from '@/components/common/ComponentCard'
import InputLabel from '@/components/form/FormInput';
import Button from '@/components/ui/button/Button';
import { useUpdateData } from '@/hooks/useUpdateData';
import { useFetchData } from '@/hooks/useFetchData';
import KanbanService from '@/services/KanbanService';
import ProductService from '@/services/ProductService';
import { Kanban } from '@/types/kanban';
import { Product } from '@/types/product';
import { useFetchById } from '@/hooks/useFetchDetailData';
import { useParams } from 'next/navigation';

export default function EditProduct() {
    const params = useParams();
    const id = Number(params.id);

    const { data: kanbans } = useFetchData(KanbanService.getWithoutPagination, "kanbans", false);
    const { data: product, refetch } = useFetchById<Product>(ProductService.getById, id, "product");
    const { mutate: updateMutation, isPending } = useUpdateData(
        ProductService.update,
        id,
        "productDetail",
        "/products"
    );

    const [form, setForm] = useState({
        name: '',
        description: '',
        product_kanbans: [
            { kanban_id: 0, quantity: 1 }
        ]
    });

    useEffect(() => {
        if (product) {
            setForm({
                name: product.name,
                description: product.description,
                product_kanbans: Array.isArray(product.product_kanbans) && product.product_kanbans.length > 0
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    ? product.product_kanbans.map((item: any) => ({
                        kanban_id: item?.kanban?.id || item?.kanban_id || 0,
                        quantity: item?.quantity ?? 1
                    }))
                    : [{ kanban_id: 0, quantity: 1 }]
            });
        }
    }, [product]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleKanbanChange = (idx: number, value: number) => {
        setForm(prev => ({
            ...prev,
            product_kanbans: prev.product_kanbans.map((item, i) => i === idx ? { ...item, kanban_id: value } : item)
        }));
    };

    const handleQuantityChange = (idx: number, value: number) => {
        setForm(prev => ({
            ...prev,
            product_kanbans: prev.product_kanbans.map((item, i) => i === idx ? { ...item, quantity: value } : item)
        }));
    };

    const handleAddKanban = () => {
        setForm(prev => ({
            ...prev,
            product_kanbans: [...prev.product_kanbans, { kanban_id: 0, quantity: 1 }]
        }));
    };

    const handleRemoveKanban = (idx: number) => {
        setForm(prev => ({
            ...prev,
            product_kanbans: prev.product_kanbans.filter((_, i) => i !== idx)
        }));
    };

    const getAvailableKanbanOptions = (currentIdx: number) => {
        const selectedIds = form.product_kanbans
            .map((item, idx) => idx !== currentIdx ? item.kanban_id : null)
            .filter(id => typeof id === 'number' && id !== 0);
        return kanbans
            ? kanbans.filter((k: Kanban) => !selectedIds.includes(k.id))
            : [];
    };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            name: form.name,
            description: form.description,
            product_kanbans: form.product_kanbans.map(item => ({
                kanban_id: item.kanban_id,
                quantity: item.quantity
            }))
        };
        updateMutation(payload, {
            onSuccess: () => {
                refetch();
                if (product) {
                    setForm({
                        name: product.name,
                        description: product.description,
                        product_kanbans: Array.isArray(product.product_kanbans) && product.product_kanbans.length > 0
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            ? product.product_kanbans.map((item: any) => ({
                                kanban_id: item?.kanban?.id || item?.kanban_id || 0,
                                quantity: item?.quantity ?? 1
                            }))
                            : [{ kanban_id: 0, quantity: 1 }]
                    });
                }
            }
        });
    };

    return (
        <div>
            <Breadcrumb
                items={[
                    { label: 'Dashboard', href: '/dashboard' },
                    { label: 'Products', href: '/products' },
                    { label: 'Edit' }
                ]}
            />
            <div className="space-y-6">
                <ComponentCard title="Edit Product">
                    <form onSubmit={onSubmit} className="space-y-4">
                        <h3 className="text-lg font-semibold mb-6">Form Product</h3>
                        <div className='grid grid-cols-2 gap-4'>
                            <InputLabel
                                label="Name"
                                name="name"
                                type="text"
                                required
                                placeholder="Enter product name"
                                defaultValue={form.name}
                                onChange={handleChange}
                            />
                            <InputLabel
                                label="Description"
                                name="description"
                                type="text"
                                required
                                placeholder="Enter product description"
                                defaultValue={form.description}
                                onChange={handleChange}
                            />
                        </div>
                        <div className='flex items-center justify-between'>
                            <h3 className="text-lg font-semibold mb-2">Form Part/Kanban</h3>
                            <Button variant="info" type="button" size="xs" onClick={handleAddKanban} >
                                + Tambah Kanban/Part
                            </Button>
                        </div>
                        <div className="space-y-2">
                            {form.product_kanbans.map((item, idx) => (
                                <div key={idx} className="flex items-start gap-4">
                                    <div className="flex-1 min-w-0">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Kanban</label>
                                        <select
                                            className="w-full border rounded px-2 py-2"
                                            value={item.kanban_id}
                                            onChange={e => handleKanbanChange(idx, Number(e.target.value))}
                                            required
                                        >
                                            <option value={0}>Pilih Kanban</option>
                                            {getAvailableKanbanOptions(idx).map((kanban: Kanban) => (
                                                <option key={kanban.id} value={kanban.id}>
                                                    {kanban.code} - {kanban.description}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="w-40">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">Quantity</label>
                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={e => handleQuantityChange(idx, Number(e.target.value))}
                                            required
                                            placeholder="Enter quantity"
                                            className="h-11 w-full rounded-lg border appearance-none px-4 py-2.5 text-sm shadow-theme-xs placeholder:text-gray-400 focus:outline-hidden focus:ring-3 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30 dark:focus:border-brand-800 bg-transparent text-gray-800 border-gray-300 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800"
                                        />
                                    </div>
                                    <div className="w-28 flex items-start pt-6">
                                        <Button
                                            type="button"
                                            variant="danger"
                                            size="sm"
                                            className="ml-2 w-full"
                                            onClick={() => handleRemoveKanban(idx)}
                                        >
                                            Hapus
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-end gap-2 mt-6">
                            <Button
                                type="submit"
                                size="sm"
                                variant="primary"
                                className="px-4"
                                disabled={isPending}
                                loading={isPending}
                            >
                                Update Product
                            </Button>
                        </div>
                    </form>
                </ComponentCard>
            </div>
        </div >
    );
}
