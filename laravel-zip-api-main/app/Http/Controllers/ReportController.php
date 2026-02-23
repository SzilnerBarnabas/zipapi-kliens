<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;

class ReportController extends Controller
{
    public function sendPdfReport(Request $request)
    {
        $validated = $request->validate([
            'email' => ['required', 'email'],
            'report_type' => ['required', 'in:counties,towns,both'],
            'pdf_base64' => ['required', 'string'],
            'file_name' => ['nullable', 'string', 'max:120'],
        ]);

        $pdfBinary = base64_decode($validated['pdf_base64'], true);

        if ($pdfBinary === false) {
            return response()->json(['message' => 'Invalid PDF payload'], 422);
        }

        $safeName = $validated['file_name'] ?? ('report-' . $validated['report_type'] . '.pdf');
        if (!str_ends_with(strtolower($safeName), '.pdf')) {
            $safeName .= '.pdf';
        }

        $reportLabel = match ($validated['report_type']) {
            'counties' => 'Counties',
            'towns' => 'Towns',
            default => 'Counties + Towns',
        };

        Mail::raw("Attached is your generated ZIP report ({$reportLabel}).", function ($message) use ($validated, $safeName, $pdfBinary, $reportLabel) {
            $message
                ->to($validated['email'])
                ->subject("ZIP Report - {$reportLabel}")
                ->attachData($pdfBinary, $safeName, ['mime' => 'application/pdf']);
        });

        return response()->json(['message' => 'Report email sent successfully']);
    }
}
