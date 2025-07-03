"use client"
import React, { useState } from 'react';
import Breadcrumb from '@/components/common/Breadcrumb'
import ComponentCard from '@/components/common/ComponentCard'
import InputLabel from '@/components/form/FormInput';
import Button from '@/components/ui/button/Button';
import { useCreateData } from '@/hooks/useCreateData';
import { useFetchData } from '@/hooks/useFetchData';
import ProductService from '@/services/ProductService';
import WorkOrderService from '@/services/WorkOrderService';
import { Product } from '@/types/product';
import SelectLabel from '@/components/form/FormSelect';

export default function CreateWorkOrder() {
    const { data: products } = useFetchData(ProductService.getWithoutPagination, "products", false);
    const { mutate: createMutation, isPending } = useCreateData(
        WorkOrderService.create,
        ["workOrders"],
        "/work-orders"
    );

    const [workOrderProducts, setWorkOrderProducts] = useState([
        { product_id: 0, quantity: 1 }
    ]);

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
        console.log({ payload });
        createMutation(payload, {
            onSuccess: () => {
                setWorkOrderProducts([{ product_id: 0, quantity: 1 }]);
            }
        });
    };

    return (
        <div>
            <Breadcrumb
                items={[
                    { label: 'Dashboard', href: '/dashboard' },
                    { label: 'Work Orders', href: '/work-orders' },
                    { label: 'Create' }
                ]}
            />
            <div className="space-y-6">
                <ComponentCard title="Create Work Order">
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
                                        <InputLabel
                                            label='Quantity'
                                            name='quantity'
                                            type="number"
                                            defaultValue={item.quantity}
                                            onChange={e => handleQuantityChange(idx, Number(e.target.value))}
                                            required
                                            placeholder='Enter quantity'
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
                                Create Work Order
                            </Button>
                        </div>
                    </form>
                </ComponentCard>
            </div>
        </div>
    );
}
