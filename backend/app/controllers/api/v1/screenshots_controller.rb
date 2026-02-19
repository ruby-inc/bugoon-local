module Api
  module V1
    class ScreenshotsController < ApplicationController
      STORAGE_DIR = Rails.root.join("storage", "screenshots")

      def create
        file = params[:file]
        unless file.respond_to?(:read)
          render json: { error: "File is required" }, status: :bad_request
          return
        end

        uuid = SecureRandom.uuid
        dir = STORAGE_DIR.join("local")
        FileUtils.mkdir_p(dir)
        path = "local/#{uuid}.png"
        File.binwrite(STORAGE_DIR.join(path), file.read)

        render json: { path: path }, status: :created
      end

      def show
        file_path = STORAGE_DIR.join(params[:path])

        # Prevent path traversal
        unless file_path.to_s.start_with?(STORAGE_DIR.to_s)
          render json: { error: "Forbidden" }, status: :forbidden
          return
        end

        if File.exist?(file_path)
          send_file file_path, type: "image/png", disposition: "inline"
        else
          render json: { error: "Not found" }, status: :not_found
        end
      end
    end
  end
end
