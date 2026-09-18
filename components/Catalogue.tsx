// "use client"
// import { useEffect, useState } from "react";
// import {
//     Plus,
//     Upload,
//     AlertTriangle,
//     Package,
//     IndianRupee,
//     Image as ImageIcon,
// } from "lucide-react";
// import {
//     Card,
//     CardContent,
//     CardHeader,
//     CardTitle,
// } from "./ui/card";
// import { Button } from "./ui/button";
// import { Badge } from "./ui/badge";
// import { Input } from "./ui/input";
// import { Label } from "./ui/label";
// import {
//     Table,
//     TableBody,
//     TableCell,
//     TableHead,
//     TableHeader,
//     TableRow,
// } from "./ui/table";
// import {
//     Dialog,
//     DialogContent,
//     DialogHeader,
//     DialogTitle,
// } from "./ui/dialog";
// import {
//     Select,
//     SelectContent,
//     SelectItem,
//     SelectTrigger,
//     SelectValue,
// } from "./ui/select";
// import { Switch } from "./ui/switch";
// import {
//     fetchProducts,
//     createProduct,
//     bulkUploadProducts,
//     updateInventory,
// } from "../../lib/api/apiCalls";
// import { toast } from "sonner";
// import ImageUpload from "../components/ImageUpload";

// export function Products() {
//     const [products, setProducts] = useState<any[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [showDialog, setShowDialog] = useState(false);
//     const [showBulkUpload, setShowBulkUpload] = useState(false);
//     const [newProduct, setNewProduct] = useState({
//         name: "",
//         sku: "",
//         category: "Necklace",
//         subCategory: "22K Gold",
//         stock: 0,
//         price: 0,
//         makingCharges: 12,
//         lowStockAlert: true,
//     });

//     useEffect(() => {
//         loadProducts();
//     }, []);

//     const loadProducts = async () => {
//         try {
//             const data = await fetchProducts();
//             setProducts(data.data);
//         } catch (error) {
//             console.error("Failed to load products:", error);
//             toast.error("Failed to load products");
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleCreateProduct = async () => {
//         try {
//             await createProduct(newProduct);
//             toast.success("Product created successfully");
//             setShowDialog(false);
//             setNewProduct({
//                 name: "",
//                 sku: "",
//                 category: "Necklace",
//                 subCategory: "22K Gold",
//                 stock: 0,
//                 price: 0,
//                 makingCharges: 12,
//                 lowStockAlert: true,
//             });
//             loadProducts();
//         } catch (error) {
//             toast.error("Failed to create product");
//         }
//     };

//     const handleBulkUpload = async (file: File) => {
//         try {
//             const result = await bulkUploadProducts(file);
//             toast.success(
//                 `Imported ${result.imported} products. ${result.failed} failed.`,
//             );
//             setShowBulkUpload(false);
//             loadProducts();
//         } catch (error) {
//             toast.error("Failed to upload products");
//         }
//     };

//     const handleUpdateStock = async (
//         sku: string,
//         quantity: number,
//     ) => {
//         try {
//             await updateInventory(sku, quantity);
//             toast.success("Stock updated successfully");
//             loadProducts();
//         } catch (error) {
//             toast.error("Failed to update stock");
//         }
//     };
//     if (loading) {
//         return (
//             <div className="flex items-center justify-center h-screen">
//                 <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
//             </div>
//         );
//     }
//     const lowStockProducts = products?.filter((p) => p.lowStock);

//     return (
//         <div className="h-screen space-y-6 mt-20 ml-6 mr-6">
//             <div className="flex items-center justify-between">
//                 <div>
//                     <h2 className="text-2xl font-semibold text-gray-900">
//                         Catalogue Management
//                     </h2>
//                     <p className="text-sm text-gray-500 mt-1">
//                         Manage products, stock, and pricing
//                     </p>
//                 </div>
//                 <div className="flex gap-2">
//                     <Button
//                         variant="outline"
//                         onClick={() => setShowBulkUpload(true)}
//                     >
//                         <Upload className="w-4 h-4 mr-2" />
//                         Bulk Upload
//                     </Button>
//                     <Button
//                         className="bg-amber-600 hover:bg-amber-700"
//                         onClick={() => setShowDialog(true)}
//                     >
//                         <Plus className="w-4 h-4 mr-2" />
//                         Add Product
//                     </Button>
//                 </div>
//             </div>

//             {/* Stats */}
//             <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
//                 <Card>
//                     <CardContent className="p-4">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">
//                                     Total Products
//                                 </p>
//                                 <p className="text-2xl font-semibold">
//                                     {products.length}
//                                 </p>
//                             </div>
//                             <Package className="w-8 h-8 text-blue-600" />
//                         </div>
//                     </CardContent>
//                 </Card>

//                 <Card>
//                     <CardContent className="p-4">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">
//                                     Low Stock Alerts
//                                 </p>
//                                 <p className="text-2xl font-semibold text-red-600">
//                                     {lowStockProducts.length}
//                                 </p>
//                             </div>
//                             <AlertTriangle className="w-8 h-8 text-red-600" />
//                         </div>
//                     </CardContent>
//                 </Card>

//                 <Card>
//                     <CardContent className="p-4">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">
//                                     Total Stock Value
//                                 </p>
//                                 <p className="text-2xl font-semibold">
//                                     ₹
//                                     {(
//                                         products.reduce(
//                                             (sum, p) => sum + p.price * p.stock,
//                                             0,
//                                         ) / 100000
//                                     ).toFixed(1)}
//                                     L
//                                 </p>
//                             </div>
//                             <IndianRupee className="w-8 h-8 text-green-600" />
//                         </div>
//                     </CardContent>
//                 </Card>

//                 <Card>
//                     <CardContent className="p-4">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">
//                                     Categories
//                                 </p>
//                                 <p className="text-2xl font-semibold">
//                                     {
//                                         new Set(products.map((p) => p.category))
//                                             .size
//                                     }
//                                 </p>
//                             </div>
//                             <Package className="w-8 h-8 text-purple-600" />
//                         </div>
//                     </CardContent>
//                 </Card>
//             </div>

//             {/* Low Stock Alert */}
//             {/* {lowStockProducts.length > 0 && (
//         <Card className="border-red-200 bg-red-50">
//           <CardHeader>
//             <CardTitle className="flex items-center gap-2 text-red-900">
//               <AlertTriangle className="w-5 h-5" />
//               Low Stock Alert
//             </CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="space-y-2">
//               {lowStockProducts.map((product) => (
//                 <div
//                   key={product.id}
//                   className="flex items-center justify-between p-3 bg-white rounded-lg"
//                 >
//                   <div>
//                     <p className="font-medium text-red-900">
//                       {product.name}
//                     </p>
//                     <p className="text-sm text-red-700">
//                       SKU: {product.sku} - Only {product.stock}{" "}
//                       units left
//                     </p>
//                   </div>
//                   <Button size="sm" variant="outline">
//                     Restock
//                   </Button>
//                 </div>
//               ))}
//             </div>
//           </CardContent>
//         </Card>
//       )} */}

//             {/* Product Table */}
//             <Card>
//                 <CardHeader>
//                     <CardTitle>Product Catalog</CardTitle>
//                 </CardHeader>
//                 <CardContent>
//                     <Table>
//                         <TableHeader>
//                             <TableRow>
//                                 <TableHead>Product ID</TableHead>
//                                 <TableHead>Name</TableHead>
//                                 <TableHead>SKU</TableHead>
//                                 <TableHead>Category</TableHead>
//                                 <TableHead>Stock</TableHead>
//                                 <TableHead>Price</TableHead>
//                                 <TableHead>Making %</TableHead>
//                                 <TableHead>Alert</TableHead>
//                                 <TableHead>Actions</TableHead>
//                             </TableRow>
//                         </TableHeader>
//                         <TableBody>
//                             {products.map((product) => (
//                                 <TableRow
//                                     key={product.id}
//                                     className={
//                                         product.lowStock ? "bg-red-50" : ""
//                                     }
//                                 >
//                                     <TableCell className="font-medium">
//                                         {product.id}
//                                     </TableCell>
//                                     <TableCell>{product.name}</TableCell>
//                                     <TableCell>
//                                         <Badge variant="outline">
//                                             {product.sku}
//                                         </Badge>
//                                     </TableCell>
//                                     <TableCell>
//                                         <div>
//                                             <p className="text-sm font-medium">
//                                                 {product.category}
//                                             </p>
//                                             <p className="text-xs text-gray-500">
//                                                 {product.subCategory}
//                                             </p>
//                                         </div>
//                                     </TableCell>
//                                     <TableCell>
//                                         <div className="flex items-center gap-2">
//                                             <span
//                                                 className={
//                                                     product.lowStock
//                                                         ? "text-red-600 font-semibold"
//                                                         : ""
//                                                 }
//                                             >
//                                                 {product.stock}
//                                             </span>
//                                             {product.lowStock && (
//                                                 <AlertTriangle className="w-4 h-4 text-red-600" />
//                                             )}
//                                         </div>
//                                     </TableCell>
//                                     <TableCell>
//                                         ₹{product.price.toLocaleString()}
//                                     </TableCell>
//                                     <TableCell>
//                                         {product.makingCharges}%
//                                     </TableCell>
//                                     <TableCell>
//                                         <Switch
//                                             checked={product.lowStock}
//                                             disabled
//                                         />
//                                     </TableCell>
//                                     <TableCell>
//                                         <div className="flex gap-2">
//                                             <Button size="sm" variant="outline">
//                                                 Edit
//                                             </Button>
//                                             <Button
//                                                 size="sm"
//                                                 variant="outline"
//                                                 onClick={() => {
//                                                     const qty = prompt(
//                                                         "Enter new stock quantity:",
//                                                     );
//                                                     if (qty)
//                                                         handleUpdateStock(
//                                                             product.sku,
//                                                             parseInt(qty),
//                                                         );
//                                                 }}
//                                             >
//                                                 Update Stock
//                                             </Button>
//                                         </div>
//                                     </TableCell>
//                                 </TableRow>
//                             ))}
//                         </TableBody>
//                     </Table>
//                 </CardContent>
//             </Card>

//             {/* Add Product Dialog */}
//             <Dialog open={showDialog} onOpenChange={setShowDialog}>
//                 <DialogContent className="max-w-2xl">
//                     <DialogHeader>
//                         <DialogTitle>Add New Product</DialogTitle>
//                     </DialogHeader>
//                     <div className="grid grid-cols-2 gap-4">
//                         <div>
//                             <Label>Product Name</Label>
//                             <Input
//                                 value={newProduct.name}
//                                 onChange={(e) =>
//                                     setNewProduct({
//                                         ...newProduct,
//                                         name: e.target.value,
//                                     })
//                                 }
//                                 placeholder="e.g., Gold Necklace"
//                             />
//                         </div>

//                         <div>
//                             <Label>SKU</Label>
//                             <Input
//                                 value={newProduct.sku}
//                                 onChange={(e) =>
//                                     setNewProduct({
//                                         ...newProduct,
//                                         sku: e.target.value,
//                                     })
//                                 }
//                                 placeholder="e.g., GN-22K-001"
//                             />
//                         </div>

//                         <div>
//                             <Label>Category</Label>
//                             <Select
//                                 value={newProduct.category}
//                                 onValueChange={(value) =>
//                                     setNewProduct({
//                                         ...newProduct,
//                                         category: value,
//                                     })
//                                 }
//                             >
//                                 <SelectTrigger>
//                                     <SelectValue />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                     <SelectItem value="Necklace">
//                                         Necklace
//                                     </SelectItem>
//                                     <SelectItem value="Earrings">
//                                         Earrings
//                                     </SelectItem>
//                                     <SelectItem value="Bangles">
//                                         Bangles
//                                     </SelectItem>
//                                     <SelectItem value="Rings">Rings</SelectItem>
//                                     <SelectItem value="Chains">Chains</SelectItem>
//                                 </SelectContent>
//                             </Select>
//                         </div>

//                         <div>
//                             <Label>Sub-Category</Label>
//                             <Select
//                                 value={newProduct.subCategory}
//                                 onValueChange={(value) =>
//                                     setNewProduct({
//                                         ...newProduct,
//                                         subCategory: value,
//                                     })
//                                 }
//                             >
//                                 <SelectTrigger>
//                                     <SelectValue />
//                                 </SelectTrigger>
//                                 <SelectContent>
//                                     <SelectItem value="22K Gold">
//                                         22K Gold
//                                     </SelectItem>
//                                     <SelectItem value="18K Gold">
//                                         18K Gold
//                                     </SelectItem>
//                                     <SelectItem value="Diamond">
//                                         Diamond
//                                     </SelectItem>
//                                     <SelectItem value="Platinum">
//                                         Platinum
//                                     </SelectItem>
//                                     <SelectItem value="Silver">Silver</SelectItem>
//                                 </SelectContent>
//                             </Select>
//                         </div>

//                         <div>
//                             <Label>Initial Stock</Label>
//                             <Input
//                                 type="number"
//                                 value={newProduct.stock}
//                                 onChange={(e) =>
//                                     setNewProduct({
//                                         ...newProduct,
//                                         stock: parseInt(e.target.value) || 0,
//                                     })
//                                 }
//                             />
//                         </div>

//                         <div>
//                             <Label>Price (₹)</Label>
//                             <Input
//                                 type="number"
//                                 value={newProduct.price}
//                                 onChange={(e) =>
//                                     setNewProduct({
//                                         ...newProduct,
//                                         price: parseFloat(e.target.value) || 0,
//                                     })
//                                 }
//                             />
//                         </div>

//                         <div>
//                             <Label>Making Charges (%)</Label>
//                             <Input
//                                 type="number"
//                                 value={newProduct.makingCharges}
//                                 onChange={(e) =>
//                                     setNewProduct({
//                                         ...newProduct,
//                                         makingCharges:
//                                             parseFloat(e.target.value) || 0,
//                                     })
//                                 }
//                             />
//                         </div>

//                         <div className="flex items-center justify-between">
//                             <Label>Low Stock Alert</Label>
//                             <Switch
//                                 checked={newProduct.lowStockAlert}
//                                 onCheckedChange={(checked) =>
//                                     setNewProduct({
//                                         ...newProduct,
//                                         lowStockAlert: checked,
//                                     })
//                                 }
//                             />
//                         </div>

//                         <div className="col-span-2">
//                             <Label>Product Images</Label>
//                             <div className="mt-2 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-amber-400 transition-colors cursor-pointer">
//                                 <ImageUpload />
//                                 <p className="mt-2 text-sm text-gray-600">
//                                     Click to upload or drag and drop
//                                 </p>
//                                 <p className="text-xs text-gray-500">
//                                     PNG, JPG up to 10MB
//                                 </p>
//                             </div>
//                         </div>
//                     </div>

//                     <div className="flex gap-2 pt-4">
//                         <Button
//                             onClick={handleCreateProduct}
//                             className="flex-1 bg-amber-600 hover:bg-amber-700"
//                         >
//                             Add Product
//                         </Button>
//                         <Button
//                             variant="outline"
//                             onClick={() => setShowDialog(false)}
//                         >
//                             Cancel
//                         </Button>
//                     </div>
//                 </DialogContent>
//             </Dialog>

//             {/* Bulk Upload Dialog */}
//             <Dialog
//                 open={showBulkUpload}
//                 onOpenChange={setShowBulkUpload}
//             >
//                 <DialogContent>
//                     <DialogHeader>
//                         <DialogTitle>Bulk Upload Products</DialogTitle>
//                     </DialogHeader>
//                     <div className="space-y-4">
//                         <div
//                             className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-amber-400 transition-colors cursor-pointer"
//                             onClick={() =>
//                                 document
//                                     .getElementById("bulk-upload-input")
//                                     ?.click()
//                             }
//                         >
//                             <Upload className="w-12 h-12 mx-auto text-gray-400" />
//                             <p className="mt-2 text-sm text-gray-600">
//                                 Click to upload CSV or Excel file
//                             </p>
//                             <p className="text-xs text-gray-500">
//                                 Drag and drop supported
//                             </p>
//                             <input
//                                 id="bulk-upload-input"
//                                 type="file"
//                                 accept=".csv,.xlsx,.xls"
//                                 className="hidden"
//                                 onChange={(e) => {
//                                     if (e.target.files?.[0]) {
//                                         handleBulkUpload(e.target.files[0]);
//                                     }
//                                 }}
//                             />
//                         </div>

//                         <div className="p-4 bg-blue-50 rounded-lg">
//                             <p className="text-sm text-blue-900 font-medium">
//                                 Required Columns:
//                             </p>
//                             <p className="text-xs text-blue-700 mt-1">
//                                 name, sku, category, subCategory, stock, price,
//                                 makingCharges
//                             </p>
//                             <Button
//                                 variant="link"
//                                 className="text-blue-700 p-0 h-auto text-xs mt-2"
//                             >
//                                 Download Sample Template
//                             </Button>
//                         </div>
//                     </div>
//                 </DialogContent>
//             </Dialog>
//         </div>
//     );
// }

"use client"
import React from 'react';
import { useRouter } from 'next/navigation'
const Products = () => {
    const router = useRouter()
    return (
        <div>
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
                <div className="max-w-2xl w-full bg-white rounded-2xl shadow-lg border border-gray-200 p-8 text-center">

                    <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-amber-100">
                        🚧
                    </div>

                    <h1 className="mt-6 text-2xl font-bold text-gray-900">
                        Catalogue Page Under Development
                    </h1>

                    <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                        This page is currently being developed and will be available soon.
                    </p>

                    <button
                        className="mt-6 w-full bg-amber-600 hover:bg-amber-700 text-white font-medium py-3 rounded-xl transition-colors"
                        onClick={() => router.push('/dashboard')}
                    >
                        Go to Dashboard
                    </button>
                </div>
            </div>
        </div>
    );
}

export default Products;
