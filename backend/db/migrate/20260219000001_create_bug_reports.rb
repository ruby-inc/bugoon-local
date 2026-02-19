class CreateBugReports < ActiveRecord::Migration[8.0]
  def change
    create_table :bug_reports do |t|
      t.string :title, limit: 500
      t.text :description
      t.text :actual_behavior
      t.text :expected_behavior
      t.text :steps_to_reproduce
      t.string :severity, limit: 20, null: false
      t.string :status, limit: 20, null: false, default: "triage"
      t.text :page_url, null: false
      t.string :screenshot_path, limit: 500
      t.string :recording_path, limit: 500
      t.string :dom_selector, limit: 500
      t.string :reporter_name
      t.string :reporter_email
      t.string :browser, limit: 100
      t.string :browser_version, limit: 50
      t.string :os, limit: 100
      t.string :os_version, limit: 50
      t.string :device, limit: 100
      t.integer :viewport_width
      t.integer :viewport_height
      t.integer :screen_width
      t.integer :screen_height
      t.decimal :device_pixel_ratio, precision: 4, scale: 2
      t.string :color_scheme, limit: 10
      t.string :language, limit: 20
      t.string :timezone, limit: 100
      t.integer :scroll_x
      t.integer :scroll_y
      t.text :console_errors
      t.text :network_errors
      t.json :annotation_data, default: {}
      t.json :interaction_steps, default: []
      t.json :metadata, default: {}
      t.timestamps
    end
    add_index :bug_reports, :created_at, order: { created_at: :desc }
    add_index :bug_reports, :status
    add_index :bug_reports, :severity
  end
end
