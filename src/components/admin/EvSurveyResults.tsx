import React from 'react';
import { Download, Eraser } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EV_SURVEY_QUESTIONS, optionsFor, type Answers } from '../../../server/utils/evSurvey.js';

interface Response {
  id: string;
  submissionId: string;
  unitNumber: string;
  name: string;
  email: string;
  answers: Answers;
  createdAt: string;
}

// Quote every cell, and stop spreadsheet apps treating resident text as a formula
const cell = (value: unknown) => {
  const text = String(value ?? '');
  return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`;
};

const downloadCsv = (rows: Response[]) => {
  const header = ['Submitted', 'Reference', 'Unit', 'Name', 'Email', ...EV_SURVEY_QUESTIONS.map((q) => q.label)];
  const lines = rows.map((r) => [
    r.createdAt, r.submissionId, r.unitNumber, r.name, r.email,
    ...EV_SURVEY_QUESTIONS.map((q) => [r.answers[q.id] ?? ''].flat().join('; ')),
  ]);
  // The BOM makes Excel read the file as UTF-8
  const csv = '﻿' + [header, ...lines].map((line) => line.map(cell).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `ev-survey-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
};

const EvSurveyResults = () => {
  const [rows, setRows] = React.useState<Response[]>([]);
  const [error, setError] = React.useState(false);
  const { toast } = useToast();

  const clearResponses = async () => {
    const response = await fetch('/api/admin/form-submissions/ev-survey', { method: 'DELETE' }).catch(() => null);
    if (!response?.ok) {
      return toast({ title: 'Error', description: 'Failed to clear responses', variant: 'destructive' });
    }
    setRows([]);
    toast({ title: 'Responses cleared' });
  };

  React.useEffect(() => {
    fetch('/api/ev-survey')
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then(setRows)
      .catch(() => setError(true));
  }, []);

  const units = new Set(rows.map((r) => r.unitNumber)).size;

  return (
    <Card>
      <CardHeader>
        <CardTitle>EV Charging Survey</CardTitle>
        <CardDescription>
          {error ? 'Could not load responses. Refresh the page to try again.' : `${rows.length} responses from ${units} units`}
          {rows.length > units && '. Some units answered more than once, and the totals below count every response.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => downloadCsv(rows)} disabled={!rows.length}>
            <Download className="w-4 h-4 mr-2" />
            Export CSV
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" disabled={!rows.length}>
                <Eraser className="w-4 h-4 mr-2" />
                Clear Responses
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Clear all EV survey responses?</AlertDialogTitle>
                <AlertDialogDescription>
                  This permanently deletes all {rows.length} responses. This cannot be undone, so export the CSV first if you need a copy.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={clearResponses}>Delete all responses</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
        {rows.length > 0 && (
          <details>
            <summary className="cursor-pointer font-medium">Summary of answers</summary>
            <div className="grid gap-4 md:grid-cols-2 mt-4">
              {EV_SURVEY_QUESTIONS.filter((q) => q.type !== 'text').map((q) => {
                // "Preferred option" has dynamic choices, so list what was actually picked
                const options = typeof q.options === 'function'
                  ? [...new Set(rows.map((r) => r.answers[q.id] as string).filter(Boolean))]
                  : optionsFor(q, {});
                const answered = rows.filter((r) => r.answers[q.id] !== undefined).length;
                return (
                  <div key={q.id} className="border rounded-lg p-4">
                    <h4 className="font-semibold text-sm mb-2">{q.label} ({answered} answered)</h4>
                    {options.map((option) => (
                      <div key={option} className="flex justify-between gap-4 text-sm">
                        <span>{option}</span>
                        <span>{rows.filter((r) => [r.answers[q.id]].flat().includes(option)).length}</span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </details>
        )}
      </CardContent>
    </Card>
  );
};

export default EvSurveyResults;
