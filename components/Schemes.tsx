// "use client"

// import { useEffect, useState } from 'react';
// import { Plus, Users, Calendar, Percent, Power, IndianRupee, TrendingUp } from 'lucide-react';
// import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
// import { Button } from '../components/ui/button';
// import { Badge } from '../components/ui/badge';
// import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
// import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
// import { Input } from '../components/ui/input';
// import { Label } from '../components/ui/label';
// import { Textarea } from '../components/ui/textarea'
// import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
// import { Switch } from '../components/ui/switch';
// import { fetchSchemes, toggleSchemeStatus } from '../../lib/api/apiCalls';  // Corrected import path
// import { toast } from 'sonner';
// import SchemeModal from './CreateScheme';

// export function Schemes() {
//     const [schemes, setSchemes] = useState<any[]>([]);
//     const [loading, setLoading] = useState(true);
//     const [show, setShow] = useState(false);

//     const [newScheme, setNewScheme] =
//         useState({

//             title: "",

//             subtitle: "",

//             type: "Monthly",

//             duration: "",

//             monthlyAmount: "",

//             benefits: "",

//             themeColor: "",

//             active: true,
//         });

//     useEffect(() => {
//         loadSchemes();
//     }, []);

//     const loadSchemes = async () => {
//         try {
//             console.log('check in the scheme')
//             const data = await fetchSchemes();
//             setSchemes(data.data);
//             console.log("Schemes", data.data)
//         } catch (error) {
//             console.error('Failed to load schemes:', error);
//             toast.error('Failed to load schemes');
//         } finally {
//             setLoading(false);
//         }
//     };
//     const active_schemes = schemes.reduce((acc, cur) => {
//         console.log('current', cur)
//         if (cur.is_active) {
//             acc.active++
//         }
//         return acc
//     }, { active: 0 })

//     console.log('active_schemes', active_schemes.active)
//     const handleCreateScheme = async () => {

//         try {

//             const payload = {

//                 title: newScheme.title,

//                 subtitle: newScheme.subtitle,

//                 type: newScheme.type,

//                 duration: newScheme.duration,

//                 monthlyAmount:
//                     Number(newScheme.monthlyAmount),

//                 benefits:
//                     newScheme.benefits
//                         .split("\n")
//                         .filter(Boolean),

//                 themeColor:
//                     newScheme.themeColor,

//                 active:
//                     newScheme.active,
//             };


//             const response = await fetch(
//                 "http://localhost:3005/api/v1/create-scheme",
//                 {
//                     method: "POST",

//                     headers: {
//                         "Content-Type":
//                             "application/json",
//                     },

//                     body: JSON.stringify(payload),
//                 }
//             );


//             const data =
//                 await response.json();


//             if (!data.success) {

//                 throw new Error(
//                     data.message
//                 );
//             }


//             toast.success(
//                 "Scheme created successfully"
//             );


//             // RESET FORM
//             setNewScheme({

//                 title: "",

//                 subtitle: "",

//                 type: "Monthly",

//                 duration: "",

//                 monthlyAmount: "",

//                 benefits: "",

//                 themeColor: "#5f2f3a",

//                 active: true,
//             });


//             // REFRESH LIST
//             loadSchemes();

//         } catch (error) {

//             console.error(error);

//             toast.error(
//                 "Failed to create scheme"
//             );
//         }
//     };

//     const handleToggleStatus = async (schemeId: string, active: boolean) => {
//         try {
//             const response = await toggleSchemeStatus(schemeId, active);
//             console.log('response from the toggle', response)
//             toast.success(`Scheme ${active ? 'activated' : 'deactivated'}`);
//             loadSchemes();
//         } catch (error) {
//             toast.error('Failed to update scheme status');
//         }
//     };
//     if (loading) {
//         return (
//             <div className="flex items-center justify-center h-screen">
//                 <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
//             </div>
//         );
//     }

//     return (
//         <div className="space-y-6 px-4 sm:px-6 lg:px-8 mt-16 w-full">
//             <div className="flex items-center justify-between">
//                 <div>
//                     <h2 className="text-2xl font-semibold text-gray-900">Scheme Management</h2>
//                     <p className="text-sm text-gray-500 mt-1">Manage gold savings schemes</p>
//                 </div>
//                 {/* <Button
//                     className="bg-amber-600 hover:bg-amber-700"
//                     onClick={() => setShow(true)}
//                 >
//                     <Plus className="w-4 h-4 mr-2" />
//                     Create Scheme
//                 </Button> */}
//             </div>

//             {/* Aggregated Stats */}
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                 <Card>
//                     <CardContent className="p-6">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">Active Schemes</p>
//                                 <p className="text-2xl font-semibold">
//                                     {active_schemes.active}
//                                 </p>
//                             </div>
//                             <Power className="w-8 h-8 text-green-600" />
//                         </div>
//                     </CardContent>
//                 </Card>

//                 <Card>
//                     <CardContent className="p-6">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">Total Enrolled</p>
//                                 <p className="text-2xl font-semibold">
//                                     {/* {schemes.reduce((sum, s) => sum + s.enrolled, 0)} */}
//                                     0
//                                 </p>
//                             </div>
//                             <Users className="w-8 h-8 text-blue-600" />
//                         </div>
//                     </CardContent>
//                 </Card>

//                 <Card>
//                     <CardContent className="p-6">
//                         <div className="flex items-center justify-between">
//                             <div>
//                                 <p className="text-sm text-gray-600">Total Revenue</p>
//                                 <p className="text-2xl font-semibold">
//                                     {/* ₹{(schemes.reduce((sum, s) => sum + s.revenue, 0) / 100000).toFixed(1)}L */}
//                                     ₹0
//                                 </p>
//                             </div>
//                             <IndianRupee className="w-8 h-8 text-amber-600" />
//                         </div>
//                     </CardContent>
//                 </Card>
//             </div>

//             {/* Scheme-Level Breakdown Cards */}
//             <div>
//                 <h3 className="text-lg font-semibold text-gray-900 mb-4">Scheme Performance Breakdown</h3>
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                     {schemes.map((scheme) => (
//                         <Card key={scheme.id} className={!scheme.is_active ? 'opacity-100' : ''}>
//                             <CardHeader>
//                                 <div className="flex items-start justify-between">
//                                     <div>
//                                         <CardTitle className="flex items-center gap-2">
//                                             {scheme.name}
//                                             {/* {!scheme.is_active && (
//                                                 <Badge variant="outline" className="ml-2">Inactive</Badge>
//                                             )} */}
//                                         </CardTitle>
//                                         {/* <p className="text-sm text-gray-500 mt-1">
//                                             {scheme.type} · {scheme.duration} months · {scheme.discount}% discount
//                                         </p> */}
//                                     </div>
//                                 </div>
//                             </CardHeader>
//                             <CardContent className="space-y-4">
//                                 {scheme.schemes.map((scheme: any) => {


//                                     return (

//                                         <div className='flex items-center justify-between border border-gray-400 rounded-full px-4 py-2 mb-2'>
//                                             {/* <Switch
//                                                 checked={scheme.i}
//                                                 onCheckedChange={(checked) => handleToggleStatus(scheme.id, checked)}
//                                             /> */}
//                                             <div className="flex items-center justify-between w-70">
//                                                 <p className="font-semibold text-gray-600">{scheme.name} </p>
//                                                 <p className="font-semibold text-gray-600">{scheme.amount}</p>
//                                             </div>
//                                             <Switch></Switch>

//                                         </div>)
//                                 })}
//                                 {/* Enrollment Stats */}
//                                 {/* <div className="grid grid-cols-2 gap-4">
//                                     <div className="p-4 bg-blue-50 rounded-lg">
//                                         <div className="flex items-center gap-2 mb-2">
//                                             <Users className="w-4 h-4 text-blue-600" />
//                                             <span className="text-xs text-blue-700">Enrolled Users</span>
//                                         </div>
//                                         <p className="text-3xl font-semibold text-blue-900">{scheme.enrolled}</p>
//                                     </div> */}

//                                 {/* from transactional table */}
//                                 {/* <div className="p-4 bg-amber-50 rounded-lg">
//                                         <div className="flex items-center gap-2 mb-2">
//                                             <IndianRupee className="w-4 h-4 text-amber-600" />
//                                             <span className="text-xs text-amber-700">Total Revenue</span>
//                                         </div>
//                                         <p className="text-3xl font-semibold text-amber-900">
//                                             ₹{(scheme.revenue / 100000).toFixed(1)}L
//                                         </p>
//                                     </div>
//                                 </div> */}

//                                 {/* <div className="flex gap-2 pt-2">
//                                     <Button variant="outline" className="flex-1" size="sm">
//                                         View Details
//                                     </Button>
//                                     <Button variant="outline" size="sm">
//                                         Edit
//                                     </Button>
//                                 </div> */}
//                             </CardContent>
//                         </Card>
//                     ))}
//                 </div>
//             </div>

//             {/* Detailed Scheme Table */}
//             <Card>
//                 <CardHeader>
//                     <CardTitle>All Schemes - Detailed View</CardTitle>
//                 </CardHeader>
//                 <CardContent>
//                     <Table>
//                         <TableHeader>
//                             <TableRow className='bg-orange-500 hover:bg-orange-500'>
//                                 <TableHead className='text-white'>Scheme ID</TableHead>
//                                 <TableHead className='text-white'>Scheme Name</TableHead>
//                                 <TableHead className='text-white'>Scheme Amount</TableHead>
//                                 <TableHead className='text-white'>Enrolled Users</TableHead>
//                                 <TableHead className='text-white'>Revenue</TableHead>
//                                 {/* <TableHead>Duration</TableHead>
//                                 <TableHead>Status</TableHead> */}
//                             </TableRow>
//                         </TableHeader>
//                         <TableBody>

//                             {schemes.map((collection) =>
//                                 collection.schemes.map((scheme: any, index: any) => (
//                                     <TableRow key={scheme.id}>
//                                         <TableCell>{index + 1}</TableCell>

//                                         <TableCell className='flex gap-10'>
//                                             <p className="font-medium">{scheme.name}</p>

//                                             {/* <p className="text-xs text-gray-500">
//                                                 ₹{scheme.amount}
//                                             </p> */}
//                                         </TableCell>
//                                         <TableCell> <p className="text-md text-gray-500">
//                                             ₹{scheme.amount}
//                                         </p></TableCell>
//                                         <TableCell className='text-md'>0</TableCell>
//                                         <TableCell className='text-green-400 text-md'>₹0</TableCell>
//                                     </TableRow>
//                                 ))
//                             )}
//                             {/* <TableCell>
//                                         <div className="flex items-center gap-1">
//                                             <Calendar className="w-3 h-3 text-gray-500" />
//                                             {scheme.duration}m
//                                         </div>
//                                     </TableCell> */}
//                             {/* <TableCell>
//                                         <div className="flex items-center gap-1">
//                                             <Users className="w-3 h-3 text-blue-500" />
//                                             <span className="font-semibold text-blue-700">{scheme.enrolled}</span>
//                                         </div>
//                                     </TableCell> */}
//                             {/* <TableCell>
//                                         <span className="font-semibold text-amber-700">
//                                             ₹0L
//                                         </span>
//                                     </TableCell> */}
//                             {/* <TableCell>
//                                         {scheme.is_active ? (
//                                             <Badge className="bg-green-50 text-green-700 border-green-200 border">
//                                                 Active
//                                             </Badge>
//                                         ) : (
//                                             <Badge className="bg-gray-50 text-gray-700 border-gray-200 border">
//                                                 Inactive
//                                             </Badge>
//                                         )}
//                                     </TableCell> */}
//                             {/* <TableCell>
//                                         <Switch
//                                             checked={scheme.active}
//                                             onCheckedChange={(checked) => handleToggleStatus(scheme.id, checked)}
//                                         />
//                                     </TableCell> */}


//                         </TableBody>
//                     </Table>
//                 </CardContent>
//             </Card>

//             {/* Create Scheme Dialog */}

//             <SchemeModal
//                 show={show}
//                 setShow={setShow}
//                 newScheme={newScheme}
//                 setNewScheme={setNewScheme}
//                 handleCreateScheme={handleCreateScheme}
//             />

//         </div>
//     );
// }

