<?php

namespace Tests\Feature;

use App\Models\Transaction;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TransactionApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_list_update_and_delete_transactions(): void
    {
        $create = $this->postJson('/api/transactions', [
            'title' => 'Iced Latte',
            'amount' => 4.75,
            'type' => 'expense',
            'category' => 'Food & Drink',
            'date' => '2026-12-26',
            'note' => 'Morning coffee',
        ]);

        $create->assertCreated()
            ->assertJsonPath('data.title', 'Iced Latte')
            ->assertJsonPath('data.amount', 4.75);

        $id = $create->json('data.id');

        $this->getJson('/api/transactions?period=month&month=2026-12')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->patchJson("/api/transactions/{$id}", [
            'amount' => 5.25,
        ])
            ->assertOk()
            ->assertJsonPath('data.amount', 5.25);

        $this->getJson('/api/summary?period=month&month=2026-12')
            ->assertOk()
            ->assertJsonPath('total_expense', 5.25)
            ->assertJsonPath('balance', -5.25);

        $this->getJson('/api/summary?period=year&year=2026')
            ->assertOk()
            ->assertJsonPath('total_expense', 5.25);

        $this->getJson('/api/summary?period=all')
            ->assertOk()
            ->assertJsonPath('total_expense', 5.25);

        $this->deleteJson("/api/transactions/{$id}")
            ->assertOk();

        $this->assertSame(0, Transaction::count());
    }

    public function test_can_get_and_update_budget(): void
    {
        $this->getJson('/api/budget')
            ->assertOk()
            ->assertJsonPath('budget', 1500);

        $this->putJson('/api/budget', ['budget' => 2250])
            ->assertOk()
            ->assertJsonPath('budget', 2250);

        $this->getJson('/api/budget')
            ->assertOk()
            ->assertJsonPath('budget', 2250);
    }

    public function test_validates_transaction_payload(): void
    {
        $this->postJson('/api/transactions', [
            'title' => '',
            'amount' => -10,
            'type' => 'invalid',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'amount', 'type', 'category', 'date']);
    }
}
