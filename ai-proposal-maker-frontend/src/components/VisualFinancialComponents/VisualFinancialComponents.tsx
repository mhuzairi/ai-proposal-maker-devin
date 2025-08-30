import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { BarChart3, Calculator, Calendar, Plus, Trash2, DollarSign } from 'lucide-react';
import { apiService } from '../../lib/api';
import { Proposal, VisualElement } from '../../types';

const VisualFinancialComponents: React.FC = () => {
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [selectedProposal, setSelectedProposal] = useState<string>('');
  const [, setVisualElements] = useState<VisualElement[]>([]);
  const [activeTab, setActiveTab] = useState<'gantt' | 'pricing' | 'charts'>('pricing');
  const [error, setError] = useState<string | null>(null);

  const [pricingItems, setPricingItems] = useState([
    { id: 1, name: 'Base Development', hours: 40, rate: 100, total: 4000 },
    { id: 2, name: 'Design & UI/UX', hours: 20, rate: 80, total: 1600 },
    { id: 3, name: 'Testing & QA', hours: 15, rate: 75, total: 1125 }
  ]);

  const [ganttTasks, setGanttTasks] = useState([
    { id: 1, task: 'Project Planning', start: '2024-01-01', end: '2024-01-15', duration: 14 },
    { id: 2, task: 'Design Phase', start: '2024-01-16', end: '2024-02-15', duration: 30 },
    { id: 3, task: 'Development', start: '2024-02-16', end: '2024-04-15', duration: 60 },
    { id: 4, task: 'Testing', start: '2024-04-16', end: '2024-05-01', duration: 15 },
    { id: 5, task: 'Deployment', start: '2024-05-02', end: '2024-05-15', duration: 13 }
  ]);

  const loadData = async () => {
    try {
      const proposalsData = await apiService.getProposals();
      setProposals(proposalsData);
      
      if (selectedProposal) {
        const visualsData = await apiService.getProposalVisuals(parseInt(selectedProposal));
        setVisualElements(visualsData);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load data');
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProposal]);

  const addPricingItem = () => {
    const newId = Math.max(...pricingItems.map(item => item.id)) + 1;
    setPricingItems([...pricingItems, {
      id: newId,
      name: 'New Item',
      hours: 0,
      rate: 0,
      total: 0
    }]);
  };

  const updatePricingItem = (id: number, field: string, value: string | number) => {
    setPricingItems(items => items.map(item => {
      if (item.id === id) {
        const updated = { ...item, [field]: value };
        if (field === 'hours' || field === 'rate') {
          updated.total = updated.hours * updated.rate;
        }
        return updated;
      }
      return item;
    }));
  };

  const removePricingItem = (id: number) => {
    setPricingItems(items => items.filter(item => item.id !== id));
  };

  const totalCost = pricingItems.reduce((sum, item) => sum + item.total, 0);

  const addGanttTask = () => {
    const newId = Math.max(...ganttTasks.map(task => task.id)) + 1;
    setGanttTasks([...ganttTasks, {
      id: newId,
      task: 'New Task',
      start: '2024-01-01',
      end: '2024-01-15',
      duration: 14
    }]);
  };

  const updateGanttTask = (id: number, field: string, value: string | number) => {
    setGanttTasks(tasks => tasks.map(task => {
      if (task.id === id) {
        const updated = { ...task, [field]: value };
        if (field === 'start' || field === 'end') {
          const startDate = new Date(field === 'start' ? value as string : task.start);
          const endDate = new Date(field === 'end' ? value as string : task.end);
          updated.duration = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        }
        return updated;
      }
      return task;
    }));
  };

  const removeGanttTask = (id: number) => {
    setGanttTasks(tasks => tasks.filter(task => task.id !== id));
  };

  const saveVisualElement = async (type: string, config: any) => {
    if (!selectedProposal) {
      setError('Please select a proposal first');
      return;
    }

    try {
      await apiService.createVisualElement({
        proposal_id: parseInt(selectedProposal),
        type,
        config
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save visual element');
    }
  };

  const chartData = pricingItems.map(item => ({
    name: item.name,
    value: item.total
  }));

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-medium text-slate-900">Visual & Financial Components</h3>
          <p className="text-slate-600">Create charts, timelines, and pricing calculators</p>
        </div>
        <div className="w-64">
          <Select value={selectedProposal} onValueChange={setSelectedProposal}>
            <SelectTrigger>
              <SelectValue placeholder="Select a proposal" />
            </SelectTrigger>
            <SelectContent>
              {proposals.map((proposal) => (
                <SelectItem key={proposal.id} value={proposal.id.toString()}>
                  {proposal.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
        <Button
          variant={activeTab === 'pricing' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('pricing')}
          className="flex-1"
        >
          <Calculator className="mr-2 h-4 w-4" />
          Pricing Calculator
        </Button>
        <Button
          variant={activeTab === 'gantt' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('gantt')}
          className="flex-1"
        >
          <Calendar className="mr-2 h-4 w-4" />
          Gantt Chart
        </Button>
        <Button
          variant={activeTab === 'charts' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('charts')}
          className="flex-1"
        >
          <BarChart3 className="mr-2 h-4 w-4" />
          Charts
        </Button>
      </div>

      {activeTab === 'pricing' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Pricing Calculator
            </CardTitle>
            <CardDescription>
              Create detailed pricing breakdowns for your proposals
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {pricingItems.map((item) => (
                <div key={item.id} className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-4">
                    <Input
                      value={item.name}
                      onChange={(e) => updatePricingItem(item.id, 'name', e.target.value)}
                      placeholder="Item name"
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      type="number"
                      value={item.hours}
                      onChange={(e) => updatePricingItem(item.id, 'hours', parseFloat(e.target.value) || 0)}
                      placeholder="Hours"
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      type="number"
                      value={item.rate}
                      onChange={(e) => updatePricingItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                      placeholder="Rate"
                    />
                  </div>
                  <div className="col-span-3">
                    <div className="flex items-center gap-2">
                      <DollarSign className="h-4 w-4 text-slate-500" />
                      <span className="font-medium">{item.total.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="col-span-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removePricingItem(item.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              <Button onClick={addPricingItem} variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Add Item
              </Button>
              <div className="text-xl font-bold">
                Total: ${totalCost.toLocaleString()}
              </div>
            </div>

            <Button 
              onClick={() => saveVisualElement('pricing_calculator', { items: pricingItems, total: totalCost })}
              disabled={!selectedProposal}
            >
              Save to Proposal
            </Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'gantt' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Project Timeline (Gantt Chart)
            </CardTitle>
            <CardDescription>
              Create project timelines and milestones
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {ganttTasks.map((task) => (
                <div key={task.id} className="grid grid-cols-12 gap-3 items-center">
                  <div className="col-span-4">
                    <Input
                      value={task.task}
                      onChange={(e) => updateGanttTask(task.id, 'task', e.target.value)}
                      placeholder="Task name"
                    />
                  </div>
                  <div className="col-span-3">
                    <Input
                      type="date"
                      value={task.start}
                      onChange={(e) => updateGanttTask(task.id, 'start', e.target.value)}
                    />
                  </div>
                  <div className="col-span-3">
                    <Input
                      type="date"
                      value={task.end}
                      onChange={(e) => updateGanttTask(task.id, 'end', e.target.value)}
                    />
                  </div>
                  <div className="col-span-1">
                    <span className="text-sm text-slate-600">{task.duration}d</span>
                  </div>
                  <div className="col-span-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => removeGanttTask(task.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              <Button onClick={addGanttTask} variant="outline">
                <Plus className="mr-2 h-4 w-4" />
                Add Task
              </Button>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ganttTasks} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="task" type="category" width={150} />
                  <Tooltip />
                  <Bar dataKey="duration" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <Button 
              onClick={() => saveVisualElement('gantt_chart', { tasks: ganttTasks })}
              disabled={!selectedProposal}
            >
              Save to Proposal
            </Button>
          </CardContent>
        </Card>
      )}

      {activeTab === 'charts' && (
        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Cost Breakdown (Bar Chart)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`$${value}`, 'Cost']} />
                    <Bar dataKey="value" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Cost Distribution (Pie Chart)</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {chartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`$${value}`, 'Cost']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default VisualFinancialComponents;
