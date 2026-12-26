<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $query = DB::table('transactions')
            ->orderByDesc('tx_date')
            ->orderByDesc('id');

        if ($request->filled('month')) {
            $query->where('tx_date', 'like', $request->query('month') . '%');
        } elseif ($request->filled('year')) {
            $query->whereYear('tx_date', $request->query('year'));
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:150',
            'type' => 'required|in:income,expense',
            'category' => 'required|string|max:80',
            'amount' => 'required|numeric|min:0.01',
            'tx_date' => 'required|date',
            'note' => 'nullable|string|max:255',
        ]);

        $id = DB::table('transactions')->insertGetId([
            ...$data,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('transactions')->find($id), 201);
    }

    public function update(Request $request, int $id)
    {
        $data = $request->validate([
            'title' => 'required|string|max:150',
            'type' => 'required|in:income,expense',
            'category' => 'required|string|max:80',
            'amount' => 'required|numeric|min:0.01',
            'tx_date' => 'required|date',
            'note' => 'nullable|string|max:255',
        ]);

        $exists = DB::table('transactions')->where('id', $id)->exists();
        if (!$exists) {
            return response()->json(['message' => 'Transaction not found'], 404);
        }

        DB::table('transactions')->where('id', $id)->update([
            ...$data,
            'updated_at' => now(),
        ]);

        return response()->json(DB::table('transactions')->find($id));
    }

    public function destroy(int $id)
    {
        $deleted = DB::table('transactions')->where('id', $id)->delete();
        if (!$deleted) {
            return response()->json(['message' => 'Transaction not found'], 404);
        }

        return response()->json(['deleted' => true]);
    }

    public function getBudget()
    {
        $row = DB::table('settings')->where('id', 1)->first();
        return response()->json([
            'monthly_budget' => $row ? (float) $row->monthly_budget : 300.00,
        ]);
    }

    public function updateBudget(Request $request)
    {
        $data = $request->validate([
            'monthly_budget' => 'required|numeric|min:0',
        ]);

        DB::table('settings')->updateOrInsert(
            ['id' => 1],
            ['monthly_budget' => $data['monthly_budget'], 'updated_at' => now()]
        );

        return response()->json(['monthly_budget' => (float) $data['monthly_budget']]);
    }

    public function summary(Request $request)
    {
        $year = (int) $request->query('year', date('Y'));

        $rows = DB::table('transactions')
            ->selectRaw("
                MONTH(tx_date) AS month,
                SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
                SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
            ")
            ->whereYear('tx_date', $year)
            ->groupByRaw('MONTH(tx_date)')
            ->orderByRaw('MONTH(tx_date)')
            ->get();

        $totalIncome = $rows->sum('income');
        $totalExpense = $rows->sum('expense');

        return response()->json([
            'year' => $year,
            'total_income' => round((float) $totalIncome, 2),
            'total_expense' => round((float) $totalExpense, 2),
            'net_balance' => round((float) ($totalIncome - $totalExpense), 2),
            'monthly_breakdown' => $rows,
        ]);
    }
}