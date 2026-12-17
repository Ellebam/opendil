use std::io::{self, Read};

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut source = String::new();
    io::stdin().take(65_537).read_to_string(&mut source)?;
    let document = opendil_check::check(&source)?;
    println!(
        "{} controls, {} attachments",
        document.controls.len(),
        document.attachments.len()
    );
    Ok(())
}
