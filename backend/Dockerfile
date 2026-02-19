FROM ruby:3.4.4-slim
RUN apt-get update -qq && apt-get install -y build-essential libsqlite3-dev libyaml-dev
WORKDIR /app
COPY Gemfile Gemfile.lock ./
RUN bundle install
COPY . .
EXPOSE 3000
CMD ["rails", "server", "-b", "0.0.0.0"]
