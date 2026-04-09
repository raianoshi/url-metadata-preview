<?php
header("Content-Type: application/json");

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

// Get request method
$method = $_SERVER["REQUEST_METHOD"];
$request = parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH);

// Handle different endpoints
if ($method === "POST" && strpos($request, "preview.php") !== false) {
    // Save preview to history
    $input = json_decode(file_get_contents("php://input"), true);
    
    if (!isset($input["url"]) || empty($input["url"])) {
        http_response_code(400);
        echo json_encode(["error" => "URL is required"]);
        exit;
    }

    $url = $input["url"];

    if (!filter_var($url, FILTER_VALIDATE_URL)) {
        http_response_code(400);
        echo json_encode(["error" => "Invalid URL"]);
        exit;
    }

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

    libxml_use_internal_errors(true);
    $dom = new DOMDocument();
    $dom->loadHTML($html);
    $xpath = new DOMXPath($dom);

    function getMeta($xpath, $property) {
        $nodes = $xpath->query("//meta[@property='$property']") 
            ?: $xpath->query("//meta[@name='$property']");
        return ($nodes->length > 0) ? $nodes->item(0)->getAttribute("content") : null;
    }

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
}

// GET /history
else if ($method === "GET" && isset($_GET["action"]) && $_GET["action"] === "list") {
    $history = loadHistory();
    echo json_encode($history);
}

// DELETE /history
else if ($method === "DELETE" && isset($_GET["action"]) && $_GET["action"] === "list") {
    saveHistory([]);
    echo json_encode(["message" => "History cleared"]);
}

// DELETE /history/:id
else if ($method === "DELETE" && isset($_GET["action"]) && $_GET["action"] === "delete" && isset($_GET["id"])) {
    $id = intval($_GET["id"]);
    $history = loadHistory();
    $history = array_filter($history, function($item) use ($id) {
        return $item["id"] !== $id;
    });
    saveHistory(array_values($history));
    echo json_encode(["message" => "Entry deleted"]);
}

else {
    http_response_code(404);
    echo json_encode(["error" => "Not found"]);
}
?>
