# Prognoza kosztu modeli dla trzech wdrożeń

Polityka z 2026-12-20. Wartości w USD dla pełnego zapotrzebowania przed odrzuceniem nadmiarowych prób. Brak płatnych zapytań.

| Osób dziennie | Prób | Dzień | 30 dni | Dzień po zaokrągleniu każdej próby | Suma rezerw bez danych kosztowych |
|---:|---:|---:|---:|---:|---:|
| 300 | 528 | 0,4098831 | 12,30 | 0,410190 | 1,941000 |
| 600 | 1056 | 0,8197662 | 24,59 | 0,820380 | 3,882000 |
| 1000 | 1760 | 1,3662770 | 40,99 | 1,367300 | 6,470000 |

## Obciążenie poszczególnych wdrożeń

Każde wdrożenie ma osobny limit 1,00 USD oraz 800 prób dziennie. Ujemna wartość wskazuje brakujący budżet. Rezerwacja jest tymczasowym obciążeniem limitu.

| Łącznie osób | Wdrożenie | Osób | Prób | Zapas prób | Zapas USD z raportem kosztu | Zapas USD bez kosztu przy błędzie | Zapas USD przy utrzymaniu rezerw |
|---:|---|---:|---:|---:|---:|---:|---:|
| 300 | kuchnie-poznan | 100 | 176 | 624 | 0,863270 | 0,814238 | 0,353000 |
| 300 | cnc-lodz | 100 | 176 | 624 | 0,863270 | 0,814238 | 0,353000 |
| 300 | serwis-gdansk | 100 | 176 | 624 | 0,863270 | 0,814238 | 0,353000 |
| 600 | kuchnie-poznan | 200 | 352 | 448 | 0,726540 | 0,628476 | -0,294000 |
| 600 | cnc-lodz | 200 | 352 | 448 | 0,726540 | 0,628476 | -0,294000 |
| 600 | serwis-gdansk | 200 | 352 | 448 | 0,726540 | 0,628476 | -0,294000 |
| 1000 | kuchnie-poznan | 334 | 590 | 210 | 0,540392 | 0,368933 | -1,171696 |
| 1000 | cnc-lodz | 333 | 588 | 212 | 0,540589 | 0,369283 | -1,171190 |
| 1000 | serwis-gdansk | 333 | 582 | 218 | 0,551719 | 0,404164 | -1,127114 |

## Koszt według zadania

| Osób | Zadanie | Zleceń | Ponowień | Pierwsze próby USD | Ponowienia USD |
|---:|---|---:|---:|---:|---:|
| 300 | text | 300 | 30 | 0,0267312 | 0,0031824 |
| 300 | vision | 60 | 6 | 0,2040000 | 0,0262800 |
| 300 | stt | 60 | 6 | 0,0059940 | 0,0013500 |
| 300 | tts | 60 | 6 | 0,1380000 | 0,0043455 |
| 600 | text | 600 | 60 | 0,0534624 | 0,0063648 |
| 600 | vision | 120 | 12 | 0,4080000 | 0,0525600 |
| 600 | stt | 120 | 12 | 0,0119880 | 0,0027000 |
| 600 | tts | 120 | 12 | 0,2760000 | 0,0086910 |
| 1000 | text | 1000 | 100 | 0,0891040 | 0,0106080 |
| 1000 | vision | 200 | 20 | 0,6800000 | 0,0876000 |
| 1000 | stt | 200 | 20 | 0,0199800 | 0,0045000 |
| 1000 | tts | 200 | 20 | 0,4600000 | 0,0144850 |

## Kolejność i stawki

Każde zadanie ma dwie pozycje w kolejności prób. Ceny wejścia i wyjścia są podane za milion tokenów. Dla STT jednostką wejścia jest milion sekund. Kolumna rezerwy odtwarza lokalne planowanie na próbkach opisanych w README.md.

| Zadanie | Model | Wejście | Wyjście | Próba USD | Rezerwa USD |
|---|---|---:|---:|---:|---:|
| text | z-ai/glm-5.3-flash | 0,042 | 0,184 | 0,000089104 | 0,000243 |
| text | deepseek/deepseek-v4-flash-0731 | 0,060 | 0,180 | 0,000106080 | 0,000263 |
| vision | qwen/qwen3-vl-8b-instruct | 0,250 | 0,750 | 0,003400000 | 0,004730 |
| vision | qwen/qwen3-vl-235b-a22b-instruct | 0,210 | 1,900 | 0,004380000 | 0,006574 |
| stt | qwen/qwen3-asr-0.6b | 3,330 | 0,000 | 0,000099900 | 0,000100 |
| stt | openai/whisper-large-v3 | 7,500 | 0,000 | 0,000225000 | 0,000225 |
| tts | google/gemini-3.8-flash-lite-tts | 0,500 | 6,000 | 0,002300000 | 0,024721 |
| tts | qwen/qwen-audio-3.1-tts-flash | 0,230 | 1,870 | 0,000724250 | 0,007726 |

## Osobny wariant CAD z grafiki

Wyłącznie porównanie cenowe dla 10 000 tokenów wejścia i 5000 wyjścia. Skonfigurowany limit wyjścia wynosi 2048 tokenów. Wariant nie jest dodawany do powyższych sum. Bez ponowień.

| Model | Jeden projekt | 100 projektów | 1000 projektów |
|---|---:|---:|---:|
| qwen/qwen3-vl-8b-instruct | 0,006250 | 0,625 | 6,25 |
| qwen/qwen3-vl-235b-a22b-instruct | 0,011600 | 1,160 | 11,60 |
| z-ai/glm-5.3-flash | 0,001340 | 0,134 | 1,34 |

Sposób przeliczenia, źródła i ograniczenia podaje [README.md](README.md).
