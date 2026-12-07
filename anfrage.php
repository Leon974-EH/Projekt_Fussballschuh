<?php

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');


// JSON-Antwort senden

function antwort(int $status, array $daten): never {

    http_response_code($status);

    echo json_encode($daten, JSON_UNESCAPED_UNICODE);

    exit;

}


// Nur POST erlauben

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {

    antwort(405, [
        'ok' => false,
        'meldung' => 'Diese Anfrage ist nicht erlaubt.'
    ]);

}


// Eingaben übernehmen

$name = trim((string)($_POST['name'] ?? ''));

$vorname = trim((string)($_POST['vorname'] ?? ''));

$marke = (string)($_POST['marke'] ?? '');

$bewertungRaw = (string)($_POST['bewertung'] ?? '');

$mail = trim((string)($_POST['mail'] ?? ''));


$fehler = [];


// Name prüfen

if ($name === '') {

    $fehler['name'] = 'Bitte gib deinen Namen ein.';

}

elseif (mb_strlen($name, 'UTF-8') > 100) {

    $fehler['name'] = 'Der Name darf höchstens 100 Zeichen lang sein.';

}


// Vorname prüfen

if ($vorname === '') {

    $fehler['vorname'] = 'Bitte gib deinen Vornamen ein.';

}

elseif (mb_strlen($vorname, 'UTF-8') > 100) {

    $fehler['vorname'] = 'Der Vorname darf höchstens 100 Zeichen lang sein.';

}


// Marke prüfen

$erlaubteMarken = [

    'Nike',

    'Adidas',

    'Puma',

    'Skechers',

    'Mizuno'

];


if (!in_array($marke, $erlaubteMarken, true)) {

    $fehler['marke'] = 'Bitte wähle eine gültige Marke aus.';

}


// Bewertung prüfen

$bewertung = filter_var($bewertungRaw, FILTER_VALIDATE_INT);


if ($bewertung === false || $bewertung < 1 || $bewertung > 5) {

    $fehler['bewertung'] = 'Bitte vergib 1 bis 5 Sterne.';

}


// E-Mail prüfen

if (
    $mail !== '' &&
    (
        !filter_var($mail, FILTER_VALIDATE_EMAIL) ||
        mb_strlen($mail, 'UTF-8') > 254
    )
) {

    $fehler['mail'] = 'Bitte gib eine gültige E-Mail-Adresse ein.';

}


// Bei Fehlern abbrechen

if ($fehler) {

    antwort(422, [

        'ok' => false,

        'meldung' => 'Bitte prüfe deine Angaben:',

        'fehler' => $fehler

    ]);

}


// Datenbank

try {

    $db = new PDO('sqlite:' . __DIR__ . '/umfrage.sqlite');

    $db->setAttribute(
        PDO::ATTR_ERRMODE,
        PDO::ERRMODE_EXCEPTION
    );


    // Tabelle erstellen, falls sie noch nicht existiert

    $db->exec(

        'CREATE TABLE IF NOT EXISTS umfragen (

            id INTEGER PRIMARY KEY AUTOINCREMENT,

            name TEXT NOT NULL,

            vorname TEXT NOT NULL,

            marke TEXT NOT NULL,

            bewertung INTEGER NOT NULL,

            mail TEXT,

            erstellt_am TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP

        )'

    );


    // Prepared Statement

    $statement = $db->prepare(

        'INSERT INTO umfragen

        (name, vorname, marke, bewertung, mail)

        VALUES

        (:name, :vorname, :marke, :bewertung, :mail)'

    );


    $statement->execute([

        ':name' => $name,

        ':vorname' => $vorname,

        ':marke' => $marke,

        ':bewertung' => $bewertung,

        ':mail' => $mail !== '' ? $mail : null

    ]);


    // Erfolg

    antwort(200, [

        'ok' => true,

        'meldung' => 'Vielen Dank! Deine Umfrage wurde gespeichert.'

    ]);

}

catch (Throwable $e) {

    error_log($e->getMessage());

    antwort(500, [

        'ok' => false,

        'meldung' => 'Beim Speichern ist ein Fehler aufgetreten. Bitte versuche es später nochmals.'

    ]);

}

