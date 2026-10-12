import { toast } from "sonner";
import axios from "axios"
import Privateapi, { BASE_URL } from "./axiosInstance";
import { is } from "zod/locales";
import { setAccessToken } from "@/services/authToken";

const api = axios.create({
    baseURL: BASE_URL,
    timeout: 10000,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
    },
})
// const api2 = axios.create({
//     baseURL: "https://goldmicroservice.purnimajeweller.com/api/gold-price/",
//     timeout: 10000,
//     withCredentials: true,
//     headers: {
//         "Content-Type": "application/json",
//     },
// })
// =========== Auth =========================================
export const login = async ({ email, password }: { email: string, password: string }) => {
    try {
        const response = await api.post("/admin/login", {
            email,
            password,
        });
        console.log(response.data.accessToken, "response.data");
        setAccessToken(response.data.accessToken)
        // toast.success("Login successful");
        return response.data;
    } catch (error: any) {
        console.log(error.response?.data?.message || error.message, "error from the api call");
        toast.error(error.response?.data?.message || error.message);
    }
}

export const logout = async () => {
    try {
        const response = await Privateapi.post('/admin/logout')
        return response.data
    }
    catch (error: any) {
        toast.error(error.message)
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

export const fetchOrdersAnalytics = async () => {
    try {
        const response = await api.get("/orders/analytics");
        return response.data;
    } catch (error: any) {
        toast.error(error.message);
    }
}

export const fetchSchemeSubscribers = async () => {
    try {
        const response = await api.get("/schemes/subscribers");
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


export const getNotifications = async () => {
    try {
        const response = await Privateapi.get("/notifications")
        console.log('in getnotifications', response.data)
        return response.data;
    }
    catch (error: any) {
        toast.error(error?.response?.data?.message || error.message)
    }
}

export const markNotificationAsRead = async (id: string | number) => {
    try {
        const response = await Privateapi.patch(`/notifications/${id}/read`);
        return response.data;
    } catch (error: any) {
        console.error("Failed to mark notification as read:", error);
        toast.error(error?.response?.data?.message || error.message);
        throw error;
    }
};

export const markAllNotificationsAsRead = async () => {
    try {
        const response = await Privateapi.patch("/notifications/read-all");
        toast.success("All notifications marked as read");
        return response.data;
    } catch (error: any) {
        console.error("Failed to mark all notifications as read:", error);
        toast.error(error?.response?.data?.message || error.message);
        throw error;
    }
};



//========= Gold Price ========
export const updateGoldPrice = async (data: any) => {
    try {
        const payload = typeof data === 'object' ? data : { price: data };
        const response = await Privateapi.post("/update_price", payload);
        toast.success("Price updated successfully");
        return response.data;
    } catch (error: any) {
        toast.error(error.response?.data?.message || error.message);
        throw error;
    }
}

export const fetchGoldPrice = async () => {
    try {
        const response = await Privateapi.get("/live");
        console.log(response.data)
        return response.data;
    } catch (error: any) {
        toast.error(error.response?.data?.message || error.message);
        throw error;
    }
}

//========= KYC ========
export const fetchKYCUsers = async () => {
    try {
        const response = await Privateapi.get("/kyc");
        return response.data;
    } catch (error: any) {
        toast.error(error.response?.data?.message || error.message);
        throw error;
    }
}

export const approveKYC = async (id: string) => {
    try {
        const response = await Privateapi.patch(`/kyc/${id}/approve`);
        return response.data;
    } catch (error: any) {
        toast.error(error.response?.data?.message || error.message);
        throw error;
    }
}


export const viewKYCDocument = async (id: string) => {
    try {
        const response = await Privateapi.get(`/kyc/${id}/doc`)
        console.log('inside the kyc document', response.data.data)
        return response.data
    } catch (err: any) {
        toast.error(err.message)
    }
}

//========= Manual Scheme Payment ========
export const recordManualSchemePayment = async (paymentData: any) => {
    try {
        const isFormData = typeof FormData !== "undefined" && paymentData instanceof FormData;
        const config = isFormData
            ? {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            }
            : undefined;

        const response = await Privateapi.post("/schemes/manual-payment", paymentData, config);
        return response.data;
    } catch (error: any) {
        console.error("API payment record error:", error.response?.data?.message || error.message);
        throw error;
    }
}

export const fetchManualSchemePayments = async () => {
    try {
        const response = await Privateapi.get("/schemes/manual-payment");
        return response.data;
    } catch (error: any) {
        console.warn("API manual payments fetch error:", error.message);
        return { success: false, data: [] };
    }
}

export const fetchManualPaymentReceipt = async (idOrReceiptNo: string) => {
    try {
        const response = await Privateapi.get(`/schemes/manual-payment/${idOrReceiptNo}/receipt`);
        return response.data;
    } catch (error: any) {
        console.error("API fetch manual payment receipt error:", error);
        throw error;
    }
}




