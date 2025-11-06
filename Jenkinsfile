pipeline {
  agent any
  options { timestamps() }
  stages {
    stage('Checkout') {
      steps { checkout scm }
    }
    stage('Install Node & Deps') {
      steps {
        sh 'node -v || true'
        sh 'npm ci || npm i'
        sh 'npx playwright@1.48.2 install --with-deps'
        sh 'npm run build'
      }
    }
    stage('Matrix Tests') {
      matrix {
        axes {
          axis {
            name 'ENV_NAME'
            values 'local', 'staging', 'production'
          }
          axis {
            name 'BROWSER'
            values 'chromium', 'firefox', 'webkit'
          }
        }
        stages {
          stage('Run') {
            steps {
              sh 'echo "Running on ${ENV_NAME} in ${BROWSER}"'
              sh 'BROWSERS=${BROWSER} ENV_NAME=${ENV_NAME} npm test'
            }
          }
        }
      }
    }
    post {
      always {
        archiveArtifacts artifacts: 'html-report/**', fingerprint: true, allowEmptyArchive: true
        archiveArtifacts artifacts: 'test-results/**', fingerprint: true, allowEmptyArchive: true
      }
    }
  }
}
