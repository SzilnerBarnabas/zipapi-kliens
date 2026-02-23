<?php

use App\Http\Controllers\CountyController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\TownController;
use App\Http\Controllers\UserController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::post('/users/login', [UserController::class, 'login']);

Route::get('/counties', [CountyController::class, 'index']);
Route::get('/counties/{county}', [CountyController::class, 'show']);
Route::get('/towns', [TownController::class, 'index']);
Route::get('/towns/{town}', [TownController::class, 'show']);
Route::post('/reports/email', [ReportController::class, 'sendPdfReport']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/users', [UserController::class, 'index']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    Route::post('/counties', [CountyController::class, 'store']);
    Route::put('/counties/{county}', [CountyController::class, 'update']);
    Route::patch('/counties/{county}', [CountyController::class, 'update']);
    Route::delete('/counties/{county}', [CountyController::class, 'destroy']);

    Route::post('/towns', [TownController::class, 'store']);
    Route::put('/towns/{town}', [TownController::class, 'update']);
    Route::patch('/towns/{town}', [TownController::class, 'update']);
    Route::delete('/towns/{town}', [TownController::class, 'destroy']);

});
