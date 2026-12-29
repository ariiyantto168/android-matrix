# Matrix AI V5 — Flutter Native Android

This is a native Flutter UI project. It does **not** use WebView and does not embed the old web dashboard.

## Preserved V5 behavior
- 14 Forex/Metal symbols from the supplied V5 backend.
- Timeframes: 1, 5, 15, 30 minutes and 1 hour.
- Closed-candle-only signal logic: EMA 9/21, MACD 12/26/9, Wilder RSI 14 and the same four-condition BUY/SELL/WAIT rule.
- Native candlestick painter, indicator summary, 60-second refresh, local WIN/LOSS journal and CSV sharing.

## Important data-source limitation
The supplied V5 backend uses Twelve Data and returns reference prices, not Stockity/OTC prices. This Flutter app calls the same backend endpoint `/api/candles`. It does not claim to read Stockity's private/live feed. Do not put the Twelve Data API key in the APK.

## Configure backend
Deploy the original `matrix_signal_fixed` Node.js backend to an HTTPS host. Set `TWELVE_DATA_API_KEY` as a server environment variable. Keep `/api/assets` and `/api/candles` routes. In the Android app, open Settings and enter the backend base URL, e.g. `https://your-domain.example` (without a trailing slash).

## Build APK
Install Flutter stable, Android Studio, Android SDK and JDK 17. From this project folder:

```bash
flutter pub get
flutter analyze
flutter test
flutter build apk --release
```

APK output:
`build/app/outputs/flutter-apk/app-release.apk`

For a connected Android phone:
```bash
flutter install --release
```

## Notes
- This workspace did not have Flutter/Dart/Android SDK installed, so no APK binary has been compiled or device-tested here.
- First launch requires the backend HTTPS URL to be configured. The UI and local journal can be opened before the backend is configured.
- The signal's technical confirmation percentage is not a win-rate probability.
