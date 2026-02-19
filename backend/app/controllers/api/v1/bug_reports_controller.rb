module Api
  module V1
    class BugReportsController < ApplicationController
      before_action :set_bug_report, only: [:show, :update]

      def index
        reports = BugReport.order(created_at: :desc)

        # Filtering
        reports = reports.where(status: params[:status]) if params[:status].present?
        reports = reports.where(severity: params[:severity]) if params[:severity].present?

        # Pagination
        page = (params[:page] || 1).to_i
        per_page = [[((params[:per_page] || 20).to_i), 1].max, 100].min
        total_count = reports.count
        total_pages = (total_count.to_f / per_page).ceil

        reports = reports.offset((page - 1) * per_page).limit(per_page)

        render json: {
          data: reports.map { |r| bug_report_summary(r) },
          meta: {
            current_page: page,
            per_page: per_page,
            total_count: total_count,
            total_pages: [total_pages, 1].max
          }
        }
      end

      def create
        bug_report = BugReport.new(bug_report_params)
        if bug_report.save
          render json: bug_report_json(bug_report), status: :created
        else
          render json: { error: "Validation failed", details: bug_report.errors.messages }, status: :unprocessable_entity
        end
      end

      def show
        render json: bug_report_json(@bug_report)
      end

      def update
        if @bug_report.update(update_params)
          render json: bug_report_json(@bug_report)
        else
          render json: { error: "Validation failed", details: @bug_report.errors.messages }, status: :unprocessable_entity
        end
      end

      private

      def set_bug_report
        @bug_report = BugReport.find(params[:id])
      rescue ActiveRecord::RecordNotFound
        render json: { error: "Bug report not found" }, status: :not_found
      end

      def bug_report_params
        params.permit(
          :title, :description, :actual_behavior, :expected_behavior,
          :steps_to_reproduce, :severity, :page_url, :screenshot_path,
          :recording_path, :dom_selector, :reporter_name, :reporter_email,
          :browser, :browser_version, :os, :os_version, :device,
          :viewport_width, :viewport_height, :screen_width, :screen_height,
          :device_pixel_ratio, :color_scheme, :language, :timezone,
          :scroll_x, :scroll_y, :console_errors, :network_errors,
          annotation_data: {}, interaction_steps: [], metadata: {}
        )
      end

      def update_params
        params.permit(:status, :title, :description, :actual_behavior,
                      :expected_behavior, :steps_to_reproduce, :severity)
      end

      def bug_report_summary(r)
        {
          id: r.id,
          title: r.title,
          severity: r.severity,
          status: r.status,
          page_url: r.page_url,
          reporter_name: r.reporter_name,
          reporter_email: r.reporter_email,
          created_at: r.created_at,
          updated_at: r.updated_at
        }
      end

      def bug_report_json(bug_report)
        {
          id: bug_report.id,
          title: bug_report.title,
          description: bug_report.description,
          actual_behavior: bug_report.actual_behavior,
          expected_behavior: bug_report.expected_behavior,
          steps_to_reproduce: bug_report.steps_to_reproduce,
          severity: bug_report.severity,
          status: bug_report.status,
          page_url: bug_report.page_url,
          screenshot_path: bug_report.screenshot_path,
          recording_path: bug_report.recording_path,
          dom_selector: bug_report.dom_selector,
          reporter_name: bug_report.reporter_name,
          reporter_email: bug_report.reporter_email,
          browser: bug_report.browser,
          browser_version: bug_report.browser_version,
          os: bug_report.os,
          os_version: bug_report.os_version,
          device: bug_report.device,
          viewport_width: bug_report.viewport_width,
          viewport_height: bug_report.viewport_height,
          screen_width: bug_report.screen_width,
          screen_height: bug_report.screen_height,
          device_pixel_ratio: bug_report.device_pixel_ratio,
          color_scheme: bug_report.color_scheme,
          language: bug_report.language,
          timezone: bug_report.timezone,
          scroll_x: bug_report.scroll_x,
          scroll_y: bug_report.scroll_y,
          console_errors: bug_report.console_errors,
          network_errors: bug_report.network_errors,
          annotation_data: bug_report.annotation_data,
          interaction_steps: bug_report.interaction_steps,
          metadata: bug_report.metadata,
          created_at: bug_report.created_at,
          updated_at: bug_report.updated_at
        }
      end
    end
  end
end
