<?php
declare(strict_types=1);

// Called only from the Desk router. Store show metadata, never embed markup or audio.
if (!defined('DJ_MIXCLOUD_ROUTE')) { http_response_code(404); exit; }
header('Cache-Control: no-store');
$adminView = $path === 'admin/mixcloud';
if ($adminView) {
    $session = require_admin();
}
if ($method !== 'GET' && !($adminView && $method === 'POST')) {
    json_error('Method not allowed.', 405);
}
if ($method === 'POST' && (empty($session['csrf']) ||
    !hash_equals($session['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? ''))) {
    json_error('Reload DJ Desk and sign in again.', 403);
}
require_db();
$table = DJ_Database::get_table_name('mixcloud_library');
DJ_Database::query("CREATE TABLE IF NOT EXISTS $table (
    id INTEGER PRIMARY KEY, revision INTEGER NOT NULL, catalog TEXT NOT NULL
)");
$row = DJ_Database::get_row("SELECT revision, catalog FROM $table WHERE id = 1");
$version = (int)($row['revision'] ?? 0);
$shows = $row ? json_decode($row['catalog'], true) : [[
    'title' => 'Dance Mix 01', 'style' => 'Live EDM & Dance',
    'slug' => 'dj-jesse-b-dance-mix-01-live-edm-dance', 'visible' => true
]];
if (!is_array($shows)) json_error('Unable to read the mix library.', 503);
if ($method === 'POST') {
    if (($input['revision'] ?? null) !== $version) {
        json_error('Another window saved changes. Reload before editing.', 409);
    }
    $items = $input['shows'] ?? null;
    if (!is_array($items) || count($items) > 60) json_error('Save up to 60 mixes.');
    $shows = [];
    $seen = [];
    foreach ($items as $item) {
        foreach (['title' => 100, 'style' => 60, 'slug' => 200] as $key => $limit) {
            if (!is_string($item[$key] ?? null) || strlen(trim($item[$key])) > $limit ||
                preg_match('/[[:cntrl:]]/', $item[$key])) {
                json_error('Check the length and format of your mix details.');
            }
            $item[$key] = trim($item[$key]);
        }
        $slug = $item['slug'];
        if (!preg_match('/^[a-z0-9_-]+$/D', $slug) || $item['title'] === '' ||
            !is_bool($item['visible'] ?? null)) json_error('Enter a title and a DJ Jesse B show link.');
        if (isset($seen[$slug])) json_error('That mix is already listed.');
        $seen[$slug] = true;
        $shows[] = array_intersect_key($item, array_flip(['slug','title','style','visible']));
    }
    $catalog = json_encode($shows, JSON_UNESCAPED_UNICODE);
    if ($catalog === false || strlen($catalog) > 60000) json_error('Check the size of the catalog.');
    try {
        if ($row) {
            $saved = DJ_Database::query("UPDATE $table SET catalog = ?, revision = revision + 1
                WHERE id = 1 AND revision = ?", [$catalog, $version])->rowCount();
            if (!$saved) json_error('The library changed. Reload and try again.', 409);
        } else {
            DJ_Database::query("INSERT INTO $table (id, revision, catalog) VALUES (1, 1, ?)", [$catalog]);
        }
    } catch (PDOException $err) {
        json_error('Could not save. Reload to check the latest library.', 409);
    }
    $version++;
}
if (!$adminView) {
    $shows = array_values(array_filter($shows, static function ($show) { return $show['visible']; }));
    json_response(['shows' => $shows]);
}
json_response(['revision' => $version, 'shows' => $shows]);
