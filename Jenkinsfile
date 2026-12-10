
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Check Environment') {
            steps {
                bat 'node --version'
                bat 'npm --version'
                bat 'docker --version'
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'npm ci'
            }
        }

        stage('Run Tests') {
            steps {
                bat 'npm test'
            }
        }

        stage('Build Docker Image') {
            steps {
                bat 'docker build -t quickfix-service:%BUILD_NUMBER% .'
            }
        }

        stage('Deploy') {
            steps {
                bat 'docker rm -f quickfix-app || exit /b 0'

                bat '''
                    docker run -d ^
                    --name quickfix-app ^
                    -p 3003:4000 ^
                    -e PORT=4000 ^
                    -e DB_FILE=/app/data/quickfix.db ^
                    -v quickfix-data:/app/data ^
                    quickfix-service:%BUILD_NUMBER%
                '''
            }
        }
    }
}
