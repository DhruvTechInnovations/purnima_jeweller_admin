import { toast } from "sonner";
import axios from "axios"
import Privateapi from "./axiosInstance";
import { is } from "zod/locales";

const api = axios.create({
    baseURL: "http://localhost:3005/api/v1",
    timeout: 10000,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
})
const api2 = axios.create({
    baseURL: "http://localhost:3001/api/gold-price",
    timeout: 10000,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
})
// =========== Auth =========================================
export const login = async ({ email, password }: { email: string, password: string }) => {
    try {
        const response = await api.post("/login", {
            email,
            password,
        });
        console.log(response.status, "response.data");
        toast.success("Login successful");
        return response.status;
    } catch (error: any) {
        toast.error(error.message);
    }
}



export const refresh = async () => {
    try {
        const res = await api.post('/auth/refresh', {}, { withCredentials: true });
        return res.data;
    } catch (err) {
        throw err;
    }
}

//========== UserProfile ==========

export const userProfile = async () => {
    try {
        const response = await Privateapi.get('/userProfile')
        return response.data
    }
    catch (err: any) {
        toast.error(err.message)
    }
}



// =========== Dashboard =========================================  
export const fetchDashboardAnalytics = async () => {
    try {
        const response = await api.get("/dashboard/analytics");
        return response.data;
    } catch (error: any) {
        toast.error(error.message);
    }
}

// =========== Schemes =========================================  
export const fetchSchemes = async () => {
    try {
        const response = await api.get("/schemes");
        console.log('res from fetch', response.data)
        return response.data;
    } catch (error: any) {
        toast.error(error.message);
    }
}
export const createSchemes = async (newScheme: any) => {
    try {
        const response = await api.post("/create-schemes", newScheme)
        return response.data
    }
    catch (err: any) {
        toast.error(err.message)
    }
}

export const updateScheme = async (shemeId: any) => {
    try {
        const response = await api.put(`/updateScheme/${shemeId}`)
        return response.data
    } catch (err: any) {
        toast.error(err.message)
    }
}

export const toggleSchemeStatus = async (id: any, is_active: any) => {

    try {
        const response = await api.patch(`/schemes/${id}/status`, { id, is_active })
        return response.data

    } catch (err: any) {
        toast.error(err.message)
    }
}

// ================ products/catalogue ================

export const fetchProducts = async () => {
    try {
        const response = await api.get("/products");
        return response.data;
    } catch (error: any) {
        toast.error(error.message);
    }
}

export const createProduct = async (newProduct: any) => {
    try {
        const response = await api.post("/products", newProduct);
        return response.data;
    } catch (error: any) {
        toast.error(error.message);
    }

}

export const bulkUploadProducts = async (file: File) => {
    try {
        const response = await api.post("/products/bulk-upload", file);
        return response.data;
    } catch (error: any) {
        toast.error(error.message);
    }
}

export const updateInventory = async (sku: string, quantity: number) => {
    try {
        const response = await api.put(`/products/${sku}/inventory`, { quantity });
        return response.data;
    } catch (error: any) {
        toast.error(error.message);
    }
}



//========= Notifications ========



//========= Gold Price ========
export const updateGoldPrice = async (price: number) => {
    try {
        const response = await api2.post("/update-price", { price });
        toast.success("Gold price updated successfully");
        return response.data;
    } catch (error: any) {
        toast.error(error.response?.data?.message || error.message);
        throw error;
    }
}

export const fetchGoldPrice = async () => {
    try {
        const response = await api2.get("/get-price");
        console.log(response.data)
        return response.data;
    } catch (error: any) {
        toast.error(error.response?.data?.message || error.message);
        throw error;
    }
}
