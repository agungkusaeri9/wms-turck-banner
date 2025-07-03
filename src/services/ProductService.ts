import { ApiResponse } from "@/types/api";
import { FetchFunctionWithPagination, PaginatedResponse } from "@/types/fetch";
import { Product } from "@/types/product";
import api from "@/utils/api";
interface IForm {
  name:string;
  description:string;
  product_kanbans: { kanban_id: number; quantity: number }[];
}

const get: FetchFunctionWithPagination<Product> = async (
  page = 1,
  limit = 10,
  keyword = ""
): Promise<PaginatedResponse<Product>> => {
  const response = await api.get<PaginatedResponse<Product>>("products", {
    params: { limit, keyword, page, paginate: true },
  });
  return response.data;
};

const getWithoutPagination = async (
  keyword?: string,
): Promise<ApiResponse<Product[]>> => {
  const response = await api.get<ApiResponse<Product[]>>("products", {
    params: { keyword, paginate: false },
  });
  return response.data;
};


const create = async (data: IForm) => {
  try {
    const response = await api.post("products", data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const getById = async (id: number) => {
  try {
    const response = await api.get(`products/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const update = async (id: number, data: IForm) => {
  try {
    const response = await api.put(`products/${id}`, data);
    return response.data;
  } catch (error) {
    throw error;
  }
};

const remove = async (id: number): Promise<void> => {
  try {
    const response =  await api.delete(`products/${id}`);
    return response.data;
  } catch (error) {
    throw error;
  }
};


const ProductService = { get,getWithoutPagination, create, getById, update, remove };
export default ProductService;