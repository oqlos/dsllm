<?php
declare(strict_types=1);

/** Integer fees in grosze. No process spawning, FFI, network or credentials. */
final class Sorust34
{
    private const MAX_AMOUNT = 1_000_000_000_000;

    public static function mode(): string
    {
        return self::socket() === null ? 'php' : 'sorust';
    }

    private static function socket(): ?string
    {
        $path = getenv('DSLLM_SORUST_SOCKET');
        if ($path === false || $path === '') {
            return null;
        }
        if (strlen($path) > 103 || str_contains($path, '..')
            || !preg_match('~\A/(?:[A-Za-z0-9._-]+/)*[A-Za-z0-9._-]+\.sock\z~D', $path)) {
            throw new RuntimeException('Nieprawidłowa ścieżka gniazda Sorust.');
        }
        return $path;
    }

    /** @return array{fee_grosz:int,seller_grosz:int} */
    public static function split(int $grossGrosz, int $feeBps = 800): array
    {
        if (PHP_INT_SIZE !== 8 || $grossGrosz < 0 || $grossGrosz > self::MAX_AMOUNT
            || $feeBps < 0 || $feeBps > 10_000) {
            throw new InvalidArgumentException('Kwota lub prowizja poza obsługiwanym zakresem.');
        }
        $fee = intdiv($grossGrosz * $feeBps + 5000, 10000);
        $net = $grossGrosz - $fee;
        $path = self::socket();
        if ($path !== null) {
            if (!function_exists('stream_socket_client')) {
                throw new RuntimeException('Brak obsługi gniazd Sorust w PHP.');
            }
            $fp = @stream_socket_client('unix://' . $path, $errno, $errstr, 1.0, STREAM_CLIENT_CONNECT);
            if ($fp === false) {
                throw new RuntimeException('Usługa Sorust jest niedostępna.');
            }
            try {
                $frame = "S34 $grossGrosz $feeBps\n";
                if (!stream_set_timeout($fp, 2) || @fwrite($fp, $frame) !== strlen($frame)) {
                    throw new RuntimeException('Nie można przekazać wyliczenia Sorust.');
                }
                $reply = @fgets($fp, 96);
                // Both implementations must agree before the caller can persist the payment.
                if ($reply !== "S34 $grossGrosz $feeBps $fee $net\n") {
                    throw new RuntimeException('Nie potwierdzono poprawnej kwoty Sorust.');
                }
                [, , , $feeWire, $netWire] = explode(' ', rtrim($reply, "\n"));
                $fee = (int) $feeWire;
                $net = (int) $netWire;
            } finally {
                fclose($fp);
            }
        }
        return ['fee_grosz' => $fee, 'seller_grosz' => $net];
    }
}
