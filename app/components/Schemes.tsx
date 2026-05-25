"use client"

import { useEffect, useState } from 'react';
import { Plus, Users, Calendar, Percent, Power, IndianRupee, TrendingUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { fetchSchemes } from '../../lib/api/apiCalls';  // Corrected import path
import { toast } from 'sonner';

export function Schemes() {
    const [schemes, setSchemes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [showDialog, setShowDialog] = useState(false);
    const [newScheme, setNewScheme] = useState({
        name: '',
        type: 'Monthly',
        duration: 11,
        discount: 0,
        active: true
    });

    useEffect(() => {
        loadSchemes();
    }, []);

    const loadSchemes = async () => {
        try {
            const data = await fetchSchemes();
            setSchemes(data.data);
            console.log("Schemes", data.data)
        } catch (error) {
            console.error('Failed to load schemes:', error);
            toast.error('Failed to load schemes');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateScheme = async () => {
        try {
            //   await createScheme(newScheme);
            toast.success('Scheme created successfully');
            setShowDialog(false);
            setNewScheme({ name: '', type: 'Monthly', duration: 11, discount: 0, active: true });
            loadSchemes();
        } catch (error) {
            toast.error('Failed to create scheme');
        }
    };

    const handleToggleStatus = async (schemeId: string, active: boolean) => {
        try {
            //   await toggleSchemeStatus(schemeId, active);
            toast.success(`Scheme ${active ? 'activated' : 'deactivated'}`);
            loadSchemes();
        } catch (error) {
            toast.error('Failed to update scheme status');
        }
    };
    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="space-y-6 px-4 sm:px-6 lg:px-8 mt-16 w-full">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-semibold text-gray-900">Scheme Management</h2>
                    <p className="text-sm text-gray-500 mt-1">Create and manage gold savings schemes</p>
                </div>
                <Button
                    className="bg-amber-600 hover:bg-amber-700"
                    onClick={() => setShowDialog(true)}
                >
                    <Plus className="w-4 h-4 mr-2" />
                    Create Scheme
                </Button>
            </div>

            {/* Aggregated Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Active Schemes</p>
                                <p className="text-2xl font-semibold">
                                    {schemes.filter(s => s.active).length}
                                </p>
                            </div>
                            <Power className="w-8 h-8 text-green-600" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Enrolled</p>
                                <p className="text-2xl font-semibold">
                                    {schemes.reduce((sum, s) => sum + s.enrolled, 0)}
                                </p>
                            </div>
                            <Users className="w-8 h-8 text-blue-600" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total Revenue</p>
                                <p className="text-2xl font-semibold">
                                    ₹{(schemes.reduce((sum, s) => sum + s.revenue, 0) / 100000).toFixed(1)}L
                                </p>
                            </div>
                            <IndianRupee className="w-8 h-8 text-amber-600" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Scheme-Level Breakdown Cards */}
            <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Scheme Performance Breakdown</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {schemes.map((scheme) => (
                        <Card key={scheme.id} className={!scheme.active ? 'opacity-60' : ''}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            {scheme.name}
                                            {!scheme.active && (
                                                <Badge variant="outline" className="ml-2">Inactive</Badge>
                                            )}
                                        </CardTitle>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {scheme.type} · {scheme.duration} months · {scheme.discount}% discount
                                        </p>
                                    </div>
                                    <Switch
                                        checked={scheme.active}
                                        onCheckedChange={(checked) => handleToggleStatus(scheme.id, checked)}
                                    />
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {/* Enrollment Stats */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-4 bg-blue-50 rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <Users className="w-4 h-4 text-blue-600" />
                                            <span className="text-xs text-blue-700">Enrolled Users</span>
                                        </div>
                                        <p className="text-3xl font-semibold text-blue-900">{scheme.enrolled}</p>
                                    </div>

                                    <div className="p-4 bg-amber-50 rounded-lg">
                                        <div className="flex items-center gap-2 mb-2">
                                            <IndianRupee className="w-4 h-4 text-amber-600" />
                                            <span className="text-xs text-amber-700">Total Revenue</span>
                                        </div>
                                        <p className="text-3xl font-semibold text-amber-900">
                                            ₹{(scheme.revenue / 100000).toFixed(1)}L
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <Button variant="outline" className="flex-1" size="sm">
                                        View Details
                                    </Button>
                                    <Button variant="outline" size="sm">
                                        Edit
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>

            {/* Detailed Scheme Table */}
            <Card>
                <CardHeader>
                    <CardTitle>All Schemes - Detailed View</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Scheme ID</TableHead>
                                <TableHead>Scheme Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead>Enrolled Users</TableHead>
                                <TableHead>Revenue</TableHead>
                                <TableHead>Avg Installment</TableHead>
                                <TableHead>Rev/User</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {schemes.map((scheme) => (
                                <TableRow key={scheme.id}>
                                    <TableCell className="font-medium">{scheme.id}</TableCell>
                                    <TableCell>
                                        <div>
                                            <p className="font-medium">{scheme.name}</p>
                                            <p className="text-xs text-gray-500">
                                                {scheme.discount}% discount
                                            </p>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="outline">{scheme.type}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3 text-gray-500" />
                                            {scheme.duration}m
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-1">
                                            <Users className="w-3 h-3 text-blue-500" />
                                            <span className="font-semibold text-blue-700">{scheme.enrolled}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-semibold text-amber-700">
                                            ₹{(scheme.revenue / 100000).toFixed(1)}L
                                        </span>
                                    </TableCell>
                                    <TableCell>₹{scheme.avgInstallment.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <span className="font-semibold text-green-700">
                                            ₹{Math.round(scheme.revenue / scheme.enrolled).toLocaleString()}
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        {scheme.active ? (
                                            <Badge className="bg-green-50 text-green-700 border-green-200 border">
                                                Active
                                            </Badge>
                                        ) : (
                                            <Badge className="bg-gray-50 text-gray-700 border-gray-200 border">
                                                Inactive
                                            </Badge>
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Switch
                                            checked={scheme.active}
                                            onCheckedChange={(checked) => handleToggleStatus(scheme.id, checked)}
                                        />
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Create Scheme Dialog */}
            <Dialog open={showDialog} onOpenChange={setShowDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Create New Scheme</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div>
                            <Label>Scheme Name</Label>
                            <Input
                                value={newScheme.name}
                                onChange={(e) => setNewScheme({ ...newScheme, name: e.target.value })}
                                placeholder="e.g., Gold Savings Plus"
                            />
                        </div>

                        <div>
                            <Label>Scheme Type</Label>
                            <Select
                                value={newScheme.type}
                                onValueChange={(value) => setNewScheme({ ...newScheme, type: value })}
                            >
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Monthly">Monthly</SelectItem>
                                    <SelectItem value="Custom">Custom</SelectItem>
                                    <SelectItem value="Flexible">Flexible</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div>
                            <Label>Duration (months)</Label>
                            <Input
                                type="number"
                                value={newScheme.duration}
                                onChange={(e) => setNewScheme({ ...newScheme, duration: parseInt(e.target.value) || 0 })}
                            />
                        </div>

                        <div>
                            <Label>Discount Benefit (%)</Label>
                            <Input
                                type="number"
                                value={newScheme.discount}
                                onChange={(e) => setNewScheme({ ...newScheme, discount: parseFloat(e.target.value) || 0 })}
                                placeholder="e.g., 75 (for 75% off making charges)"
                            />
                        </div>

                        <div className="flex items-center justify-between">
                            <Label>Active by Default</Label>
                            <Switch
                                checked={newScheme.active}
                                onCheckedChange={(checked) => setNewScheme({ ...newScheme, active: checked })}
                            />
                        </div>

                        <div className="flex gap-2 pt-4">
                            <Button onClick={handleCreateScheme} className="flex-1 bg-amber-600 hover:bg-amber-700">
                                Create Scheme
                            </Button>
                            <Button variant="outline" onClick={() => setShowDialog(false)}>
                                Cancel
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
