pipeline {
    agent any

    parameters {
        string(name: 'EC2_HOST', defaultValue: '13.202.245.117', description: 'EC2 public IP address or DNS name')
        string(name: 'EC2_USER', defaultValue: 'ec2-user', description: 'SSH user for the EC2 instance')
    }

    environment {
        IMAGE_NAME = 'priyapraveen1916/kanban-dashboard'
        IMAGE_TAG = "${BUILD_NUMBER}"
        CONTAINER_NAME = 'kanban-dashboard'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install Dependencies') {
            steps {
                bat 'npm ci'
            }
        }

        stage('Build Application') {
            steps {
                bat 'npm run build'
            }
        }

        stage('Build Docker Image') {
            steps {
                bat 'docker build -t %IMAGE_NAME%:%IMAGE_TAG% .'
                bat 'docker tag %IMAGE_NAME%:%IMAGE_TAG% %IMAGE_NAME%:latest'
            }
        }

        stage('Push Docker Image') {
            steps {
                withCredentials([usernamePassword(
                    credentialsId: 'dockerhub-creds',
                    usernameVariable: 'DOCKER_USER',
                    passwordVariable: 'DOCKER_PASS'
                )]) {
                    bat 'powershell -NoProfile -NonInteractive -Command "$env:DOCKER_PASS | docker login -u $env:DOCKER_USER --password-stdin; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }"'
                    bat 'docker push %IMAGE_NAME%:%IMAGE_TAG%'
                    bat 'docker push %IMAGE_NAME%:latest'
                }
            }
        }

        stage('Validation') {
            steps {
                bat 'docker image inspect %IMAGE_NAME%:%IMAGE_TAG%'
                bat 'docker run --rm --entrypoint sh %IMAGE_NAME%:%IMAGE_TAG% -c "test -f /usr/share/nginx/html/index.html"'
            }
        }

        stage('Deploy to EC2') {
            steps {
                script {
                    if (!params.EC2_HOST?.trim()) {
                        error('EC2_HOST is required. Enter the EC2 public IP address or DNS name when starting this build.')
                    }
                }

                withCredentials([sshUserPrivateKey(
                    credentialsId: 'ec2-ssh-key',
                    keyFileVariable: 'EC2_KEY'
                )]) {
                    bat '''
@echo off
icacls "%EC2_KEY%" /inheritance:r
if errorlevel 1 exit /b %errorlevel%
for /f "tokens=2 delims=," %%S in ('whoami /user /fo csv /nh') do set "EC2_RUN_SID=%%~S"
if not defined EC2_RUN_SID exit /b 1
icacls "%EC2_KEY%" /grant:r "*%EC2_RUN_SID%:(R)"
if errorlevel 1 exit /b %errorlevel%
ssh -i "%EC2_KEY%" -o StrictHostKeyChecking=accept-new "%EC2_USER%@%EC2_HOST%" "docker pull %IMAGE_NAME%:%IMAGE_TAG% && (docker rm -f %CONTAINER_NAME% || true) && docker run -d --name %CONTAINER_NAME% --restart unless-stopped -p 80:8080 %IMAGE_NAME%:%IMAGE_TAG%"
'''
                }
            }
        }

        stage('Deployment Health Check') {
            steps {
                bat 'curl.exe --fail --show-error --retry 12 --retry-delay 5 --retry-connrefused http://%EC2_HOST%/'
            }
        }
    }
}
