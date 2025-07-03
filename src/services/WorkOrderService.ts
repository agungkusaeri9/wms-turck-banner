import { ApiResponse } from "@/types/api";
import { FetchFunctionWithPagination, PaginatedResponse } from "@/types/fetch";
import { WorkOrder } from "@/types/workOrder";
import api from "@/utils/api";

const get: FetchFunctionWithPagination<WorkOrder> = async (
  page = 1,
  limit = 10,
  keyword = "",
  status = null
): Promise<PaginatedResponse<WorkOrder>> => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
   const params: any = {
    page,
    limit,
    keyword,
    paginate: true,
    status
  };
  
  // if (status) params.status = status;
  const response = await api.get<PaginatedResponse<WorkOrder>>("work-orders", { params });
  return response.data;
};

const getWithoutPagination = async (
  keyword?: string,
): Promise<ApiResponse<WorkOrder[]>> => {
  const response = await api.get<ApiResponse<WorkOrder[]>>("work-orders", {
    params: { keyword, paginate: false },
  });
  return response.data;
};


const create = async (data: unknown) => {
  try {
    const response = await api.post("work-orders", data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getById = async (id: number) => {
  try {
    const response = await api.get(`work-orders/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const update = async (id: number, data: {
  work_order_products: {
    product_id: number;
    quantity: number;
  }[];
}) => {
  try {
    const response = await api.put(`work-orders/${id}`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const updateStatus = async (id: number, data: {
  status: string;
}) => {
  try {
    const response = await api.patch(`work-orders/${id}/status`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const remove = async (id: number): Promise<void> => {
  try {
    const response =  await api.delete(`work-orders/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};


const WorkOrderService = { get,getWithoutPagination, create, getById, update, updateStatus, remove };
export default WorkOrderService;