<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ReviewerController extends Controller
{
    // Read mock JSON data
    private function getMockData()
    {
        $path = storage_path('app/mock-data/mock_openalex_data.json');

        if (!file_exists($path)) {
            return null;
        }

        $data = json_decode(file_get_contents($path), true);

        return is_array($data) ? $data : null;
    }

    // 1. Get all articles
    public function articles()
    {
        $data = $this->getMockData();

        if (!$data) {
            return response()->json([
                'success' => false,
                'message' => 'Mock data file not found or invalid'
            ], 500);
        }

        return response()->json([
            'success' => true,
            'data' => $data['articles'] ?? []
        ]);
    }

    // 2. Get all reviewers
    public function reviewers()
    {
        $data = $this->getMockData();

        if (!$data) {
            return response()->json([
                'success' => false,
                'message' => 'Mock data file not found or invalid'
            ], 500);
        }

        return response()->json([
            'success' => true,
            'data' => $data['reviewers'] ?? []
        ]);
    }

    // 3. Assign reviewer to article
    public function assign(Request $request)
    {
        $validated = $request->validate([
            'article_id' => 'required',
            'reviewer_id' => 'required'
        ]);

        $data = $this->getMockData();

        if (!$data) {
            return response()->json([
                'success' => false,
                'message' => 'Mock data file not found or invalid'
            ], 500);
        }

        // Find article
        $article = collect($data['articles'] ?? [])
            ->firstWhere('id', $validated['article_id']);

        if (!$article) {
            return response()->json([
                'success' => false,
                'message' => 'Article not found'
            ], 404);
        }

        // Find reviewer
        $reviewer = collect($data['reviewers'] ?? [])
            ->firstWhere('id', $validated['reviewer_id']);

        if (!$reviewer) {
            return response()->json([
                'success' => false,
                'message' => 'Reviewer not found'
            ], 404);
        }

        // Check institution information
        $authorInstitution = trim($article['author']["institution"] ?? '');
        $reviewerInstitution = trim($reviewer['institution'] ?? '');

        if ($authorInstitution === '' || $reviewerInstitution === '') {
            return response()->json([
                'success' => false,
                'message' => 'Institution information is missing'
            ], 422);
        }

        // Conflict of Interest validation
        if (strcasecmp($authorInstitution, $reviewerInstitution) === 0) {
            return response()->json([
                'success' => false,
                'message' => 'Conflict of Interest: Author and reviewer belong to the same Institution.'
            ], 409);
        }

        // Save assignment in JSON file
        $assignmentPath = storage_path('app/assignments.json');

        $assignments = [];

        if (file_exists($assignmentPath)) {
            $savedData = json_decode(file_get_contents($assignmentPath), true);
            $assignments = is_array($savedData) ? $savedData : [];
        }

        // Prevent duplicate assignment
        foreach ($assignments as $existing) {
            if (
                ($existing['article_id'] ?? null) == $validated['article_id'] &&
                ($existing['reviewer_id'] ?? null) == $validated['reviewer_id']
            ) {
                return response()->json([
                    'success' => false,
                    'message' => 'This reviewer is already assigned to this article.'
                ], 409);
            }
        }

        $assignment = [
            'article_id' => $validated['article_id'],
            'reviewer_id' => $validated['reviewer_id'],
            'assigned_at' => now()->toISOString()
        ];

        $assignments[] = $assignment;

        file_put_contents(
            $assignmentPath,
            json_encode($assignments, JSON_PRETTY_PRINT),
            LOCK_EX
        );

        return response()->json([
            'success' => true,
            'message' => 'Reviewer assigned successfully',
            'data' => $assignment
        ], 201);
    }
}
