<?php
header("Content-Type: application/json");

// History file location
$history_file = "history.json";

// Load history from file
function loadHistory() {
    global $history_file;
    if (file_exists($history_file)) {
        return json_decode(file_get_contents($history_file), true) ?? [];
    }
    return [];
}

// Save history to file
function saveHistory($history) {
    global $history_file;
    file_put_contents($history_file, json_encode($history, JSON_PRETTY_PRINT));
}

// Get JSON input
$input = json_decode(file_get_contents("php://input"), true);

if (!isset($input["url"]) || empty($input["url"])) {
    http_response_code(400);
    echo json_encode(["error" => "URL is required"]);
    exit;
}

$url = $input["url"];

// Basic validation
if (!filter_var($url, FILTER_VALIDATE_URL)) {
    http_response_code(400);
    echo json_encode(["error" => "Invalid URL"]);
    exit;
}

// Fetch HTML
$options = [
    "http" => [
        "method" => "GET",
        "header" => "User-Agent: Mozilla/5.0\r\n"
    ]
];

$context = stream_context_create($options);
$html = @file_get_contents($url, false, $context);

if (!$html) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to fetch URL"]);
    exit;
}

// Load HTML into DOM
libxml_use_internal_errors(true);
$dom = new DOMDocument();
$dom->loadHTML($html);
$xpath = new DOMXPath($dom);

// Helper to get meta content
function getMeta($xpath, $property) {
    $nodes = $xpath->query("//meta[@property='$property']") 
        ?: $xpath->query("//meta[@name='$property']");
    return ($nodes->length > 0) ? $nodes->item(0)->getAttribute("content") : null;
}

// Extract metadata
$title = getMeta($xpath, "og:title");
if (!$title) {
    $titleNode = $dom->getElementsByTagName("title");
    $title = ($titleNode->length > 0) ? $titleNode->item(0)->nodeValue : null;
}

$description = getMeta($xpath, "og:description") ?: getMeta($xpath, "description");
$image = getMeta($xpath, "og:image");

$data = [
    "title" => $title,
    "description" => $description,
    "image" => $image,
    "url" => $url,
    "timestamp" => date("c"),
    "id" => time()
];

// Add to history
$history = loadHistory();
array_unshift($history, $data);
saveHistory($history);

echo json_encode($data);