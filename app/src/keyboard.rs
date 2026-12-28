use crate::objc::{Object, class, get, selector, sender};
use std::ffi::CStr;
use std::mem::transmute;
use std::ptr::null_mut;

fn action(command: &str) -> Option<&'static CStr> {
    match command {
        "cut" => Some(c"cut:"),
        "copy" => Some(c"copy:"),
        "paste" => Some(c"paste:"),
        "undo" => Some(c"undo:"),
        "redo" => Some(c"redo:"),
        _ => None,
    }
}

pub fn edit(command: &str) {
    let Some(name) = action(command) else {
        return;
    };
    unsafe {
        let send: unsafe extern "C" fn(Object, Object, Object, Object, Object) -> bool =
            transmute(sender());
        send(
            get(class(c"NSApplication"), c"sharedApplication"),
            selector(c"sendAction:to:from:"),
            selector(name),
            null_mut(),
            null_mut(),
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_editing_commands_are_known() {
        assert_eq!(action("paste"), Some(c"paste:"));
        assert_eq!(action("terminate"), None);
    }
}
