fn main() {
    let attributes = tauri_build::Attributes::new()
        .app_manifest(tauri_build::AppManifest::new().commands(&["send_native_notification"]));
    tauri_build::try_build(attributes).expect("failed to run tauri-build");
}
