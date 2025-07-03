import { WorkOrderDetatil } from "./workOrderDetail";

export type WorkOrder = {
    id: number;
    code: string;
    work_order_products: WorkOrderDetatil[];
    status?:string;
    ppic?:{
        id: number;
        name: string;
    };
    created_at:string;
} 