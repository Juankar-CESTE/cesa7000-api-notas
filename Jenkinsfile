// Jenkinsfile declarativo de la API de notas (mismas etapas que la calculadora de clase).
// Fases: Clonar, Tests, Calidad, Quality Gate, Build imagen, Seguridad y Publicar.
// .github/workflows/ci.yml hace lo mismo con GitHub Actions.
pipeline {
  agent any

  // 'node24' es la instalación de NodeJS definida en Manage Jenkins > Tools.
  tools {
    nodejs 'node24'
  }

  // Formulario de "Build with Parameters": permite lanzar sin publicar la imagen.
  parameters {
    booleanParam(name: 'PUBLICAR',
      defaultValue: true,
      description: 'Subir la imagen a DockerHub')
  }

  environment {
    // TODO: usuario de Docker Hub en minúsculas y nombre de la imagen de vuestro proyecto.
    IMAGEN  = 'usuario/api-notas'
    VERSION = "1.0.${env.BUILD_NUMBER}"
  }

  options {
    skipDefaultCheckout()
    timeout(time: 15, unit: 'MINUTES')
  }

  stages {
    stage('Clonar') {
      steps {
        checkout scm
      }
    }

    // Tests: npm ci, Jest y cobertura. Falla si un test falla o la cobertura baja del 80 % de líneas.
    stage('Tests') {
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
      post {
        always {
          // Informe JUnit y cobertura como artefacto del build.
          junit allowEmptyResults: true, testResults: 'reports/junit.xml'
          archiveArtifacts artifacts: 'coverage/lcov-report/**', allowEmptyArchive: true
        }
      }
    }

    // Calidad: análisis con SonarQube (requiere el servidor, la credencial sonar-token y la herramienta sonar-scanner).
    stage('Calidad') {
      steps {
        withSonarQubeEnv('sonarqube') {
          sh "${tool 'sonar-scanner'}/bin/sonar-scanner"
        }
      }
    }

    // Quality Gate: espera el veredicto de SonarQube y para el pipeline si no se cumple.
    // El webhook debe ser http://jenkins:8080/sonarqube-webhook/ (ver la guía de SonarQube).
    stage('Quality Gate') {
      steps {
        timeout(time: 5, unit: 'MINUTES') {
          waitForQualityGate abortPipeline: true
        }
      }
    }

    // Build imagen: construye la imagen con dos etiquetas: la versión del build y latest.
    stage('Build imagen') {
      steps {
        sh "docker build -t ${IMAGEN}:${VERSION} ."
        sh "docker tag ${IMAGEN}:${VERSION} ${IMAGEN}:latest"
      }
    }

    // Seguridad: Trivy analiza la imagen antes de publicarla. Solo para con vulnerabilidades críticas que tengan arreglo.
    stage('Seguridad') {
      steps {
        sh """
          docker run --rm \\
            -v /var/run/docker.sock:/var/run/docker.sock \\
            -v trivy-cache:/root/.cache/ \\
            aquasec/trivy:0.76.2 image \\
            --severity CRITICAL \\
            --exit-code 1 \\
            --ignore-unfixed \\
            ${IMAGEN}:${VERSION}
        """
      }
    }

    // Publicar: solo si PUBLICAR está activado. El token entra por stdin y Jenkins lo oculta en el log.
    stage('Publicar') {
      when {
        expression { params.PUBLICAR }
      }
      steps {
        withCredentials([usernamePassword(
            credentialsId: 'dockerhub-cred',
            usernameVariable: 'USUARIO',
            passwordVariable: 'TOKEN')]) {
          sh 'echo "$TOKEN" | docker login -u "$USUARIO" --password-stdin'
          sh "docker push ${IMAGEN}:${VERSION}"
          sh "docker push ${IMAGEN}:latest"
        }
      }
    }
  }

  post {
    always {
      sh 'docker logout'
    }
    success {
      echo "Correcto: ${IMAGEN}:${VERSION}"
    }
    failure {
      echo 'Revisar la etapa en rojo'
    }
  }
}
