# Build APK in the cloud (no PC required)

This project is Flutter-native (no WebView). The included GitHub Actions workflow compiles a release APK on GitHub-hosted runners.

## Steps using an Android phone
1. Sign in to GitHub and create a new **private** repository.
2. Upload the contents of this project folder to the repository root (not the enclosing folder). Include the hidden `.github` folder and its workflow file.
3. Open the repository's **Actions** tab, choose **Build Matrix AI V5 Android APK**, then tap **Run workflow**.
4. Wait for the workflow to finish. If it fails at `flutter analyze`, open the log; the APK is not produced on a failed build.
5. On a successful run, open the run summary and download the artifact named **Matrix-AI-V5-Android-APK**. Extract the ZIP to obtain `app-release.apk`, then install it on Android. Android may ask permission to install unknown apps.

## Important runtime requirement
The app is native, but market data still comes from the original Node.js backend and Twelve Data. The backend must be deployed to an HTTPS host, with `TWELVE_DATA_API_KEY` configured as a server environment variable. After installation, enter that HTTPS backend URL in the app's Settings. Do not put the Twelve Data key in the APK or share it in chat.

The APK build alone does not deploy the backend and does not create a Stockity/OTC price feed. The supplied V5 backend is Twelve Data-based. Do not treat its signals as guaranteed predictions or a guaranteed win rate.
