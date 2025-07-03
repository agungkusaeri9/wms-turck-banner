import { Kanban } from "./kanban";

export type Product = {
    id: number;
    name: string;
    description: string;
    product_kanbans:Kanban[];
    created_at: string;
    updated_at: string;
}