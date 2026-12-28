use std::path::{Path, PathBuf};
use std::process::Command;
use std::{env, fs};

fn main() {
    println!("cargo:rerun-if-changed=bundle/icon.ico");
    println!("cargo:rerun-if-changed=installer/app.manifest");
    if env::var_os("CARGO_CFG_WINDOWS").is_none() {
        return;
    }
    let kits = PathBuf::from(env::var("ProgramFiles(x86)").unwrap()).join("Windows Kits/10/bin");
    let compiler = fs::read_dir(kits)
        .expect("Windows SDK")
        .flatten()
        .map(|kit| kit.path().join("x64/rc.exe"))
        .filter(|file| file.exists())
        .max()
        .expect("rc.exe");
    describe(&compiler, "clawd", "Clawd RPC", "");
    let manifest = format!("1 24 \"{}\"", source("installer/app.manifest"));
    describe(
        &compiler,
        "clawd-installer",
        "Clawd RPC Installer",
        &manifest,
    );
}

fn source(file: &str) -> String {
    let path = PathBuf::from(env::var("CARGO_MANIFEST_DIR").unwrap()).join(file);
    path.display().to_string().replace('\\', "/")
}

fn describe(compiler: &Path, program: &str, name: &str, manifest: &str) {
    let version = env::var("CARGO_PKG_VERSION").unwrap();
    let numbers = version.replace('.', ",");
    let icon = source("bundle/icon.ico");
    let output = PathBuf::from(env::var("OUT_DIR").unwrap()).join(program);
    let (script, resource) = (output.with_extension("rc"), output.with_extension("res"));
    let text = format!(
        r#"1 ICON "{icon}"
{manifest}
1 VERSIONINFO
FILEVERSION {numbers},0
PRODUCTVERSION {numbers},0
BEGIN
  BLOCK "StringFileInfo"
  BEGIN
    BLOCK "040904b0"
    BEGIN
      VALUE "CompanyName", "Zoltex"
      VALUE "FileDescription", "{name}"
      VALUE "FileVersion", "{version}"
      VALUE "ProductName", "{name}"
      VALUE "ProductVersion", "{version}"
    END
  END
  BLOCK "VarFileInfo"
  BEGIN
    VALUE "Translation", 0x409, 1200
  END
END
"#
    );
    fs::write(&script, text).unwrap();
    let status = Command::new(compiler)
        .args(["/nologo", "/fo"])
        .args([&resource, &script])
        .status()
        .unwrap();
    assert!(status.success(), "rc.exe");
    println!("cargo:rustc-link-arg-bin={program}={}", resource.display());
}
