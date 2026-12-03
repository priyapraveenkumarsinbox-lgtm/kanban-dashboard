pipeline {
    agent any

    environment {
        IMAGE_NAME = 'priyapraveen1916/kanban-dashboard'
        IMAGE_TAG = "${BUILD_NUMBER}"
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Build Application') {
            steps {
                bat 'npm run build'
            }
        }

        stage('Build Docker Image') {
            steps {
                bat 'docker build -t $IMAGE_NAME:$IMAGE_TAG .'
                bat 'docker tag $IMAGE_NAME:$IMAGE_TAG $IMAGE_NAME:latest'
            }
        }

        stage('Push Docker Image') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-credentials',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    bat 'echo "$DOCKER_PASS" | docker login -u "$DOCKER_USER" --password-stdin'
                    bat 'docker push $IMAGE_NAME:$IMAGE_TAG'
                    bat 'docker push $IMAGE_NAME:latest'
                }
            }
        }

        stage('Validation') {
            steps {
                bat 'docker image inspect $IMAGE_NAME:$IMAGE_TAG'
                bat 'docker run --rm--entrypoint sh $IMAGE_NAME:$IMAGE_TAG test -f /usr/share/nginx/html/index.html'
            }
        }
    }
}