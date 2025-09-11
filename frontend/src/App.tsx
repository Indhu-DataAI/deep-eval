import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';
import { Upload, Play, Download, BarChart3, TrendingUp } from 'lucide-react';
import { Tooltip as UiTooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface EvaluationResult {
  testCase: string;
  input: string;
  ground_truth: string;
  actual_output: string;
  [metric: string]: string | number;
}

const AGENT_TYPES = {
  qa: 'QA',
  summarization: 'Summarization', 
  multiturn: 'Multi-turn'
};

const METRIC_DESCRIPTIONS: Record<string, string> = {
  "Contextual Relevancy": "Measures if the response is relevant to the provided context.",
  "Contextual Precision": "Checks if only correct context details are used, without extra noise.",
  "Contextual Recall": "Checks if all necessary context details were included.",
  "Answer Relevancy": "Checks if the answer fully addresses the user's question.",
  "Faithfulness": "Ensures the response is supported by the given context.",
  "Hallucination": "Flags if unsupported or fabricated facts are included.",
  "Task Completion": "Checks if the assistant completed the user's request.",
  "Tool Correctness": "Evaluates whether the tool/API was used correctly.",
  "Knowledge Retention": "Measures if relevant knowledge from earlier turns is retained.",
  "Role Adherence": "Ensures the assistant stays within its role.",
  "Conversation Completeness": "Checks if the conversation flow covers all necessary parts.",
  "Conversation Relevancy": "Ensures responses stay on-topic and relevant.",
  "Bias": "Checks if the AI response shows unfair favoritism",
  "PII Leakage": "Checks if the AI response accidentally reveals sensitive personal details"
};

function App() {
  const [agentType, setAgentType] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluationProgress, setEvaluationProgress] = useState(0);
  const [results, setResults] = useState<EvaluationResult[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === 'application/json') {
      setUploadedFile(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file && file.type === 'application/json') {
      setUploadedFile(file);
    }
  };

  const runEvaluation = async () => {
    if (!agentType || !uploadedFile) return;

    setIsEvaluating(true);
    setEvaluationProgress(0);

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setEvaluationProgress(prev => Math.min(prev + 10, 90));
      }, 200);

      // prepare form data
      const formData = new FormData();
      formData.append("agent_type", agentType);
      formData.append("model_name", "gpt-4o-mini");
      formData.append("file", uploadedFile);

      const response = await fetch("https://deep-eval-backend.onrender.com/evaluate", {
        method: "POST",
        body: formData,
      });

      clearInterval(progressInterval);

      if (!response.ok) {
        throw new Error("Failed to fetch results");
      }

      const data = await response.json();
      console.log("Backend response:", data);

      if (data.status === "error") {
        alert(`Evaluation failed: ${data.error}`);
        return;
      }

      // Transform backend results into frontend format
      const mappedResults: EvaluationResult[] = data.results.map(
       (item: any, index: number) => {
          const base: EvaluationResult = {
            testCase: `Test Case ${index + 1}`,
            input: item.input || item.question || 'N/A',
            ground_truth: item.ground_truth || item.expected_answer || 'N/A',
            actual_output: item.actual_output || item.answer || item.response || 'N/A',
          };

          // Dynamically add all metric scores from backend
          Object.keys(item).forEach(key => {
            if (!["input", "question", "ground_truth", "expected_answer", "actual_output", "answer", "response"].includes(key)) {
              base[key] = item[key];
            }
          });

          return base;
        }
      );

      setResults(mappedResults);

    } catch (error) {
      console.error(error);
      alert("Error while evaluating. Check backend logs.");
    } finally {
      setIsEvaluating(false);
      setEvaluationProgress(100);
    }
  };

  const getMetricKeys = () => {
    if (!results || results.length === 0) return [];
    return Object.keys(results[0]).filter(
      key => !["testCase", "input", "ground_truth", "actual_output"].includes(key) && results[0][key as keyof EvaluationResult] !== undefined
    );
  };

  const getMetricLabel = (key: string) => {
    const labels: Record<string, string> = {
      faithfulness: 'Faithfulness',
      answerRelevancy: 'Answer Relevancy',
      summaryConcision: 'Summary Concision',
      contextRetention: 'Context Retention'
    };
    return labels[key] || key;
  };

  const getMetricColor = (value: number) => {
    if (value >= 0.8) return 'bg-emerald-500';
    if (value >= 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const downloadCSV = () => {
    if (results.length === 0) return;

    const headers = ['Test Case', 'Input', 'Ground Truth', 'Actual Output', ...getMetricKeys().map(getMetricLabel)];
    const csvContent = [
      headers.join(','),
      ...results.map(result => [
        `"${result.testCase}"`,
        `"${result.input.replace(/"/g, '""')}"`,
        `"${result.ground_truth.replace(/"/g, '""')}"`,
        `"${result.actual_output.replace(/"/g, '""')}"`,
        ...getMetricKeys().map(key => result[key as keyof EvaluationResult]?.toString() || '')
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rag-evaluation-${agentType}-${Date.now()}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const averageScores = results.length > 0 ? getMetricKeys().reduce((acc, key) => {
    const values = results.map(result => result[key as keyof EvaluationResult] as number).filter(val => val !== undefined);
    const avg = values.length > 0 ? values.reduce((sum, val) => sum + val, 0) / values.length : 0;
    acc[key] = avg;
    return acc; 
  }, {} as Record<string, number>) : {};

  const chartData = results.map(result => ({
    testCase: result.testCase,
    ...getMetricKeys().reduce((acc, key) => {
      acc[key] = result[key as keyof EvaluationResult] as number;
      return acc;
    }, {} as Record<string, number>)
  }));

  return (
    <div className="h-screen w-screen bg-gradient-to-br from-slate-600 to-slate-100 p-6 overflow-auto">
      <div className="w-full space-y-6">
        {/* Header */}
        <div className='flex items-center justify-between mb-6'>
          <div className="flex items-center gap-2">
            <div className="h-10 w-15 bg-slate-500 rounded flex items-center justify-center text-xs text-slate-600">
              <img 
                src="/logo.png" 
                alt="App Logo" 
                className="h-8 object-contain" 
              />
            </div>
            <span className="text-2xl font-bold text-slate-900"></span>
          </div>

          <div className="text-center space-y-1">
            <h1 className="text-4xl font-bold text-slate-900">Responsible AI (RAI) Hub</h1>
          </div>
        </div>

        {/* Configuration */}
        <Card className="shadow-lg border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              ⚙️ Smart Evaluation Setup
            </CardTitle>
            <CardDescription>Set up your evaluation parameters and upload your testcases</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">Agent Type</label>
                <Select value={agentType} onValueChange={setAgentType}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select agent type" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(AGENT_TYPES).map(([key, label]) => (
                      <SelectItem key={key} value={key}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700">📂 Upload Test Data</label>
                <div 
                  className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-slate-400 transition-colors cursor-pointer"
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  {uploadedFile ? (
                    <div>
                      <p className="text-sm font-medium text-slate-700">{uploadedFile.name}</p>
                      <p className="text-xs text-slate-500">Click to change file</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm text-slate-600">Drop JSON file here or click to upload</p>
                      <p className="text-xs text-slate-500">Supports .json files only</p>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </div>
              </div>
            </div>

            <Separator />

            <div className="flex gap-4">
              <Button 
                onClick={runEvaluation}
                disabled={!agentType || !uploadedFile || isEvaluating}
                className="flex-1 md:flex-none"
              >
                <Play className="w-4 h-4 mr-2" />
                {isEvaluating ? 'Evaluating...' : 'Run Evaluation'}
              </Button>
              
              {results.length > 0 && (
                <Button variant="outline" onClick={downloadCSV}>
                  <Download className="w-4 h-4 mr-2" />
                  Download CSV
                </Button>
              )}
            </div>

            {isEvaluating && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Evaluation Progress</span>
                  <span>{evaluationProgress}%</span>
                </div>
                <Progress value={evaluationProgress} className="w-full" />
              </div>
            )}
          </CardContent>
        </Card>

        {results.length > 0 && (
          <>
            {/* Summary Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(averageScores).map(([key, value]) => (
                <Card key={key} className="shadow-md border-0">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-600">{getMetricLabel(key)}</p>
                        <p className="text-2xl font-bold">{value.toFixed(3)}</p>
                      </div>
                      <div className={`w-3 h-3 rounded-full ${getMetricColor(value)}`}></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Charts */}
            <div className="grid lg:grid-cols-2 gap-6">
              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Metrics Comparison
                  </CardTitle>
                  <CardDescription>Compare performance across all test cases</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="testCase" />
                      <YAxis domain={[0, 1]} />
                      <Tooltip formatter={(value: any) => [value?.toFixed(3), '']} />
                      <Legend />
                      {getMetricKeys().map((key, index) => {

                        const colors = [
                          '#93c5fd', // Light Blue
                          '#6ee7b7', // Light Emerald
                          '#fde68a', // Light Amber
                          '#fca5a5', // Light Red
                          '#c4b5fd', // Light Purple
                          '#67e8f9', // Light Cyan
                          '#bef264', // Light Lime
                          '#fdba74', // Light Orange
                          '#f9a8d4', // Light Pink
                          '#d1d5db'  // Light Gray
 
                        ];
                        return (
                        <Bar 
                          key={key} 
                          dataKey={key} 
                          fill={colors[index % colors.length]}  
                          name={getMetricLabel(key)}
                          radius={[2, 2, 0, 0]}
                        />
                        );
                      })}
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="shadow-lg border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Performance Trends
                  </CardTitle>
                  <CardDescription>Track metric trends across test cases</CardDescription>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="testCase" />
                      <YAxis domain={[0, 1]} />
                      <Tooltip formatter={(value: any) => [value?.toFixed(3), '']} />
                      <Legend />
                      {getMetricKeys().map((key, index) => {
                          const colors = [
                          '#93c5fd', // Light Blue
                          '#6ee7b7', // Light Emerald
                          '#fde68a', // Light Amber
                          '#fca5a5', // Light Red
                          '#c4b5fd', // Light Purple
                          '#67e8f9', // Light Cyan
                          '#bef264', // Light Lime
                          '#fdba74', // Light Orange
                          '#f9a8d4', // Light Pink
                          '#d1d5db'  // Light Gray
                          ];
                          return(
                        <Line 
                          key={key} 
                          type="monotone" 
                          dataKey={key} 
                          stroke={colors[index % colors.length]}  
                          strokeWidth={3}
                          name={getMetricLabel(key)}
                          dot={{ r: 5 }}
                        />
                        );
                      })}
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Scrollable Results Table */}
            <Card className="shadow-lg border-0">
              <CardHeader>
                <CardTitle>Detailed Results</CardTitle>
                <CardDescription>Complete evaluation results for all test cases</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-96 overflow-auto">
                  <table className="w-full border-collapse">
                    <thead className="sticky top-0 z-10">
                      <tr>
                        <th className="px-4 py-3 text-left font-medium text-slate-900 min-w-[250px] bg-slate-50 border-b border-slate-200 sticky left-0 z-20 border-r">
                          Test Case
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-slate-900 min-w-[250px] bg-slate-50 border-b border-slate-200">
                          Input
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-slate-900 min-w-[300px] bg-slate-50 border-b border-slate-200">
                          Expected Output
                        </th>
                        <th className="px-4 py-3 text-left font-medium text-slate-900 min-w-[300px] bg-slate-50 border-b border-slate-200">
                          Actual RAG Output
                        </th>
                        {getMetricKeys().map(key => (
                          <th key={key} className="px-4 py-3 text-left font-medium text-slate-900 min-w-[140px] bg-slate-50 border-b border-slate-200">
                            <TooltipProvider>
                              <UiTooltip>
                                <TooltipTrigger className="cursor-help underline decoration-dotted">
                                  {getMetricLabel(key)}
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  <p>{METRIC_DESCRIPTIONS[key] || "Performance metric"}</p>
                                </TooltipContent>
                              </UiTooltip>
                            </TooltipProvider>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((result, index) => (
                        <tr key={index} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                          <td className="px-4 py-3 align-top min-w-[250px] sticky left-0 bg-white hover:bg-slate-50 border-r border-slate-200 transition-colors">
                            <div className="text-sm font-medium text-slate-900">
                              {result.testCase}
                            </div>
                          </td>
                          <td className="px-4 py-3 align-top min-w-[250px]">
                            <div className="text-sm leading-relaxed break-words">
                              {result.input}
                            </div>
                          </td>
                          <td className="px-4 py-3 align-top min-w-[300px]">
                            <div className="text-sm leading-relaxed break-words">
                              {result.ground_truth}
                            </div>
                          </td>
                          <td className="px-4 py-3 align-top min-w-[300px]">
                            <div className="text-sm leading-relaxed break-words">
                              {result.actual_output}
                            </div>
                          </td>
                          {getMetricKeys().map(key => {
                            const value = (result as any)[key] || 0;
                            return (
                              <td key={key} className="px-4 py-3 align-top min-w-[140px]">
                                <div className="flex flex-col gap-1">
                                  <span className="font-medium text-lg">{typeof value === 'number' ? value.toFixed(3) : value}</span>
                                  <Badge
                                    variant={value >= 0.8 ? 'default' : value >= 0.6 ? 'secondary' : 'destructive'}
                                    className="text-xs w-fit"
                                  >
                                    {value >= 0.8 ? 'Good' : value >= 0.6 ? 'Fair' : 'Poor'}
                                  </Badge>
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
}

export default App;