<?php
declare(strict_types=1);
require __DIR__ . '/../public_html/dj-desk/api/Database.php';
define('DJ_MIXCLOUD_ROUTE', true);
DJ_Database::init(['db'=>['driver'=>'sqlite','path'=>':memory:']]);
function require_db(): void {
    if (!DJ_Database::pdo()) throw new RuntimeException('SQLite unavailable');
}
function require_admin(): array {
    if (empty($GLOBALS['signedIn'])) json_error('Forbidden',403);
    return ['csrf'=>'test-token'];
}
function json_error(string $message, int $code=400): void {
    throw new RuntimeException($message,$code);
}
function json_response($data): void {
    throw new RuntimeException(json_encode($data),200);
}
function request(string $path, string $method='GET', array $input=[], int $status=200): array {
    try {
        require __DIR__ . '/../public_html/dj-desk/api/Mixcloud.php';
    } catch (RuntimeException $e) {
        if ($e->getCode() !== $status) throw $e;
        return $status === 200 ? json_decode($e->getMessage(),true) : [];
    }
    throw new LogicException('No API response');
}
function check(bool $ok): void {
    if (!$ok) throw new LogicException('Unexpected Mix Lounge order, visibility or revision');
}
$admin='admin/mixcloud';
$public='mixcloud';
$seed=request($public);
check(count($seed['shows'])===1 && !isset($seed['revision']));
request($admin,'GET',[],403);
request($public,'POST',[],405);
$signedIn=true;
$a=$seed['shows'][0];
$b=['title'=>'New mix','style'=>'Dance','slug'=>'new-mix','visible'=>true];
$a['visible']=false;
$payload=['revision'=>0,'shows'=>[$b,$a]];
request($admin,'POST',$payload,403);
$_SERVER['HTTP_X_CSRF_TOKEN']='test-token';
request($admin,'POST',['revision'=>0,'shows'=>[$a,$a]],400);
request($admin,'POST',['revision'=>0,'shows'=>[array_merge($a,['slug'=>'../bad'])]],400);
check(request($admin,'POST',$payload)['revision']===1);
check(request($public)['shows']===[$b]);
check(request($admin)['shows']===[$b,$a]);
request($admin,'POST',$payload,409);
request($admin,'POST',['revision'=>1,'shows'=>[]]);
check(request($public)['shows']===[]);
echo "Mix Lounge checks passed.\n";
