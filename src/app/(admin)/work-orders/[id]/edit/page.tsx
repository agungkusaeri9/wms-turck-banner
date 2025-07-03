"use client"
import React, { useEffect, useState } from 'react';
import Breadcrumb from '@/components/common/Breadcrumb'
import ComponentCard from '@/components/common/ComponentCard'
import Button from '@/components/ui/button/Button';
import { useUpdateData } from '@/hooks/useUpdateData';
import { useFetchData } from '@/hooks/useFetchData';
import { useFetchById } from '@/hooks/useFetchDetailData';
import ProductService from '@/services/ProductService';
import WorkOrderService from '@/services/WorkOrderService';
import { Product } from '@/types/product';
import { WorkOrder } from '@/types/workOrder';
import SelectLabel from '@/components/form/FormSelect';
import { useParams } from 'next/navigation';

export default function EditWorkOrder() {
    const params = useParams();
    const id = Number(params.id);

    const { data: products } = useFetchData(ProductService.getWithoutPagination, "products", false);
    const { data: workOrder, refetch } = useFetchById<WorkOrder>(WorkOrderService.getById, id, "workOrder");
    const { mutate: updateMutation, isPending } = useUpdateData(
        WorkOrderService.update,
        id,
        "workOrderDetailUpdate",
        "/work-orders"
    );

    const [workOrderProducts, setWorkOrderProducts] = useState([
        { product_id: 0, quantity: 1 }
    ]);

    useEffect(() => {
        if (workOrder) {
            setWorkOrderProducts(
                Array.isArray(workOrder.work_order_products) && workOrder.work_order_products.length > 0
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    ? workOrder.work_order_products.map((item: any) => ({
                        product_id: item?.product?.id || item?.product_id || 0,
                        quantity: item?.quantity ?? 1
                    }))
                    : [{ product_id: 0, quantity: 1 }]
            );
        }
    }, [workOrder]);

    const handleProductChange = (idx: number, value: number) => {
        setWorkOrderProducts(prev => prev.map((item, i) => i === idx ? { ...item, product_id: value } : item));
    };

    const handleQuantityChange = (idx: number, value: number) => {
        setWorkOrderProducts(prev => prev.map((item, i) => i === idx ? { ...item, quantity: value } : item));
    };

    const handleAddProduct = () => {
        setWorkOrderProducts(prev => ([...prev, { product_id: 0, quantity: 1 }]));
    };

    const handleRemoveProduct = (idx: number) => {
        setWorkOrderProducts(prev => prev.filter((_, i) => i !== idx));
    };

    const getAvailableProductOptions = (currentIdx: number) => {
        const selectedIds = workOrderProducts
            .map((item, idx) => idx !== currentIdx ? item.product_id : null)
            .filter(id => typeof id === 'number' && id !== 0);
        return products
            ? products.filter((p: Product) => !selectedIds.includes(p.id))
            : [];
    };

    const onSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const payload = {
            work_order_products: workOrderProducts.map(item => ({
                product_id: item.product_id,
                quantity: item.quantity
            }))
        };
        updateMutation(payload, {
            onSuccess: () => {
                refetch();
                if (workOrder) {
                    setWorkOrderProducts(
                        Array.isArray(workOrder.work_order_products) && workOrder.work_order_products.length > 0
                            // eslint-disable-next-line @typescript-eslint/no-explicit-any
                            ? workOrder.work_order_products.map((item: any) => ({
                                product_id: item?.product?.id || item?.product_id || 0,
                                quantity: item?.quantity ?? 1
                            }))
                            : [{ product_id: 0, quantity: 1 }]
                    );
                }
            }
        });
    };

    return (
        <div>
            <Breadcrumb
                items={[
                    { label: 'Dashboard', href: '/dashboard' },
                    { label: 'Work Orders', href: '/work-orders' },
                    { label: 'Edit' }
                ]}
            />
            <div className="space-y-6">
                <ComponentCard title="Edit Work Order">
                    <form onSubmit={onSubmit} className="space-y-4">
                        <div className='flex items-center justify-between'>
                            <Button variant="info" size='xs' type="button" onClick={handleAddProduct} >
                                + Add Product
                            </Button>
                        </div>
                        <div className="space-y-2">
                            {workOrderProducts.map((item, idx) => (
                                <div key={idx} className="flex items-start gap-4">
                                    <div className="flex-1 min-w-0">
                                        <SelectLabel
                                            label='Product'
                                            name={`work_order_products.${idx}.product_id`}
                                            options={getAvailableProductOptions(idx).map((product: Product) => ({
                                                label: product.name + " - " + product.description,
                                                value: product.id
                                            }))}
                                            value={item.product_id}
                                            onChange={e => handleProductChange(idx, Number(e.target.value))}
                                            required
                                        />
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
                                            onClick={() => handleRemoveProduct(idx)}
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
                                Update Work Order
                            </Button>
                        </div>
                    </form>
                </ComponentCard>
            </div>
        </div>
    );
}
