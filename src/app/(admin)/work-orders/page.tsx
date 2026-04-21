"use client";
import React, { Suspense, useState } from "react";
import ButtonLink from "@/components/ui/button/ButtonLink";
import Breadcrumb from "@/components/common/Breadcrumb";
import { useDeleteData } from "@/hooks/useDeleteData";
import { confirmDelete } from "@/utils/confirm";
import Button from "@/components/ui/button/Button";
import DataTable from "@/components/common/DataTable";
import Loading from "@/components/common/Loading";
import WorkOrderService from "@/services/WorkOrderService";
import { WorkOrder } from "@/types/workOrder";
import { dateFormat } from "@/utils/dateFormat";
import FilterWorkOrder from "@/components/pages/work-orders/Filter";
import { useFetchDataWorkOrder } from "@/hooks/useFetchDataWorkOrder";
import { getCookie } from 'cookies-next';

function WorkOrderListPage() {
    const role = getCookie('role');
    const [filter, setFilter] = useState<{ status: string | null }>({
        status: null
    });
    const {
        data: workOrders,
        isLoading,
        setKeyword,
        setCurrentPage,
        setLimit,
        limit,
        keyword,
        pagination
    } = useFetchDataWorkOrder(WorkOrderService.get, "workOrders", true, filter);
    const { mutate: remove } = useDeleteData(WorkOrderService.remove, ["workOrders"]);

    const handleDelete = async (id: number) => {
        const confirmed = await confirmDelete();
        if (confirmed) {
            remove(id);
        }
    };

    const columns = [
        // {
        //     header: "#",
        //     accessorKey: "id",
        //     cell: (item: Rack) => {
        //         const index = workOrders?.findIndex((rack: Rack) => rack.id === item.id) ?? 0;
        //         return index + 1;
        //     },
        // },
        {
            header: "Date",
            accessorKey: "date",
            cell: (item: WorkOrder) => {
                return dateFormat(item.created_at);
            }
        },
        {
            header: "Code",
            accessorKey: "code",
        },
        {
            header: "Status",
            accessorKey: "status",
            cell: (item: WorkOrder) => {
                const status = item.status;

                const getStatusStyle = (status: string) => {
                    switch (status.toLowerCase()) {
                        case "pending":
                            return "bg-yellow-100 text-yellow-800";
                        case "success":
                            return "bg-cyan-100 text-cyan-800";
                        case "failed":
                            return "bg-red-100 text-red-800";
                        case "reject":
                            return "bg-red-200 text-red-900";
                        case "processing":
                            return "bg-blue-100 text-blue-800";
                        case "finished":
                            return "bg-green-100 text-green-800";
                        default:
                            return "bg-gray-100 text-gray-800";
                    }
                };

                return (
                    <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusStyle(status || '')}`}
                    >
                        {status}
                    </span>
                );
            }
        },
        {
            header: "Action",
            accessorKey: "id",
            cell: (item: WorkOrder) => (
                <div className="flex items-center gap-2">
                    <ButtonLink
                        href={`/work-orders/${item.id}`}
                        variant="info"
                        size="xs"
                    >
                        Show
                    </ButtonLink>
                    {role === 'ppic' && item.status === "pending" && (
                        <ButtonLink
                            href={`/work-orders/${item.id}/edit`}
                            variant="warning"
                            size="xs"
                        >
                            Edit
                        </ButtonLink>
                    )}
                    {/* {role === 'ppic' && item.status === "pending" && (
                        <Button
                            onClick={() => handleDelete(item.id)}
                            variant="danger"
                            size="xs"
                        >
                            Delete
                        </Button>
                    )} */}
                    <Button
                        onClick={() => handleDelete(item.id)}
                        variant="danger"
                        size="xs"
                    >
                        Delete
                    </Button>
                </div>
            ),
        },
    ];

    return (
        <div>
            <Breadcrumb items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Work Orders', href: '/work-orders' }]} />
            <div className="space-y-6">
                <DataTable
                    title="Work Order List"
                    headerRight={
                        <FilterWorkOrder filter={filter} setFilter={setFilter} />
                    }
                    columns={columns}
                    data={workOrders || []}
                    isLoading={isLoading}
                    pagination={{
                        currentPage: pagination?.curr_page || 1,
                        totalPages: pagination?.total_page || 1,
                        totalItems: pagination?.total || 0,
                        itemsPerPage: limit,
                        onPageChange: setCurrentPage,
                        onLimitChange: setLimit,
                    }}
                    search={{
                        value: keyword,
                        onChange: setKeyword,
                        placeholder: "Search work orders...",
                    }}
                />
            </div>
        </div>
    );
}
export default function Page() {
    return (
        <Suspense fallback={<Loading />}>
            <WorkOrderListPage />
        </Suspense>
    );
}
