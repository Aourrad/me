<?php

namespace Tests\Feature;

use App\Support\HomeContentRules;
use Illuminate\Support\Facades\Validator;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

/** Mêmes fixtures que test/homeContent.spec.ts : PHPUnit ne réécrit pas les bornes. */
class HomeContentRulesTest extends TestCase
{
    public function test_accepts_valid_fixture(): void
    {
        $v = Validator::make($this->homeFixture(), HomeContentRules::rules());

        $this->assertTrue($v->passes(), json_encode($v->errors()->all()));
    }

    #[DataProvider('validVariants')]
    public function test_accepts_valid_variant(array $variant): void
    {
        $data = $this->applyVariant($this->homeFixture(), $variant);

        $this->assertTrue(Validator::make($data, HomeContentRules::rules())->passes(), $variant['name']);
    }

    #[DataProvider('invalidVariants')]
    public function test_rejects_invalid_variant(array $variant): void
    {
        $data = $this->applyVariant($this->homeFixture(), $variant);

        $this->assertTrue(Validator::make($data, HomeContentRules::rules())->fails(), $variant['name']);
    }

    public function test_normalize_reindexes_lists_and_drops_empty_img(): void
    {
        $data = $this->homeFixture();
        $data['projets']['items'] = ['uuid-a' => [...$data['projets']['items'][0], 'img' => ''], 'uuid-b' => $data['projets']['items'][1]];

        $out = HomeContentRules::normalize($data);

        $this->assertTrue(array_is_list($out['projets']['items']));
        $this->assertArrayNotHasKey('img', $out['projets']['items'][0]);
    }
}
