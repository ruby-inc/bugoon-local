Rails.application.routes.draw do
  namespace :api do
    namespace :v1 do
      resources :bug_reports, only: [:index, :show, :update, :create]
      resources :screenshots, only: [:create]
      get "screenshots/*path", to: "screenshots#show", format: false
    end
  end
end
