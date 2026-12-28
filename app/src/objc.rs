use std::ffi::{CStr, c_char, c_void};
use std::mem::transmute;

pub type Object = *mut c_void;

#[link(name = "objc")]
unsafe extern "C" {
    fn objc_getClass(name: *const c_char) -> Object;
    fn sel_registerName(name: *const c_char) -> Object;
    fn objc_msgSend();
}

pub fn class(name: &CStr) -> Object {
    unsafe { objc_getClass(name.as_ptr()) }
}

pub fn selector(name: &CStr) -> Object {
    unsafe { sel_registerName(name.as_ptr()) }
}

pub fn sender() -> unsafe extern "C" fn() {
    objc_msgSend
}

pub unsafe fn get(target: Object, name: &CStr) -> Object {
    let send: unsafe extern "C" fn(Object, Object) -> Object = unsafe { transmute(sender()) };
    unsafe { send(target, selector(name)) }
}
