# DawaDoot Android project

This is an Android Studio project for the DawaDoot prototype. It includes the yellow medicine-request SOS, red emergency SOS, and light/dark theme switch.

## Easiest APK build (GitHub Actions)

1. Create a new **public or private GitHub repository** named `DawaDoot`.
2. On the repository page, choose **Add file → Upload files**.
3. Extract this ZIP on your computer, then upload the contents of the `DawaDoot-Android` folder (including the hidden `.github` folder) to the repository's `main` branch and commit.
4. Open the repository's **Actions** tab. The workflow named **Build DawaDoot APK** will run automatically.
5. When it finishes, open the run and download the artifact named **DawaDoot-Android-APK**. Inside it is `app-debug.apk`.
6. Transfer `app-debug.apk` to your Android phone and tap it to install. Android may ask you to allow installation from that file app.

You can also run the workflow manually from **Actions → Build DawaDoot APK → Run workflow**.

## Important prototype limitations

This APK is a locally bundled prototype. Its sample pharmacy/helper data and request matching are simulated and stored on the device. It does not yet connect to a real pharmacy inventory, ambulance dispatch, SMS/push service, payment system, or shared backend. Do not rely on it for medical emergencies or real medicine fulfilment. The red SOS screen is a demo flow, not a real ambulance connection.
