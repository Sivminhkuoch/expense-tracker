<?php

use App\Http\Controllers\TransactionController;
use Illuminate\Support\Facades\Route;

Route::get('/transactions', [TransactionController::class, 'index']);
Route::post('/transactions', [TransactionController::class, 'store']);
Route::put('/transactions/{id}', [TransactionController::class, 'update']);
Route::delete('/transactions/{id}', [TransactionController::class, 'destroy']);

Route::get('/budget', [TransactionController::class, 'getBudget']);
Route::put('/budget', [TransactionController::class, 'updateBudget']);

Route::get('/summary', [TransactionController::class, 'summary']);