terraform {
  required_version = ">= 1.5.0, < 2.0.0"

  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.6.2"
    }
  }
}

provider "docker" {}

resource "docker_image" "api" {
  name         = "notas-terraform-anexo:local"
  keep_locally = true

  # Reconstruir cuando cambie la receta, sus dependencias o el código.
  triggers = {
    fuente = sha256(join("", [
      for archivo in sort(concat([".dockerignore", "Dockerfile", "package.json", "package-lock.json"], tolist(fileset("${path.module}/..", "src/**")))) :
      filesha256("${path.module}/../${archivo}")
    ]))
  }

  build {
    context = abspath("${path.module}/..")
  }
}

resource "docker_container" "api" {
  name  = "notas-terraform-anexo"
  image = docker_image.api.image_id

  ports {
    internal = 3000
    external = var.puerto
    ip       = "127.0.0.1"
  }
}

output "url" {
  value = "http://127.0.0.1:${var.puerto}/"
}
