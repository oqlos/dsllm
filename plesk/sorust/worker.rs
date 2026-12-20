// DSLLM 34, Unix worker for the Sorust PHP profile.
// Input: "S34 <gross_grosz> <basis_points>\n", exact ASCII decimals.
// Output: "S34 <gross_grosz> <basis_points> <fee> <remainder>\n" or "ERR\n".
// One frame on each connection. No storage, HTTP upstream or system calls to other programs.
use std::env;
use std::fs;
use std::io::{self, Read, Write};
use std::os::fd::FromRawFd;
use std::os::unix::fs::PermissionsExt;
use std::os::unix::net::{UnixListener, UnixStream};
use std::time::Duration;

fn number(s: &str, max: u64) -> Option<u64> {
    if (s.starts_with('0') && s.len() > 1) || !s.bytes().all(|n| n.is_ascii_digit()) {
        return None;
    }
    s.parse::<u64>().ok().filter(|n| *n <= max)
}

fn split(frame: &[u8]) -> Option<String> {
    let line = std::str::from_utf8(frame).ok()?.strip_suffix('\n')?;
    let (a, b) = line.strip_prefix("S34 ")?.split_once(' ')?;
    let total = number(a, 1_000_000_000_000)?;
    let rate = number(b, 10_000)?;
    let fee = total.checked_mul(rate)?.checked_add(5_000)? / 10_000;
    let net = total.checked_sub(fee)?;
    Some(format!("S34 {total} {rate} {fee} {net}\n"))
}

fn request(mut socket: UnixStream) -> io::Result<()> {
    socket.set_write_timeout(Some(Duration::from_secs(1)))?;
    // A fixed deadline prevents gaps between characters from resetting the total read timeout.
    let deadline = std::time::Instant::now() + Duration::from_secs(1);
    let mut data = [0u8; 32];
    let mut n = 0;
    while n < data.len() {
        let remaining = deadline.saturating_duration_since(std::time::Instant::now());
        if remaining.is_zero() {
            return Ok(());
        }
        socket.set_read_timeout(Some(remaining))?;
        let read = socket.read(&mut data[n..])?;
        if read == 0 { break; }
        n += read;
        if data[..n].contains(&b'\n') { break; }
    }
    match split(&data[..n]) {
        Some(output) => socket.write_all(output.as_bytes()),
        None => socket.write_all(b"ERR\n"),
    }
}

fn listen() -> io::Result<UnixListener> {
    let args: Vec<_> = env::args().skip(1).collect();
    if args.len() == 2 && args[0] == "--socket" && args[1].starts_with('/') {
        // For a private test directory owned by the operator. Never unlink an existing socket.
        let listener = UnixListener::bind(&args[1])?;
        fs::set_permissions(&args[1], fs::Permissions::from_mode(0o600))?;
        return Ok(listener);
    }
    let pid = std::process::id().to_string();
    if !args.is_empty() || env::var("LISTEN_FDS").as_deref() != Ok("1")
        || env::var("LISTEN_PID").as_deref() != Ok(pid.as_str()) {
        return Err(io::Error::other("expected exactly one systemd socket or --socket /absolute/path.sock"));
    }
    // SAFETY: socket activation contract gives this service ownership of fd 3.
    let socket = unsafe { UnixListener::from_raw_fd(3) };
    socket.local_addr()?;
    Ok(socket)
}

fn main() -> io::Result<()> {
    let listener = listen()?;
    for socket in listener.incoming() {
        let _ = request(socket?);
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn exact() {
        for (frame, value) in [
            ("S34 149900 800\n", "S34 149900 800 11992 137908\n"),
            ("S34 1 5000\n", "S34 1 5000 1 0\n"),
            ("S34 1 4999\n", "S34 1 4999 0 1\n"),
            ("S34 1000000000000 10000\n", "S34 1000000000000 10000 1000000000000 0\n"),
        ] { assert_eq!(split(frame.as_bytes()).as_deref(), Some(value)); }
    }
    #[test]
    fn denied() {
        for bad in ["S34 +23 1\n", "S34 5 -1\n", "S34 1 10001\n", "S34 1000000000001 3\n",
                    "S34 1 2", "S34  1 1\n", "S34 0 09\n", "S34 0 1\nS34 2 4\n", "S34 11 1 \n",
                    "S33 2 3\n", "S34 12.9 1\n", "BAD\n"] {
            assert!(split(bad.as_bytes()).is_none());
        }
    }
}
