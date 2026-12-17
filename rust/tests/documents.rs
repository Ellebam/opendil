use opendil_check::check;

#[test]
fn reads_named_controls_and_private_images() {
    let source = r#"<box>Choose <AsyncImage query="Map" attachment="1"/><slider name="answer" min={1} max={10} value={3}/></box>"#;
    let doc = check(source).unwrap();
    assert_eq!(doc.controls["answer"].tag, "slider");
    assert_eq!(doc.controls["answer"].attributes["min"], 1);
    assert_eq!(doc.attachments, ["1"]);
}

#[test]
fn rejects_broken_documents_before_display() {
    for source in [
        "<box>",
        "<box></row>",
        "<Unknown/>",
        "<slider value=wrong/>",
        "<slider min={3} max={1}/>",
        "<slider step={0}/>",
        "<slider value={true}/>",
        "<table><text>Wrong child</text></table>",
        "<radio value='1'/>",
        "<input>child</input>",
        "<input name='a'/><slider name='a'/>",
        "<box padding={1 + 1}/>",
        "<box hidden/>",
        r#"<input name="answer" placeholder="trailing\"/>"#,
        "<Chart/>",
        "<Chart content={{}}/>",
        "<NodeGraph content={{}}/>",
        "\\<slider name='answer'/>",
        "~~~\n<slider name='answer'/>\n~~~",
        "<slider value={1} value={2}/>",
        "<AsyncImage query='test' attachment='https://invalid.test'/>",
        "<box>{state}</box>",
        "<input name='bad key'/>",
        "<checkbox checked='true'/>",
    ] {
        assert!(check(source).is_err(), "{source}");
    }
    assert!(check(&"<box>".repeat(10000)).is_err());
}

#[test]
fn supports_stock_content_without_running_scripts() {
    for source in serde_json::from_str::<Vec<String>>(include_str!("documents.json")).unwrap() {
        check(&source).unwrap();
    }
}
