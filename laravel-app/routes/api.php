<?php

use App\Http\Controllers\Api\ReviewerController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/articles', [ReviewerController::class, 'articles']);

Route::get('/reviewers', [ReviewerController::class, 'reviewers']);

Route::post('/assign', [ReviewerController::class, 'assign']);