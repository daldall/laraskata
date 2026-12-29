<?php

declare(strict_types=1);

namespace App\Services;

use Illuminate\Http\UploadedFile;
use ZipArchive;

class SpreadsheetGuestReader
{
    /**
     * @return list<array{name: string, phone: ?string, group_name: ?string, session_label: ?string}>
     */
    public function read(UploadedFile $file): array
    {
        $extension = strtolower($file->getClientOriginalExtension() ?: $file->guessExtension() ?: '');

        $rows = match ($extension) {
            'xlsx' => $this->readXlsx($file->getRealPath()),
            default => $this->readDelimited($file->getRealPath(), $extension === 'tsv' ? "\t" : null),
        };

        return $this->mapRowsToGuests($rows);
    }

    /**
     * @return list<list<string>>
     */
    private function readDelimited(string $path, ?string $forcedDelimiter = null): array
    {
        $content = file_get_contents($path);
        if ($content === false) {
            return [];
        }

        // Strip UTF-8 BOM if present
        $content = preg_replace('/^\xEF\xBB\xBF/', '', $content) ?? $content;

        $lines = preg_split('/\r\n|\r|\n/', $content) ?: [];
        $nonEmptyFirst = '';
        foreach ($lines as $line) {
            if (trim($line) !== '') {
                $nonEmptyFirst = $line;
                break;
            }
        }

        $delimiter = $forcedDelimiter ?? $this->detectDelimiter($nonEmptyFirst);
        $rows = [];

        $handle = fopen('php://temp', 'r+');
        if ($handle === false) {
            return [];
        }
        fwrite($handle, $content);
        rewind($handle);

        while (($row = fgetcsv($handle, 0, $delimiter, '"', '\\')) !== false) {
            if (! is_array($row)) {
                continue;
            }
            $cleaned = array_map(static fn ($cell): string => trim((string) ($cell ?? '')), $row);
            if (implode('', $cleaned) === '') {
                continue;
            }
            $rows[] = $cleaned;
        }

        fclose($handle);

        return $rows;
    }

    private function detectDelimiter(string $line): string
    {
        $counts = [
            ',' => substr_count($line, ','),
            ';' => substr_count($line, ';'),
            "\t" => substr_count($line, "\t"),
        ];
        arsort($counts);

        $best = array_key_first($counts);

        return ($counts[$best] ?? 0) > 0 ? $best : ',';
    }

    /**
     * Minimal pure-PHP XLSX reader using ZipArchive + SimpleXML.
     *
     * @return list<list<string>>
     */
    private function readXlsx(string $path): array
    {
        $zip = new ZipArchive;
        if ($zip->open($path) !== true) {
            return [];
        }

        try {
            $sharedStrings = [];
            $sharedXmlRaw = $zip->getFromName('xl/sharedStrings.xml');
            if ($sharedXmlRaw !== false) {
                $sharedXml = @simplexml_load_string($sharedXmlRaw);
                if ($sharedXml !== false) {
                    foreach ($sharedXml->si as $si) {
                        if (isset($si->t)) {
                            $sharedStrings[] = (string) $si->t;
                        } else {
                            $parts = [];
                            foreach ($si->r as $run) {
                                $parts[] = (string) ($run->t ?? '');
                            }
                            $sharedStrings[] = implode('', $parts);
                        }
                    }
                }
            }

            $sheetXmlRaw = $zip->getFromName('xl/worksheets/sheet1.xml');
            if ($sheetXmlRaw === false) {
                return [];
            }

            $sheetXml = @simplexml_load_string($sheetXmlRaw);
            if ($sheetXml === false || ! isset($sheetXml->sheetData->row)) {
                return [];
            }

            $rows = [];
            foreach ($sheetXml->sheetData->row as $rowNode) {
                $rowValues = [];
                foreach ($rowNode->c as $cell) {
                    $ref = (string) ($cell['r'] ?? '');
                    $colLetters = preg_replace('/\d+/', '', $ref) ?? '';
                    $colIndex = $this->columnLettersToIndex($colLetters);
                    $type = (string) ($cell['t'] ?? '');

                    if ($type === 's') {
                        $idx = (int) ($cell->v ?? -1);
                        $value = $sharedStrings[$idx] ?? '';
                    } elseif ($type === 'inlineStr') {
                        $value = (string) ($cell->is->t ?? '');
                    } else {
                        $value = (string) ($cell->v ?? '');
                    }

                    $rowValues[$colIndex] = trim($value);
                }

                if ($rowValues === []) {
                    continue;
                }

                $maxCol = max(array_keys($rowValues));
                $normalized = [];
                for ($i = 0; $i <= $maxCol; $i++) {
                    $normalized[] = $rowValues[$i] ?? '';
                }

                if (implode('', $normalized) !== '') {
                    $rows[] = $normalized;
                }
            }

            return $rows;
        } finally {
            $zip->close();
        }
    }

    private function columnLettersToIndex(string $letters): int
    {
        $letters = strtoupper($letters);
        $index = 0;
        $length = strlen($letters);
        for ($i = 0; $i < $length; $i++) {
            $index = $index * 26 + (ord($letters[$i]) - ord('A') + 1);
        }

        return max(0, $index - 1);
    }

    /**
     * @param  list<list<string>>  $rows
     * @return list<array{name: string, phone: ?string, group_name: ?string, session_label: ?string}>
     */
    private function mapRowsToGuests(array $rows): array
    {
        if ($rows === []) {
            return [];
        }

        $header = array_map(static fn (string $v): string => mb_strtolower(trim($v)), $rows[0]);
        $hasHeader = false;

        $colMap = [
            'name' => 0,
            'phone' => 1,
            'group_name' => 2,
            'session_label' => 3,
        ];

        $detected = [
            'name' => null,
            'phone' => null,
            'group_name' => null,
            'session_label' => null,
        ];

        foreach ($header as $index => $label) {
            if (preg_match('/\b(nama|name|tamu|guest)\b/u', $label)) {
                $detected['name'] = $index;
                $hasHeader = true;
            } elseif (preg_match('/\b(wa|whatsapp|telepon|telp|hp|no\.?\s*hp|phone|nomor)\b/u', $label)) {
                $detected['phone'] = $index;
                $hasHeader = true;
            } elseif (preg_match('/\b(kelompok|grup|group|kategori)\b/u', $label)) {
                $detected['group_name'] = $index;
                $hasHeader = true;
            } elseif (preg_match('/\b(sesi|session|jam|waktu)\b/u', $label)) {
                $detected['session_label'] = $index;
                $hasHeader = true;
            }
        }

        if ($hasHeader) {
            $colMap = $detected;
            array_shift($rows);
        }

        $guests = [];
        foreach ($rows as $row) {
            $nameIdx = $colMap['name'];
            $name = $nameIdx !== null ? trim((string) ($row[$nameIdx] ?? '')) : '';
            if ($name === '') {
                continue;
            }

            $phone = $colMap['phone'] !== null ? trim((string) ($row[$colMap['phone']] ?? '')) : '';
            $group = $colMap['group_name'] !== null ? trim((string) ($row[$colMap['group_name']] ?? '')) : '';
            $session = $colMap['session_label'] !== null ? trim((string) ($row[$colMap['session_label']] ?? '')) : '';

            $guests[] = [
                'name' => mb_substr($name, 0, 120),
                'phone' => $phone !== '' ? self::normalizePhone($phone) : null,
                'group_name' => $group !== '' ? mb_substr($group, 0, 80) : null,
                'session_label' => $session !== '' ? mb_substr($session, 0, 80) : null,
            ];
        }

        return $guests;
    }

    public static function normalizePhone(string $raw): string
    {
        $digits = preg_replace('/\D+/', '', $raw) ?? '';
        if ($digits === '') {
            return '';
        }

        if (str_starts_with($digits, '0')) {
            return '62'.substr($digits, 1);
        }

        if (! str_starts_with($digits, '62')) {
            return '62'.$digits;
        }

        return $digits;
    }
}
