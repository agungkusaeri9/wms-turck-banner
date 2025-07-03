"use client"
import React, { useEffect, useState } from "react";
import ComponentCard from "@/components/common/ComponentCard";
import { useParams } from "next/navigation";
import { useFetchById } from "@/hooks/useFetchDetailData";
import Breadcrumb from "@/components/common/Breadcrumb";
import { dateFormat } from "@/utils/dateFormat";
import { WorkOrder } from "@/types/workOrder";
import WorkOrderService from "@/services/WorkOrderService";
import Loading from "@/components/common/Loading";
import Button from "@/components/ui/button/Button";
import Modal from "@/components/common/Modal";
import SelectLabel from "@/components/form/FormSelect";
import { useUpdateData } from "@/hooks/useUpdateData";

export default function Page() {
    const [modal, setModal] = useState(false);
    const params = useParams();
    const id = Number(params.id);
    const [form, setForm] = useState<{ status: string | null }>({
        status: null
    });
    const statuses = form.status === "pending"
        ? ["reject"]
        : form.status === "reject"
            ? ["pending"]
            : [];
    const { data: workOrder, refetch } = useFetchById<WorkOrder>(WorkOrderService.getById, id, "workOrderDetail");

    const { mutate: updateStatus, isPending } = useUpdateData(
        WorkOrderService.updateStatus,
        id,
        "workOrderDetail",
        `/work-orders/${id}`
    );

    useEffect(() => {
        if (workOrder) {
            setForm({ status: workOrder.status ?? 'pending' });
        }
    }, [workOrder])

    if (!workOrder) return (
        <Loading />
    );

    const handleUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (form.status) {
            updateStatus({ status: form.status }, {
                onSuccess: () => {
                    setModal(false);
                    refetch();
                }
            });
        }
    }

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        setForm(prev => ({ ...prev, status: e.target.value }));
    }

    return (
        <div className="space-y-6">
            <Breadcrumb
                items={[
                    { label: 'Dashboard', href: '/dashboard' },
                    { label: 'Work Order', href: '/work-orders' },
                    { label: 'Detail' }
                ]}
            />

            <Modal isOpen={modal} onClose={() => setModal(false)} title="Edit Status Work Order" size="md">
                <form onSubmit={handleUpdate}>
                    <SelectLabel
                        label="Status"
                        name="status"
                        placeholder="Choose Status"
                        required
                        options={statuses.map(s => ({
                            label: s.charAt(0).toUpperCase() + s.slice(1),
                            value: s
                        }))}
                        value={form.status || ''}
                        onChange={handleChange}
                    />
                    <div className="flex justify-end gap-2 mt-6">
                        <Button type="button" variant="secondary" onClick={() => setModal(false)}>Cancel</Button>
                        <Button type="submit" variant="primary" disabled={isPending} loading={isPending}>
                            Update Status
                        </Button>
                    </div>
                </form>
            </Modal>

            <div className="grid gap-6">
                <ComponentCard title="Work Order Detail" className="w-full">
                    <div className="grid grid-cols-1 gap-8">
                        <div className="space-y-4">
                            <div className="grid grid-cols-4 gap-4">
                                <div className="space-y-1">
                                    <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Date
                                    </div>
                                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {dateFormat(workOrder?.created_at)}
                                    </div>
                                </div>
                                <div className="space-y-1">
                                    <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        PPIC Name
                                    </div>
                                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {workOrder?.ppic?.name}
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Code
                                    </div>
                                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {workOrder?.code}
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                        Status
                                    </div>
                                    <div className="text-sm font-semibold text-gray-900 dark:text-white">
                                        {workOrder?.status || "Pending"}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                </ComponentCard>
                <ComponentCard title="List Products" className="w-full">
                    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                    {workOrder?.work_order_products?.map((detail: any, index: number) => (
                        <div key={`key-${detail.id}-${index}`} className="mb-8">
                            <div className="font-semibold text-base mb-1">
                                {detail.product?.name || '-'} <span className="text-xs text-gray-500">x{detail.quantity}</span>
                            </div>
                            <div className="text-sm text-gray-500 mb-2">
                                {detail.product?.description}
                            </div>
                            {detail.product?.product_kanbans?.length > 0 && (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full border text-xs mt-2">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="border px-2 py-1">No</th>
                                                <th className="border px-2 py-1">Kanban Code</th>
                                                <th className="border px-2 py-1">Description</th>
                                                <th className="border px-2 py-1">Specification</th>
                                                <th className="border px-2 py-1">Quantity</th>
                                                <th className="border px-2 py-1">Total Quantity</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                            {detail.product.product_kanbans.map((kanban: any, idx: number) => (
                                                <tr key={kanban.id}>
                                                    <td className="border px-2 py-1 text-center">{idx + 1}</td>
                                                    <td className="border px-2 py-1">{kanban.kanban_code || kanban.code}</td>
                                                    <td className="border px-2 py-1">{kanban.kanban_description || kanban.description}</td>
                                                    <td className="border px-2 py-1">{kanban.kanban_specification || kanban.specification}</td>
                                                    <td className="border px-2 py-1 text-center">{kanban.quantity}</td>
                                                    <td className="border px-2 py-1 text-center">{kanban.total_quantity}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    ))}
                </ComponentCard>
            </div>
        </div>
    );
}
