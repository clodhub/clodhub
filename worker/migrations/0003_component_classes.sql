CREATE TABLE component_classes (
  component_id TEXT NOT NULL REFERENCES components(id) ON DELETE CASCADE,
  component_seq INTEGER NOT NULL,
  version TEXT NOT NULL,
  class_name TEXT NOT NULL,
  class_version TEXT NOT NULL,
  class_digest TEXT NOT NULL,
  downloads INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (component_id, class_name)
) WITHOUT ROWID;

CREATE INDEX component_classes_downloads ON component_classes(class_name, downloads DESC, component_seq DESC);
CREATE INDEX component_classes_version_downloads ON component_classes(class_name, class_version, downloads DESC, component_seq DESC);

UPDATE component_versions
SET listing = json_set(listing, '$.classReferences',
  json_array(json_object('name', class_name, 'version', class_version, 'digest', class_digest)));

INSERT INTO component_classes (component_id, component_seq, version, class_name, class_version, class_digest, downloads)
SELECT c.id, c.seq, v.version, v.class_name, v.class_version, v.class_digest, c.downloads
FROM components c JOIN component_versions v ON v.component_id = c.id AND v.version = c.latest_version;

CREATE TRIGGER component_classes_downloads_changed
AFTER UPDATE OF downloads ON components
BEGIN
  UPDATE component_classes SET downloads = NEW.downloads WHERE component_id = NEW.id;
END;
