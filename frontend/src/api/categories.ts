import api from "./client";
import type {ApiResponse, Category} from "../types";

export const getCategories = () => 
  api.get<ApiResponse<Category[]>>("/categories").then((r) => r.data.data);
