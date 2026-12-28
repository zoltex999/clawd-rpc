use crate::objc::{Object, class, get, selector, sender};
use crate::settings::failure;
use serde_json::Value;
use std::ffi::{CStr, c_char, c_void};
use std::mem::transmute;
use std::ptr::null_mut;

const ENABLED: isize = 1;
const REQUIRES_APPROVAL: isize = 2;

#[link(name = "ServiceManagement", kind = "framework")]
unsafe extern "C" {}

unsafe extern "C" {
    fn objc_autoreleasePoolPush() -> *mut c_void;
    fn objc_autoreleasePoolPop(pool: *mut c_void);
}

fn with_service<T>(work: impl FnOnce(Object, Object) -> T) -> T {
    unsafe {
        let pool = objc_autoreleasePoolPush();
        let kind = class(c"SMAppService");
        let result = work(kind, get(kind, c"mainAppService"));
        objc_autoreleasePoolPop(pool);
        result
    }
}

fn status(service: Object) -> isize {
    unsafe { get(service, c"status") as isize }
}

fn describe(error: Object) -> String {
    unsafe {
        let text = get(get(error, c"localizedDescription"), c"UTF8String") as *const c_char;
        if text.is_null() {
            return "SMAppService".into();
        }
        CStr::from_ptr(text).to_string_lossy().into_owned()
    }
}

pub fn is_enabled() -> bool {
    with_service(|_, service| status(service) == ENABLED)
}

pub fn set(enabled: bool) -> Result<(), Value> {
    with_service(|kind, service| {
        if enabled == (status(service) == ENABLED) {
            return Ok(());
        }
        let name = if enabled {
            c"registerAndReturnError:"
        } else {
            c"unregisterAndReturnError:"
        };
        let mut error: Object = null_mut();
        let is_done = unsafe {
            let send: unsafe extern "C" fn(Object, Object, *mut Object) -> bool =
                transmute(sender());
            send(service, selector(name), &mut error)
        };
        if enabled && status(service) == REQUIRES_APPROVAL {
            unsafe { get(kind, c"openSystemSettingsLoginItems") };
            return Ok(());
        }
        if is_done {
            Ok(())
        } else {
            Err(failure("startupFailed", describe(error)))
        }
    })
}
