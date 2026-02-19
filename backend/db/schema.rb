# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_02_19_000001) do
  create_table "bug_reports", force: :cascade do |t|
    t.text "actual_behavior"
    t.json "annotation_data", default: {}
    t.string "browser", limit: 100
    t.string "browser_version", limit: 50
    t.string "color_scheme", limit: 10
    t.text "console_errors"
    t.datetime "created_at", null: false
    t.text "description"
    t.string "device", limit: 100
    t.decimal "device_pixel_ratio", precision: 4, scale: 2
    t.string "dom_selector", limit: 500
    t.text "expected_behavior"
    t.json "interaction_steps", default: []
    t.string "language", limit: 20
    t.json "metadata", default: {}
    t.text "network_errors"
    t.string "os", limit: 100
    t.string "os_version", limit: 50
    t.text "page_url", null: false
    t.string "recording_path", limit: 500
    t.string "reporter_email"
    t.string "reporter_name"
    t.integer "screen_height"
    t.integer "screen_width"
    t.string "screenshot_path", limit: 500
    t.integer "scroll_x"
    t.integer "scroll_y"
    t.string "severity", limit: 20, null: false
    t.string "status", limit: 20, default: "triage", null: false
    t.text "steps_to_reproduce"
    t.string "timezone", limit: 100
    t.string "title", limit: 500
    t.datetime "updated_at", null: false
    t.integer "viewport_height"
    t.integer "viewport_width"
    t.index ["created_at"], name: "index_bug_reports_on_created_at", order: :desc
    t.index ["severity"], name: "index_bug_reports_on_severity"
    t.index ["status"], name: "index_bug_reports_on_status"
  end
end
